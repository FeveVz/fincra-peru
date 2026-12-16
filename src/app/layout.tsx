import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { MetaPixel } from "@/components/meta-pixel";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mipropiedad.pe"),
  title: "MiPropiedad.pe — Lotes y propiedades en Ica con precio y papeles claros",
  description:
    "Proyectos de lotes y propiedades en Ica con precio, metraje y situación legal a la vista. Agenda tu visita guiada sin compromiso.",
  keywords: ["lotes en Ica", "terrenos en Ica", "venta de lotes Ica", "propiedades Ica", "lotes saneados Ica"],
  authors: [{ name: "MiPropiedad.pe" }],
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "MiPropiedad.pe — Lotes en Ica con precio y papeles claros",
    description: "Precio, metraje y situación legal de cada proyecto. Agenda tu visita guiada.",
    siteName: "MiPropiedad.pe",
    type: "website",
    locale: "es_PE",
    url: "https://mipropiedad.pe",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <MetaPixel />
      </body>
    </html>
  );
}
