import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const titulos = Bricolage_Grotesque({ variable: "--font-titulos", subsets: ["latin"] });
const texto = Inter({ variable: "--font-texto", subsets: ["latin"] });

const titulo = "Postgrado UNEMI · Elige tu maestría";
const descripcion =
  "Explora las maestrías de Postgrado UNEMI, simula tus cuotas de pago y mira cuántas horas a la semana necesitas para estudiar sin dejar tu trabajo.";

/**
 * Dirección pública del sitio, para que la imagen al compartir (app/opengraph-image.png) salga
 * con URL absoluta. Netlify define CONTEXT, URL (producción) y DEPLOY_PRIME_URL (p. ej. la rama
 * dev) durante el build; en local se usa el dominio de producción.
 */
const sitio =
  (process.env.CONTEXT === "production" ? process.env.URL : process.env.DEPLOY_PRIME_URL) ??
  "https://maestriasunemi.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(sitio),
  title: titulo,
  description: descripcion,
  // La imagen la agrega Next desde app/opengraph-image.png: es cuadrada para que WhatsApp la
  // muestre como miniatura a la izquierda del texto.
  openGraph: {
    type: "website",
    locale: "es_EC",
    siteName: "Postgrado UNEMI",
    title: titulo,
    description: descripcion,
    url: "/",
  },
  twitter: { card: "summary", title: titulo, description: descripcion },
};

export const viewport: Viewport = {
  themeColor: "#f4f6f8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${titulos.variable} ${texto.variable}`}>
      <body>{children}</body>
    </html>
  );
}
