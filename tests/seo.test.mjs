import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import sharp from "sharp";
import { normalizeSiteUrl } from "../src/lib/seo/site-url.ts";
import { serializeJsonLd } from "../src/lib/seo/json-ld.ts";

test("site URL: blank fallback, trailing slash normalization, invalid origins", () => {
  for (const input of [undefined, "", "  "])
    assert.equal(normalizeSiteUrl(input), "https://bprsoluciones.uy");
  assert.equal(
    normalizeSiteUrl(" https://bprsoluciones.uy/ "),
    "https://bprsoluciones.uy",
  );
  for (const input of [
    "javascript:alert(1)",
    "not-a-url",
    "https://user:pass@example.com",
    "https://example.com/blog",
    "https://example.com?q=x",
    "https://example.com#fragment",
  ]) {
    assert.throws(() => normalizeSiteUrl(input), input);
  }
});

test("JSON-LD escapes script termination without changing data", () => {
  const data = {
    name: "</script><script>alert(1)</script>",
    description: "IA & automatización",
  };
  const json = serializeJsonLd(data);
  assert(!json.includes("<"));
  assert.deepEqual(JSON.parse(json), data);
});

const root = ".next/server/app/";
const articles = readdirSync(root + "blog")
  .filter((f) => f.endsWith(".html"))
  .map((f) => "blog/" + f);
const files = [
  "index.html",
  "servicios.html",
  "diseno-web-uruguay.html",
  "desarrollo-web-uruguay.html",
  "proyectos.html",
  "sobre-bpr.html",
  "proyectos/casa-protegida.html",
  "proyectos/polarizados-del-este.html",
  "preguntas-frecuentes.html",
  "blog.html",
  "contacto.html",
  ...articles,
];
const nodesOf = (html) =>
  [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ),
  ].flatMap((m) => {
    const data = JSON.parse(m[1]);
    return data["@graph"] || [data];
  });

test("public pages: unique metadata, matching schema, correct canonicals", () => {
  const titles = new Set(),
    descriptions = new Set(),
    canonicals = new Set();
  for (const file of files) {
    const html = readFileSync(root + file, "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    const description = html.match(
      /<meta name="description" content="([^"]+)"/,
    )[1];
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
    titles.add(title);
    descriptions.add(description);
    canonicals.add(canonical);
    assert.equal([...html.matchAll(/<h1[ >]/g)].length, 1, file);
    assert.equal([...html.matchAll(/<title>/g)].length, 1, file);
    assert.equal([...html.matchAll(/<link rel="canonical"/g)].length, 1, file);
    assert.equal(new URL(canonical).origin, "https://bprsoluciones.uy");
    const expectedPath =
      file === "index.html" ? "/" : "/" + file.replace(/\.html$/, "");
    assert.equal(new URL(canonical).pathname, expectedPath);
    assert(html.includes(`property="og:url" content="${canonical}"`));
    assert(html.includes('name="twitter:card" content="summary_large_image"'));
    assert(!/<meta name="robots" content="[^"]*noindex/.test(html));
    assert(
      html.includes(
        'rel="icon" href="/images/favicon-square.png" type="image/png" sizes="1254x1254"',
      ),
    );
    const nodes = nodesOf(html);
    const organization = nodes.filter((n) => n["@type"] === "Organization");
    const website = nodes.filter((n) => n["@type"] === "WebSite");
    assert.equal(organization.length, 1);
    assert.equal(website.length, 1);
    assert.equal(website[0].publisher["@id"], organization[0]["@id"]);
    assert.equal(organization[0].areaServed.name, "Uruguay");
    assert(
      !nodes.some((n) =>
        ["ProfessionalService", "LocalBusiness"].includes(n["@type"]),
      ),
    );
    const faqPages = new Set([
      "index.html",
      "servicios.html",
      "preguntas-frecuentes.html",
    ]);
    const faq = nodes.filter((n) => n["@type"] === "FAQPage");
    if (faqPages.has(file)) {
      assert.equal(faq.length, 1, file);
      assert(faq[0].mainEntity.length > 0, file);
      assert(
        faq[0].mainEntity.every(
          (item) =>
            item["@type"] === "Question" &&
            item.acceptedAnswer["@type"] === "Answer",
        ),
        file,
      );
    } else assert.equal(faq.length, 0, file);
    if (file !== "index.html") {
      const breadcrumbs = nodes.filter((n) => n["@type"] === "BreadcrumbList");
      assert.equal(breadcrumbs.length, 1);
      assert.equal(breadcrumbs[0].itemListElement.at(-1).item, canonical);
      assert.deepEqual(
        breadcrumbs[0].itemListElement.map((n) => n.position),
        breadcrumbs[0].itemListElement.map((_, i) => i + 1),
      );
    }
    const post = nodes.find((n) => n["@type"] === "BlogPosting");
    if (articles.includes(file)) {
      assert.equal(post.description, description);
      assert.equal(post.url, canonical);
      assert.equal(post.headline, html.match(/<h1[^>]*>([^<]+)<\/h1>/)[1]);
      assert.equal(post.publisher["@id"], organization[0]["@id"]);
      assert(!("author" in post || "datePublished" in post));
      assert(html.includes('property="og:type" content="article"'));
    } else assert(html.includes('property="og:type" content="website"'));
  }
  for (const collection of [titles, descriptions, canonicals])
    assert.equal(collection.size, files.length);
});

