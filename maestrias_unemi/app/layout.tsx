import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Montserrat } from "next/font/google";
import Script from "next/script";
import "./globals.css";

// Títulos y notas: Montserrat (pedido del cliente, 2026-12-02).
const titulos = Montserrat({ variable: "--font-titulos", subsets: ["latin"] });
// Texto corrido: Bricolage Grotesque; el tamaño óptico (opsz) afina la letra pequeña.
const texto = Bricolage_Grotesque({
  variable: "--font-texto",
  subsets: ["latin"],
  axes: ["opsz"],
});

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

/**
 * Píxel de Meta. Solo se incluye en el despliegue de producción de Netlify, para que el
 * desarrollo local y la rama dev no ensucien las estadísticas.
 */
const PIXEL_META = "1879610699996235";
const conPixel = process.env.CONTEXT === "production";

/**
 * Código base que entrega Meta, más `disablePushState`: sin él, cada área o maestría que se
 * abre (cambia el # de la URL) contaría como otra visita.
 */
const codigoPixel = `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq.disablePushState = true;
fbq('init', '${PIXEL_META}');
fbq('track', 'PageView');
`;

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
    <html lang="es" className={`${titulos.variable} ${texto.variable}`}>
      <body>
        {children}
        {conPixel && (
          <>
            <Script id="meta-pixel">{codigoPixel}</Script>
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element -- píxel de 1×1 sin JavaScript */}
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                alt=""
                src={`https://www.facebook.com/tr?id=${PIXEL_META}&ev=PageView&noscript=1`}
              />
            </noscript>
          </>
        )}
      </body>
    </html>
  );
}
