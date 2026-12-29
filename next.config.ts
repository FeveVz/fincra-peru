import type { NextConfig } from "next";

// Mientras la web se termina, todas las respuestas llevan «noindex» (ver src/lib/indexar.ts)
const INDEXAR = process.env.INDEXAR === "si";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  async headers() {
    return INDEXAR ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
};

export default nextConfig;
