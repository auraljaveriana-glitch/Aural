import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BotonWhatsapp from "@/components/BotonWhatsapp";
import { site } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.dominio),
  title: {
    default: "Aural Centros Auditivos | Vuelve a escuchar lo que más te importa",
    template: "%s | Aural Centros Auditivos",
  },
  description: site.descripcion,
  // ícono para Google y los navegadores (Google pide múltiplos de 48 px)
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
  openGraph: {
    siteName: "Aural Centros Auditivos",
    locale: "es_CO",
    type: "website",
  },
};

/* datos de la empresa para Google (nombre, logo, redes) */
const organizacion = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Aural Colombia",
  alternateName: "Aural Centros Auditivos",
  url: site.dominio,
  logo: `${site.dominio}/icon-512.png`,
  sameAs: [site.redes.facebook, site.redes.instagram, site.redes.youtube],
};

export const viewport: Viewport = {
  themeColor: "#041e42",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizacion) }} />
        <Header />
        <main>{children}</main>
        <Footer />
        <BotonWhatsapp />
      </body>
    </html>
  );
}
