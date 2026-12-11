import type { ReactNode } from "react";
import type { Dibujo } from "@/lib/programas";

/**
 * Trazos hechos a mano: el garabato de cada área y las marcas de marcador (flecha, subrayado
 * y círculo). Son decorativos (`aria-hidden`); el color lo pone el CSS con `currentColor`.
 */

const GARABATOS: Record<Dibujo, ReactNode> = {
  // Libro abierto
  libro: (
    <>
      <path d="M32 19C26 13.5 16 12 8.5 15.5L9 47.5C16 44 26 45.5 32 51C38 45.5 48 44 55.5 47.5L55 15.5C48 12 38 13.5 32 19Z" />
      <path d="M32 19L32.4 50" />
      <path d="M15 24C18.5 23 22.5 23.4 26 25.2M15.2 31.5C18.5 30.5 22.5 31 26 32.8M38 25.2C41.5 23.4 45.5 23 49 24" />
    </>
  ),
  // Gráfico que sube
  grafico: (
    <>
      <path d="M10 11L10.6 53.5L56 52.5" />
      <path d="M17 44L27 32.5L34.5 39L51 17.5" />
      <path d="M40.5 16.5L51.5 16.8L51 28" />
    </>
  ),
  // Corazón con pulso
  corazon: (
    <>
      <path d="M32 53C14 41 7.5 29.5 11.5 20C15.5 11.5 27 12 32 22.5C37 12 48.5 11.5 52.5 20C56.5 29.5 50 41 32 53Z" />
      <path d="M18.5 32.5L25.5 32.8L29.5 25.5L34.5 40L38.5 32.5L45.5 32.8" />
    </>
  ),
  // Átomo
  atomo: (
    <>
      <path d="M7 32C7 26 18 21.5 32 21.5C46 21.5 57 26 57 32C57 38 46 42.5 32 42.5C18 42.5 7 38 7 32Z" />
      <path
        d="M7 32C7 26 18 21.5 32 21.5C46 21.5 57 26 57 32C57 38 46 42.5 32 42.5C18 42.5 7 38 7 32Z"
        transform="rotate(60 32 32)"
      />
      <path
        d="M7 32C7 26 18 21.5 32 21.5C46 21.5 57 26 57 32C57 38 46 42.5 32 42.5C18 42.5 7 38 7 32Z"
        transform="rotate(120 32 32)"
      />
      <circle cx="32" cy="32" r="2.6" fill="currentColor" />
    </>
  ),
  // Balanza
  balanza: (
    <>
      <path d="M32 11L32.4 52M22 53.5L42.5 53" />
      <path d="M11.5 20.5C20 17 44 17 52.5 20.5" />
      <path d="M11.5 20.5L5.5 36.5M11.5 20.5L18.5 36.5M4.5 36.5C7.5 44 16.5 44 19.5 36.5Z" />
      <path d="M52.5 20.5L45.5 36.5M52.5 20.5L59 36.5M44.5 36.5C47.5 44 56.5 44 59.8 36.5Z" />
    </>
  ),
};

/** Garabato que identifica a un área. */
export function Garabato({ dibujo }: { dibujo: Dibujo }) {
  return (
    <svg className="garabato" viewBox="0 0 64 64" aria-hidden="true">
      {GARABATOS[dibujo]}
    </svg>
  );
}

/** Flecha curva que baja hacia lo que hay que tocar. */
export function Flecha() {
  return (
    <svg className="trazo flecha" viewBox="0 0 72 56" aria-hidden="true">
      <path pathLength={1} d="M4 9C26 3 50 12 58 44" />
      <path pathLength={1} d="M46 36.5L58.5 46L66 32" />
    </svg>
  );
}

/** Subrayado de marcador: se estira al ancho del texto que subraya. */
export function Subrayado() {
  return (
    <svg
      className="trazo subrayado"
      viewBox="0 0 300 16"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        pathLength={1}
        d="M4 9.5C42 4 86 12.5 138 7C188 2.5 240 11 296 6.5"
      />
    </svg>
  );
}

/** Globo terráqueo a mano: acompaña al beneficio internacional de la ficha. */
export function Globo() {
  return (
    <svg className="trazo globo" viewBox="0 0 64 64" aria-hidden="true">
      <path
        pathLength={1}
        d="M32 5C47 4 59 16 59 32C59 48 47 60 31 59C16 58 5 47 5 31C5 16 16 6 35 5"
      />
      <path pathLength={1} d="M32 5C20 14 20 50 31 59" />
      <path pathLength={1} d="M32 5C44 14 44 50 31 59" />
      <path pathLength={1} d="M5 31C20 34 44 34 59 32" />
      <path pathLength={1} d="M11 17C24 21 41 21 53 17" />
      <path pathLength={1} d="M11 46C24 42 41 42 53 46" />
    </svg>
  );
}

/** Círculo de marcador alrededor de una cifra: el trazo se cruza al cerrar, como a mano. */
export function Circulo() {
  return (
    <svg
      className="trazo circulo"
      viewBox="0 0 200 80"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        pathLength={1}
        d="M150 9C104 0 32 5 13 31C-2 55 44 75 104 74C160 73 200 56 190 30C183 12 140 4 96 7"
      />
    </svg>
  );
}
