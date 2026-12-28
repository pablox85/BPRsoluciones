import type { NextConfig } from "next";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));

const baseCsp = "frame-ancestors 'none'; object-src 'none'; base-uri 'self'";

// Explicit script hosts; preview remains statically rendered, so Next hydration
// and the existing analytics bootstraps still need inline script elements.
const previewScriptHosts = [
  "'self'",
  "https://www.googletagmanager.com",
  "https://www.clarity.ms",
  "https://scripts.clarity.ms",
  "https://us-assets.i.posthog.com",
  "https://eu-assets.i.posthog.com",
  "https://va.vercel-scripts.com",
  "https://vercel.live",
] as const;

const previewScriptCsp = [
  baseCsp,
  `script-src ${previewScriptHosts.join(" ")} 'unsafe-inline'`,
  "script-src-attr 'none'",
  "worker-src 'self' blob:",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/demoautomotora", destination: "/automotora-demo/index.html" }, { source: "/demoautomotora/admin", destination: "/automotora-demo/admin.html" }];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: baseCsp },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }, {
      source: "/:path*",
      has: [{ type: "host", value: "preview.bprsoluciones.uy" }],
      headers: [
        { key: "X-Robots-Tag", value: "noindex" },
        { key: "Content-Security-Policy", value: previewScriptCsp },
      ],
    }, ...["/demoautomotora/:path*", "/automotora-demo/:path*"].map(source => ({
      source,
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Content-Security-Policy", value: `${baseCsp}; script-src 'self'; script-src-attr 'none'; worker-src 'self' blob:` },
      ],
    }))];
  },
  allowedDevOrigins: ["192.168.1.14"],
  turbopack: {
    root: join(projectRoot),
  },
};

export default nextConfig;
