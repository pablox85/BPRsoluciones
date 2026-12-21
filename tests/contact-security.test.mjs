import assert from "node:assert/strict";
import test from "node:test";
import {
  isSingleContactEmail, maxContactBytes, readContactPayload, validateContactRequest,
} from "../src/lib/contact/guard.ts";

function form(body, overrides = {}) {
  const headers = new Headers({ "Content-Type": "application/json", Host: "bprsoluciones.uy",
    Origin: "https://bprsoluciones.uy", "Sec-Fetch-Site": "same-origin", ...overrides });
  return new Request("https://bprsoluciones.uy/api/contact", { method: "POST", headers, body });
}

test("accepts a normal BPR form and reads the submitted fields", async () => {
  const fields = { name: "Ana Pérez", email: "ana+web@example.com", message: "Quiero pedir un presupuesto." };
  const request = form(JSON.stringify(fields));
  assert.doesNotThrow(() => validateContactRequest(request));
  assert.deepEqual(await readContactPayload(request), fields);
  assert.ok(isSingleContactEmail(fields.email));
});

test("accepts the same-origin preview form and declines requests from other sites", () => {
  assert.doesNotThrow(() => validateContactRequest(form("{}", {
    Host: "preview.bprsoluciones.uy", Origin: "https://preview.bprsoluciones.uy",
  })));
  assert.throws(() => validateContactRequest(form("{}", {
    Origin: "https://example.com", "Sec-Fetch-Site": "cross-site",
  })), { status: 403 });
});

test("limits body size even without a declared length", async () => {
  assert.throws(() => validateContactRequest(form("{}", { "Content-Length": String(maxContactBytes + 1) })), { status: 413 });
  await assert.rejects(readContactPayload(form(JSON.stringify({ message: "a".repeat(maxContactBytes) }))), { status: 413 });
});

test("accepts only a single valid email address and a JSON object", async () => {
  for (const email of ["No es un correo", "ana..cuenta@example.com", "ana@example.com, juan@example.com"])
    assert.equal(isSingleContactEmail(email), false);
  await assert.rejects(readContactPayload(form("[]")), { status: 400 });
  assert.throws(() => validateContactRequest(form("{}", { "Content-Type": "text/plain" })), { status: 415 });
});
