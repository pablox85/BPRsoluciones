import assert from "node:assert/strict";
import test from "node:test";
import { scoreSeo } from "../src/lib/seo/diagnostic-score.ts";

const healthy = {
  host: "bprsoluciones.uy",
  title: "Diseño web para empresas | BPR Soluciones",
  description: "Diseño de páginas web para empresas que buscan generar más consultas en Uruguay.",
  noindex: false,
};

test("a clean basic result has an honest scope cap and no invented issue", () => {
  const result = scoreSeo(healthy);
  assert.equal(result.score, 8);
  assert.equal(result.priority, null);
});

test("missing metadata yields an actionable explanation", () => {
  const result = scoreSeo({ ...healthy, title: null, description: null });
  assert.equal(result.score, 3);
  assert.equal(result.title.status, "Falta");
  assert.equal(result.description.status, "Falta");
  assert.match(result.priority, /título/);
});

test("generic title and brief description are flagged for review", () => {
  const result = scoreSeo({ ...healthy, title: "Inicio | BPR Soluciones", description: "Bienvenidos a BPR." });
  assert.equal(result.score, 5);
  assert.equal(result.title.status, "Revisar");
  assert.equal(result.description.status, "Revisar");
});

test("noindex has priority, caps the score at 4 and never reports below 1", () => {
  const result = scoreSeo({ ...healthy, noindex: true });
  assert.equal(result.score, 4);
  assert.match(result.priority, /noindex/);
  assert.equal(scoreSeo({ ...healthy, noindex: true, title: null, description: null }).score, 1);
});

test("each area earns its own score, separate from the global grade", () => {
  const grades = (values) => {
    const { indexation, title, description } = scoreSeo(values);
    return [indexation.score, title.score, description.score];
  };
  assert.deepEqual(grades(healthy), [10, 10, 10]);
  assert.deepEqual(grades({ ...healthy, noindex: true, title: "Inicio | BPR", description: "Hola." }), [1, 4, 6]);
  assert.deepEqual(grades({ ...healthy, title: null, description: null }), [10, 1, 1]);
});
