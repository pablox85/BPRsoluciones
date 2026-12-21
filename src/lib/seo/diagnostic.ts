import { lookup } from "node:dns/promises";
import { request } from "node:https";
import { BlockList, isIPv4 } from "node:net";
import { parse, type DefaultTreeAdapterTypes } from "parse5";

const maxHtml = 1_048_576;
const hostPattern = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const privateNetworks = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3],
] as const) privateNetworks.addSubnet(network, prefix, "ipv4");

export type SeoDiagnosis = {
  host: string;
  title: string | null;
  description: string | null;
  noindex: boolean;
};
export class InvalidDiagnosticUrl extends Error {}

export function normalizeDiagnosticUrl(input: string) {
  const value = input.trim();
  if (!value || value.length > 1000 || /[\s\\]/.test(value)) throw new InvalidDiagnosticUrl();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    throw new InvalidDiagnosticUrl();
  }
  if (url.protocol !== "https:" || url.port || url.username || url.password ||
      !hostPattern.test(url.hostname) || url.hostname.length > 253 ||
      /\.(?:test|localhost|local|internal|invalid|example|onion|arpa)$/i.test(url.hostname)) {
    throw new InvalidDiagnosticUrl();
  }
  url.search = "";
  url.hash = "";
  return url;
}

export function isPublicDiagnosticAddress(ip: string) {
  return isIPv4(ip) && !privateNetworks.check(ip, "ipv4");
}

type Fetched = { html: string; robots: string[] } | { redirect: string };
async function awaitWithAbort<T>(task: Promise<T>, signal: AbortSignal): Promise<T> {
  signal.throwIfAborted();
  return new Promise<T>((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener("abort", abort, { once: true });
    void task.then(
      (result) => { signal.removeEventListener("abort", abort); resolve(result); },
      (error: unknown) => { signal.removeEventListener("abort", abort); reject(error); },
    );
  });
}

async function readPublicHtml(url: URL, signal: AbortSignal): Promise<Fetched> {
  const addresses = await awaitWithAbort(lookup(url.hostname, { all: true, family: 4 }), signal);
  if (!addresses.length || addresses.some(({ address }) => !isPublicDiagnosticAddress(address))) {
    throw new InvalidDiagnosticUrl();
  }
  // Connect to the validated address, not a second DNS lookup; TLS still verifies the original hostname.
  return new Promise((resolve, reject) => {
    const req = request({
      hostname: addresses[0].address,
      servername: url.hostname,
      path: url.pathname,
      method: "GET",
      agent: false,
      rejectUnauthorized: true,
      signal,
      maxHeaderSize: 16_384,
      headers: {
        Host: url.hostname,
        Accept: "text/html",
        "Accept-Encoding": "identity",
        "User-Agent": "BPR-SEO-Diagnostic/1.0",
      },
    }, (res) => {
      res.on("error", reject);
      const status = res.statusCode ?? 0;
      if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
        resolve({ redirect: res.headers.location });
        res.destroy();
        return;
      }
      const contentType = res.headers["content-type"] ?? "";
      const encoding = res.headers["content-encoding"];
      if (status !== 200 || !/^text\/html\s*(?:;|$)/i.test(contentType) ||
          (encoding && encoding.toLowerCase() !== "identity") ||
          Number(res.headers["content-length"]) > maxHtml) {
        reject(new Error("HTML unavailable"));
        res.destroy();
        return;
      }
      const chunks: Buffer[] = [];
      let bytes = 0;
      res.on("data", (chunk: Buffer) => {
        bytes += chunk.length;
        if (bytes > maxHtml) {
          reject(new Error("HTML exceeds limit"));
          res.destroy();
        } else {
          chunks.push(chunk);
        }
      });
      res.on("end", () => {
        const charset = contentType.match(/charset\s*=\s*["']?([\w-]+)/i)?.[1];
        let decoder: TextDecoder;
        try { decoder = new TextDecoder(charset || "utf-8"); }
        catch { decoder = new TextDecoder(); }
        resolve({
          html: decoder.decode(Buffer.concat(chunks)),
          robots: res.headersDistinct["x-robots-tag"] ?? [],
        });
      });
    });
    req.on("error", reject);
    req.end();
  });
}

function blocksIndexing(value: string) {
  return /(?:^|[\s,;])(?:noindex|none)(?=$|[\s,;])/i.test(value);
}

function blocksGoogleByHeader(header: string) {
  let applies = true;
  return header.split(",").some((part) => {
    const scoped = part.match(/^\s*([\w-]+|\*)\s*:\s*(.*)$/);
    if (!scoped) return applies && blocksIndexing(part);
    const [, name, value] = scoped;
    if (/^(max-snippet|max-image-preview|max-video-preview|unavailable_after)$/i.test(name)) return false;
    applies = /^(googlebot|\*)$/i.test(name);
    return applies && blocksIndexing(value);
  });
}

export function inspectSeoHtml(html: string, host: string, robotsHeaders: string[]): SeoDiagnosis {
  const doc = parse(html);
  const isElement = (node: DefaultTreeAdapterTypes.ChildNode): node is DefaultTreeAdapterTypes.Element => "tagName" in node;
  const root = doc.childNodes.filter(isElement).find((node) => node.tagName === "html");
  const head = root?.childNodes.filter(isElement).find((node) => node.tagName === "head");
  const elements = head?.childNodes.filter(isElement) ?? [];
  const attr = (node: DefaultTreeAdapterTypes.Element, key: string) =>
    node.attrs.find((item) => item.name === key)?.value ?? "";
  const clean = (value: string) => value.replace(/\s+/g, " ").trim().slice(0, 300) || null;
  const titleNode = elements.find((node) => node.tagName === "title");
  const title = titleNode?.childNodes
    .map((node) => node.nodeName === "#text" && "value" in node ? node.value : "")
    .join("") ?? "";
  const meta = elements.filter((node) => node.tagName === "meta");
  const descriptionNode = meta.find((node) => attr(node, "name").trim().toLowerCase() === "description");
  const noindex = robotsHeaders.some(blocksGoogleByHeader) || meta.some(
    (node) => /^(robots|googlebot)$/i.test(attr(node, "name").trim()) && blocksIndexing(attr(node, "content")),
  );
  return { host, title: clean(title), description: clean(descriptionNode ? attr(descriptionNode, "content") : ""), noindex };
}

export async function diagnoseSeo(start: URL, signal: AbortSignal) {
  let url = start;
  for (let hop = 0; hop <= 3; hop++) {
    const result = await readPublicHtml(url, signal);
    if ("html" in result) return inspectSeoHtml(result.html, url.hostname, result.robots);
    const next = normalizeDiagnosticUrl(new URL(result.redirect, url).href);
    // Do not report a third-party login page or unrelated site as this site's result.
    if (next.hostname.replace(/^www\./, "") !== start.hostname.replace(/^www\./, "")) {
      throw new Error("External redirect");
    }
    url = next;
  }
  throw new Error("Redirect limit");
}
