"use client";

import { AREAS, PROGRAMAS, dinero, vigentes } from "@/lib/programas";
import { useHoy } from "./useHoy";

interface Props {
  visible: boolean;
  onArea: (indice: number) => void;
  /** Señalar un área (cursor o foco) la ilumina en el mapa; `null` la suelta. */
  onAsomar: (indice: number | null) => void;
}

export default function Hero({ visible, onArea, onAsomar }: Props) {
  // Mismo filtro que el panel de área: solo cuentan las maestrías que aún no empiezan.
  const lista = vigentes(PROGRAMAS, useHoy());
  const porArea = AREAS.map((a) => lista.filter((p) => p.area === a.nombre));
  return (
    <section className={`capa hero ${visible ? "visible" : ""}`} inert={!visible}>
      {/* Panel opaco: el texto no va directo sobre el mapa. */}
      <div className="hero-caja">
        <h1>
          Posgrado <em>UNEMI</em>
        </h1>
        <p className="hero-bajada">
          {lista.length} maestrías por iniciar. Elige un área, abre la maestría que te interesa y
          mira al instante cuánto pagarías en cuotas.
        </p>

        <div className="areas-grid" onMouseLeave={() => onAsomar(null)}>
          {AREAS.map((a, i) => {
            const programas = porArea[i];
            const desde = programas.length
              ? Math.min(...programas.map((p) => p.precio_usd).filter((n) => n > 0))
              : 0;
            return (
              <button
                key={a.nombre}
                type="button"
                className="area-tarjeta"
                style={{ ["--c" as string]: a.color }}
                onClick={() => onArea(i)}
                onMouseEnter={() => onAsomar(i)}
                onFocus={() => onAsomar(i)}
                onBlur={() => onAsomar(null)}
              >
                <span className="area-nombre">{a.corto}</span>
                {/* Un punto por maestría: el tamaño del área de un vistazo. */}
                <span className="area-puntos" aria-hidden="true">
                  {programas.map((p, j) => (
                    <i key={p.id} style={{ ["--i" as string]: j }} />
                  ))}
                </span>
                <span className="area-pie">
                  <span className="area-meta">
                    {programas.length} {programas.length === 1 ? "maestría" : "maestrías"}
                  </span>
                  {Number.isFinite(desde) && desde > 0 && (
                    <span className="area-desde">Desde {dinero(desde)}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
