import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { INDEXAR } from "@/lib/indexar";

// Tipografía de marca: Figtree (OFL), variable 300–900
const figtree = localFont({
  src: [
    { path: "../fonts/figtree-latin-wght-normal.woff2", weight: "300 900", style: "normal" },
    { path: "../fonts/figtree-latin-ext-wght-normal.woff2", weight: "300 900", style: "normal" },
  ],
  variable: "--font-figtree",
  display: "swap",
});

const TITULO = "Terrenos, casas y departamentos en venta en Ica | MiPropiedad.pe";
const DESCRIPCION =
  "Compara con calma, elige con alma. Terrenos, casas y departamentos en venta en el departamento de Ica, con ficha técnica, estado legal, precio por m² y comparador.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mipropiedad.pe"),
  title: TITULO,
  description: DESCRIPCION,
  authors: [{ name: "MiPropiedad.pe" }],
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: TITULO,
    description: DESCRIPCION,
    siteName: "MiPropiedad.pe",
    type: "website",
    locale: "es_PE",
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRIPCION,
  },
  // Mientras la web se termina, Google no la indexa (ver src/lib/indexar.ts)
  robots: {
    index: INDEXAR,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${figtree.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
