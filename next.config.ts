import type { NextConfig } from "next";

// Mientras la web se termina, todas las respuestas llevan «noindex» (ver src/lib/indexar.ts)
const INDEXAR = process.env.INDEXAR === "si";

const seguridad = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Nadie puede mostrar la web (ni el panel) dentro de otra página
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Fotos que sube el panel (Supabase Storage)
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
    // Las fotos no cambian de nombre: se guardan 31 días y en pocos tamaños para no gastar el cupo de Vercel
    minimumCacheTTL: 60 * 60 * 24 * 31,
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [64, 256, 384],
  },
  async headers() {
    const todas = INDEXAR ? seguridad : [...seguridad, { key: "X-Robots-Tag", value: "noindex" }];
    return [{ source: "/:path*", headers: todas }];
  },
};

export default nextConfig;
