import type { NextConfig } from "next";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));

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
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }, ...["/demoautomotora/:path*", "/automotora-demo/:path*"].map(source => ({
      source,
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; script-src 'self'; script-src-attr 'none'; worker-src 'self' blob:" },
      ],
    }))];
  },
  allowedDevOrigins: ["192.168.1.14"],
  turbopack: {
    root: join(projectRoot),
  },
};

export default nextConfig;
