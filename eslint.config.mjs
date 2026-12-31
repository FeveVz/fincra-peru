import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Las fotos del panel y del visor van con <img> a propósito (ver components/site/foto.tsx)
      "@next/next/no-img-element": "off",
    },
  },
  // public/maplibre se copia de la librería en cada build
  { ignores: ["node_modules/**", ".next/**", "next-env.d.ts", "public/**"] },
];

export default eslintConfig;