test("Service offers match the visible plans and their actual anchors", () => {
  const html = readFileSync(root + "servicios.html", "utf8");
  const services = nodesOf(html).filter((n) => n["@type"] === "Service");
  assert.equal(services.length, 4);
  assert.deepEqual(
    services.filter((n) => n.offers).map((n) => [n.name, n.offers.price]),
    [
      ["Starter", "150"],
      ["Business", "450"],
      ["Premium", "1000"],
    ],
  );
  for (const service of services) {
    assert(html.includes(`id="${new URL(service.url).hash.slice(1)}"`));
    if (service.offers) assert(html.includes(`USD ${service.offers.price}`));
  }
});

test("hero reserves a stable image box and preloads its responsive case photo", () => {
  const html = readFileSync(root + "index.html", "utf8");
  const heroImage = html.match(
    /<div[^>]*\bdata-hero-project-image(?:="[^"]*")?[^>]*>(<img[^>]*>)<\/div>/,
  );
  assert(heroImage, "the rendered hero should contain its case image");
  const [box, image] = heroImage;
  assert(box.includes("relative"));
  assert(box.includes("aspect-[4/3]"));
  assert(box.includes("sm:aspect-[16/11]"));
  assert(image.includes("casa-protegida-inicio.webp"));
  assert(image.includes('sizes="(min-width: 1280px) 500px, (min-width: 1024px) 44vw, 92vw"'));
  assert(!image.includes('loading="lazy"'));
  const preloads = html.match(/<link[^>]*\brel="preload"[^>]*>/g) ?? [];
  assert(
    preloads.some((link) => link.includes('as="image"') && link.includes("casa-protegida-inicio.webp")),
    "the case image, not another page image, must be preloaded",
  );
});

test("sitemap and robots use canonical origin, contain only public pages", () => {
  const xml = readFileSync(root + "sitemap.xml.body", "utf8");
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(urls.length, files.length);
  assert.equal(new Set(urls).size, files.length);
  assert(
    urls.every(
      (url) =>
        new URL(url).origin === "https://bprsoluciones.uy" &&
        !url.includes("/api/"),
    ),
  );
  assert(
    readFileSync(root + "robots.txt.body", "utf8").includes(
      "Sitemap: https://bprsoluciones.uy/sitemap.xml",
    ),
  );
});

test("case, pricing and service pages expose the new content and links", async () => {
  const publishedHtml = (name) => readFileSync(root + name + ".html", "utf8");
  const casePath = "/proyectos/casa-protegida";
  const projects = publishedHtml("proyectos");
  assert(projects.includes(`href="${casePath}"`));
  assert(projects.includes("Caso Casa Protegida"));
  assert(projects.includes('href="/proyectos/polarizados-del-este"'));
  assert(projects.includes("Caso Polarizados del Este"));
  const polarizados = publishedHtml("proyectos/polarizados-del-este");
  assert(polarizados.includes("Cómo hicimos la web de Polarizados del Este"));
  for (const asset of ["/images/screenpde02.png", "/images/screenpde03.png"]) {
    assert(polarizados.includes(encodeURIComponent(asset)));
  }
  assert(projects.includes("https://www.polarizadosdeleste.com/"));
  assert(projects.includes("https://www.casaprotegida.uy/"));

  const casePage = publishedHtml("proyectos/casa-protegida");
  for (const suffix of ["inicio", "galeria"]) {
    const asset = `/images/projects/casa-protegida-${suffix}.webp`;
    const { width, height } = await sharp("public" + asset).metadata();
    assert.deepEqual([width, height], [1280, 900]);
    assert(casePage.includes(encodeURIComponent(asset)));
  }
  assert(casePage.includes('href="/diseno-web-uruguay"'));
  assert(publishedHtml("diseno-web-uruguay").includes(`href="${casePath}"`));
  const development = publishedHtml("desarrollo-web-uruguay");
  assert(development.includes("Integraciones entre sistemas"));
  assert(development.includes('href="/servicios#soluciones-a-medida"'));

  const article = publishedHtml("blog/cuanto-cuesta-pagina-web-uruguay");
  const table = article.indexOf("<table");
  assert(table > 0);
  assert(article.slice(0, table).includes("una landing parte de USD 150"));
  assert.deepEqual(
    [...article.matchAll(/<th scope="row"[^>]*>(Starter|Business|Premium)/g)].map((match) => match[1]),
    ["Starter", "Business", "Premium"],
  );
});

test("About BPR: crawlable links, truthful identity and matching structured data", () => {
  const about = readFileSync(root + "sobre-bpr.html", "utf8");
  const home = readFileSync(root + "index.html", "utf8");
  assert(home.includes('href="/sobre-bpr"'));
  assert(home.includes("Pablo Pérez"));
  assert(about.includes("Pablo Pérez"));
  assert(about.includes('href="/proyectos/casa-protegida"'));
  assert(about.includes('href="/proyectos/polarizados-del-este"'));
  assert(about.includes('href="/contacto"'));
  const nodes = nodesOf(about);
  const person = nodes.find((node) => node["@type"] === "Person");
  const organization = nodes.find((node) => node["@type"] === "Organization");
  const page = nodes.find((node) => node["@type"] === "AboutPage");
  assert.equal(person.name, "Pablo Pérez");
  assert.equal(person.worksFor["@id"], organization["@id"]);
  assert(page.about.some((item) => item["@id"] === person["@id"]));
});
