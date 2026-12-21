import { isIP } from "node:net";

export const maxContactBytes = 32 * 1024;
const contactHosts = new Set(["bprsoluciones.uy", "www.bprsoluciones.uy", "preview.bprsoluciones.uy"]);

export class ContactInputError extends Error {
  readonly status: number;

  constructor(status: number) {
    super("Invalid contact request");
    this.status = status;
  }
}

export function validateContactRequest(request: Request) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const encoding = request.headers.get("content-encoding")?.trim().toLowerCase();
  if (type !== "application/json" || (encoding && encoding !== "identity")) throw new ContactInputError(415);

  const declared = request.headers.get("content-length");
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > maxContactBytes)) throw new ContactInputError(413);

  const host = request.headers.get("host")?.toLowerCase();
  const originHeader = request.headers.get("origin");
  const origin = originHeader ? URL.parse(originHeader) : null;
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!origin || originHeader !== origin.origin || origin.host !== host || (fetchSite && fetchSite !== "same-origin")) {
    throw new ContactInputError(403);
  }
  const allowedVercelHost = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
    .some((hostname) => hostname?.toLowerCase() === host);
  const local = !process.env.VERCEL && (
    origin.hostname === "localhost" || origin.hostname === "[::1]" ||
    (isIP(origin.hostname) === 4 && origin.hostname.startsWith("127."))
  );
  if ((!local && origin.protocol !== "https:") || (!local && !contactHosts.has(host) && !allowedVercelHost)) {
    throw new ContactInputError(403);
  }
}

export async function readContactPayload(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new ContactInputError(400);

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let json = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxContactBytes) throw new ContactInputError(413);
      json += decoder.decode(value, { stream: true });
    }
    const value: unknown = JSON.parse(json + decoder.decode());
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new ContactInputError(400);
    return value as Record<string, unknown>;
  } catch (error) {
    void reader.cancel().catch(() => {});
    if (error instanceof ContactInputError) throw error;
    throw new ContactInputError(400);
  } finally {
    reader.releaseLock();
  }
}

const emailPattern = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export function isSingleContactEmail(value: string) {
  return value.length <= 254 && value.indexOf("@") <= 64 && emailPattern.test(value);
}
