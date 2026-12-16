import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

// Tipografía de marca: Figtree (OFL), variable 300–900
const figtree = localFont({
  src: [
    { path: "../fonts/figtree-latin-wght-normal.woff2", weight: "300 900", style: "normal" },
    { path: "../fonts/figtree-latin-ext-wght-normal.woff2", weight: "300 900", style: "normal" },
  ],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MiPropiedad.pe — Compara con calma, elige con alma.",
  description:
    "Plataforma inmobiliaria peruana con fichas técnicas honestas, Trust Score de verificación legal, comparador de propiedades y calculadora de cierre. Sin publicidad engañosa. Solo datos duros. Ica, Perú.",
  keywords: [
    "inmuebles Perú",
    "terrenos Ica",
    "casas Lima",
    "trust score inmobiliario",
    "comparador propiedades",
    "ficha técnica inmobiliaria",
    "propiedades saneadas",
    "terrenos saneados Ica",
    "inversión inmobiliaria Perú",
    "calculadora cierre inmobiliario",
    "precio metro cuadrado Perú",
    "verificación legal inmueble",
  ],
  authors: [{ name: "MiPropiedad.pe" }],
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "MiPropiedad.pe — Compara con calma, elige con alma.",
    description:
      "Plataforma inmobiliaria que prioriza la transparencia. Fichas técnicas honestas con Trust Score de verificación legal.",
    siteName: "MiPropiedad.pe",
    type: "website",
    locale: "es_PE",
  },
  twitter: {
    card: "summary_large_image",
    title: "MiPropiedad.pe — Compara con calma, elige con alma.",
    description:
      "Fichas técnicas honestas, Trust Score de verificación legal, comparador de propiedades.",
  },
  robots: {
    index: true,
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
