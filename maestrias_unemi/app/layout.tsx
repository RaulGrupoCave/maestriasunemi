import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Playwrite_CO } from "next/font/google";
import "./globals.css";

// Una sola familia para títulos y texto: el eje de ancho (wdth) da los títulos condensados y
// el tamaño óptico (opsz) ajusta el dibujo de la letra entre el texto y los títulos grandes.
const titulos = Bricolage_Grotesque({
  variable: "--font-titulos",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});
// Letra corrida escolar (modelo de Colombia): las notas "a mano" de la página. No publica
// subconjuntos, así que no admite `subsets` ni precarga.
const mano = Playwrite_CO({ variable: "--font-mano", display: "swap" });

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
  themeColor: "#fdfdfd",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${titulos.variable} ${mano.variable}`}>
      <body>{children}</body>
    </html>
  );
}
