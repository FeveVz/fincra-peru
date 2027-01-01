import type { NextConfig } from "next";

// Mientras la web se termina, todas las respuestas llevan «noindex» (ver src/lib/indexar.ts)
const INDEXAR = process.env.INDEXAR === "si";
const SOLO_GUIAS = process.env.INDEXAR === "guias";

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
    const noindex = [{ key: "X-Robots-Tag", value: "noindex" }];
    return [
      { source: "/:path*", headers: seguridad },
      ...(INDEXAR ? [] : SOLO_GUIAS
        ? [{ source: "/", headers: noindex }, { source: "/((?!guias(?:/|$)|robots\\.txt|sitemap\\.xml).+)", headers: noindex }]
        : [{ source: "/:path*", headers: noindex }]),
    ];
  },
  async redirects() {
    // La guía de alcabala ya no lleva el año en la dirección
    return [{ source: "/guias/alcabala-2026", destination: "/guias/alcabala", permanent: true }];
  },
};

export default nextConfig;
