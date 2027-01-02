import type { MetadataRoute } from "next";
import { blogArticles, siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/servicios",
    "/diseno-web-uruguay",
    "/desarrollo-web-uruguay",
    "/proyectos",
    "/proyectos/casa-protegida",
    "/proyectos/polarizados-del-este",
    "/preguntas-frecuentes",
    "/blog",
    "/contacto",
    "/autoelectrico",
    ...blogArticles.map((article) => `/blog/${article.slug}`),
  ];
  return pages.map((path) => ({
    url: new URL(path || "/", siteConfig.domain).toString(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/blog/") ? 0.7 : 0.8,
  }));
}
