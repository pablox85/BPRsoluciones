import assert from "node:assert/strict";
import test from "node:test";
import { inspectSeoHtml, isPublicDiagnosticAddress, normalizeDiagnosticUrl } from "../src/lib/seo/diagnostic.ts";

test("normalizes HTTPS public web addresses without forwarding query or fragment", () => {
  assert.equal(normalizeDiagnosticUrl("bprsoluciones.uy/proyectos?token=example#test").href,
    "https://bprsoluciones.uy/proyectos");
});

test("accepts only plain public HTTPS hostnames on the standard port", () => {
  for (const url of ["http://bprsoluciones.uy/", "https://bprsoluciones.uy:8443", "https://user@bprsoluciones.uy",
    "https://127.0.0.1/", "https://[::1]/", "https://localhost", "https://system.internal", "https://bprsoluciones.uy/\\path"]) {
    assert.throws(() => normalizeDiagnosticUrl(url));
  }
});

test("accepts public IPv4 and denies nonpublic and non-IPv4 destinations", () => {
  assert.equal(isPublicDiagnosticAddress("1.1.1.1"), true);
  for (const ip of ["0.0.0.0", "10.0.0.2", "127.0.0.1", "169.254.169.254", "192.168.1.1", "100.64.0.1",
    "172.31.0.1", "198.19.1.1", "192.0.2.8", "203.0.113.1", "224.0.0.1", "239.0.0.1",
    "240.0.0.1", "255.255.255.255", "::ffff:127.0.0.1"]) {
    assert.equal(isPublicDiagnosticAddress(ip), false, ip);
  }
});

test("reads head metadata as text without executing script, and recognizes missing fields", () => {
  const html = '<html><head><title> BPR &amp; Diseño </title><META content="Diseño web" NAME=description>' +
    '<script>let sample = \'<meta name="robots" content="noindex">\';</script></head><body></body></html>';
  assert.deepEqual(inspectSeoHtml(html, "bprsoluciones.uy", []),
    { host: "bprsoluciones.uy", title: "BPR & Diseño", description: "Diseño web", noindex: false });
  assert.deepEqual(inspectSeoHtml("<html><body>Sin metadatos</body></html>", "bprsoluciones.uy", []),
    { host: "bprsoluciones.uy", title: null, description: null, noindex: false });
});

test("honors generic and Google indexing signals without confusing other crawlers", () => {
  assert.equal(inspectSeoHtml('<meta name="GOOGLEBOT" content="follow, noindex">', "bprsoluciones.uy", []).noindex, true);
  assert.equal(inspectSeoHtml('<meta name="robots" content="none">', "bprsoluciones.uy", []).noindex, true);
  assert.equal(inspectSeoHtml("", "bprsoluciones.uy", ["bingbot: noindex"]).noindex, false);
  assert.equal(inspectSeoHtml("", "bprsoluciones.uy", ["max-snippet: 20, noindex"]).noindex, true);
  assert.equal(inspectSeoHtml("", "bprsoluciones.uy", ["googlebot: noindex"]).noindex, true);
});
