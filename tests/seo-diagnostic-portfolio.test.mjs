import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { findPortfolioProject } from "../src/lib/seo/diagnostic-portfolio.ts";
import { scoreSeo } from "../src/lib/seo/diagnostic-score.ts";

const portfolio = JSON.parse(readFileSync(new URL("../src/config/seo-portfolio.json", import.meta.url), "utf-8"));

test("recognizes the curated domains exactly, including their www host and internal pages", () => {
  assert.equal(findPortfolioProject("HTTPS://WWW.CASAPROTEGIDA.UY/", portfolio)?.name, "Casa Protegida");
  assert.equal(findPortfolioProject("https://www.polarizadosdeleste.com/galeria", portfolio)?.name, "Polarizados del Este");
});

test("does not recognize similar domains, other subdomains, credentials, or private titles", () => {
  for (const value of [
    "casaprotegida.uy.example.com", "otra.casaprotegida.uy",
    "https://example.com/casaprotegida.uy", "https://user@casaprotegida.uy",
    "https://polarizadosdeleste.com:4430", "http://casaprotegida.uy", "bprsoluciones.uy",
  ]) assert.equal(findPortfolioProject(value, portfolio), null);
});

test("adding a site does not change its technical SEO result", () => {
  const projects = [...portfolio, { name: "Proyecto futuro", domain: "otroproyecto.uy" }];
  const result = { host: "otroproyecto.uy", title: null, description: null, noindex: true };
  assert.equal(findPortfolioProject(result.host, projects)?.name, "Proyecto futuro");
  assert.equal(scoreSeo(result).score, 1);
});
