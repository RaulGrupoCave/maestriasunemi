import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const titulos = Bricolage_Grotesque({ variable: "--font-titulos", subsets: ["latin"] });
const texto = Inter({ variable: "--font-texto", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Postgrado UNEMI · Elige tu maestría",
  description:
    "Explora las maestrías de Postgrado UNEMI, simula tus cuotas de pago y mira cuántas horas a la semana necesitas para estudiar sin dejar tu trabajo.",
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
