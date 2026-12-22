import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreSeo, parseSeoLeadDiagnosis, formatSeoLeadEmail } from "../src/lib/seo/diagnostic-score.ts";

test("notification includes exactly the same score and check explanations as the screen", () => {
  const host = "bprsoluciones.uy";
  for (const result of [
    { host, title: "Diseño web Uruguay para empresas", description: "Creamos páginas web personalizadas para empresas uruguayas que quieren recibir más consultas.", noindex: false },
    { host, title: "Home", description: "Breve", noindex: true },
    { host, title: null, description: null, noindex: false },
  ]) {
    const diagnosis = parseSeoLeadDiagnosis(result, host);
    assert.deepEqual(diagnosis, result);
    const assessment = scoreSeo(result);
    const text = formatSeoLeadEmail("qa-bpr@example.com", diagnosis);
    assert(text.includes(`Puntuación SEO inicial: ${assessment.score}/10`));
    for (const [label, check] of [["Señal de indexación", assessment.indexation], ["Título SEO", assessment.title], ["Descripción SEO", assessment.description]]) {
      assert(text.includes(`${label}: ${check.score}/10 — ${check.status}`));
      assert(text.includes(check.detail));
    }
    assert(text.includes(assessment.priority ?? "No detectamos problemas en estos tres chequeos."));
    assert(text.includes(host));
    assert(text.includes("qa-bpr@example.com"));
  }
});

test("rejects incomplete or malformed results and ignores client-supplied scores", () => {
  const host = "bprsoluciones.uy";
  const valid = { host, title: null, description: null, noindex: true, score: 10 };
  assert.equal(scoreSeo(parseSeoLeadDiagnosis(valid, host)).score, 1);
  for (const input of [null, {}, { ...valid, host: "another.example" }, { ...valid, noindex: "false" }, { ...valid, title: "x".repeat(301) }]) {
    assert.equal(parseSeoLeadDiagnosis(input, host), null);
  }
});
