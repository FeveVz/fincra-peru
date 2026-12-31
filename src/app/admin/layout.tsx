import type { Metadata } from "next";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Administración — MiPropiedad.pe",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      {/* Avisos del panel: «Propiedad guardada», «No se pudo eliminar»… */}
      <Toaster position="top-center" richColors closeButton duration={5000} />
    </>
  );
}
