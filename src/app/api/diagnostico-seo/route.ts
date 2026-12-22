import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { isSingleContactEmail } from "@/lib/contact/guard";
import { diagnoseSeo, InvalidDiagnosticUrl, normalizeDiagnosticUrl } from "@/lib/seo/diagnostic";

export const runtime = "nodejs";
export const maxDuration = 12;

// Preview safeguard: bounded per-instance budgets, separate from the Contacto WAF rule.
const MAX_PER_IP = 6;
const MAX_PER_INSTANCE = 60;
const MAX_IN_FLIGHT = 4;
let windowStart = Date.now();
let totalScans = 0;
let inFlight = 0;
const scansByIp = new Map<string, number>();

function canStartScan(request: Request) {
  const now = Date.now();
  if (now - windowStart >= 60_000) {
    windowStart = now;
    totalScans = 0;
    scansByIp.clear();
  }
  if (inFlight >= MAX_IN_FLIGHT || totalScans >= MAX_PER_INSTANCE) return false;
  const hint = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  const key = hint && isIP(hint) ? hint : "unknown";
  const count = scansByIp.get(key) ?? 0;
  if (count >= MAX_PER_IP) return false;
  scansByIp.set(key, count + 1);
  totalScans++;
  inFlight++;
  return true;
}

function json(value: unknown, status = 200) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (status === 429) headers.set("Retry-After", "60");
  return NextResponse.json(value, { status, headers });
}

async function limitedBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Body required");
  try {
    const decoded = new TextDecoder();
    let total = 0;
    let text = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 2_048) {
        void reader.cancel();
        throw new Error("Body too large");
      }
      text += decoded.decode(value, { stream: true });
    }
    return JSON.parse(text + decoded.decode()) as { url?: unknown; email?: unknown } | null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: NextRequest) {
  // Keep the prototype off production until public rate limits are configured.
  if (process.env.VERCEL_ENV === "production") return json({ error: "No disponible." }, 404);
  const origin = request.headers.get("origin");
  const originUrl = origin ? URL.parse(origin) : null;
  const fetchSite = request.headers.get("sec-fetch-site");
  // Next can derive its request URL from the bind address, not the browser's Host.
  if (!originUrl || originUrl.host !== request.headers.get("host") ||
      (fetchSite && fetchSite !== "same-origin") ||
      !request.headers.get("content-type")?.startsWith("application/json")) {
    return json({ error: "Solicitud no admitida." }, 403);
  }
  let input: string;
  try {
    const body = await limitedBody(request);
    if (!body || typeof body.url !== "string") throw new Error("URL required");
    if (typeof body.email !== "string" || !isSingleContactEmail(body.email.trim())) {
      return json({ error: "Ingresá un correo electrónico válido." }, 400);
    }
    input = body.url;
  } catch {
    return json({ error: "Ingresá la dirección de una página pública." }, 400);
  }
  try {
    const url = normalizeDiagnosticUrl(input);
    if (!canStartScan(request)) {
      return json({ error: "El diagnóstico está ocupado. Volvé a intentar en un minuto." }, 429);
    }
    try {
      const result = await diagnoseSeo(url, AbortSignal.any([request.signal, AbortSignal.timeout(7_000)]));
      return json(result);
    } finally {
      inFlight--;
    }
  } catch (error) {
    if (error instanceof InvalidDiagnosticUrl) {
      return json({ error: "Ingresá una dirección web pública con HTTPS. No se admiten enlaces privados." }, 400);
    }
    return json({ error: "No pudimos leer esa página pública. Probá con la portada de tu sitio o pedinos una revisión." }, 422);
  }
}
