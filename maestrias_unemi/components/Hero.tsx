"use client";

import type { CSSProperties } from "react";
import { AREAS, PROGRAMAS, dinero, varsDeArea, vigentes } from "@/lib/programas";
import { Flecha, Garabato } from "./Trazos";
import { useHoy } from "./useHoy";

interface Props {
  visible: boolean;
  onArea: (indice: number) => void;
  /** Señalar un área (cursor o foco) la ilumina en el mapa; `null` la suelta. */
  onAsomar: (indice: number | null) => void;
}

/** Inclinación de cada tarjeta, en grados: quedan como puestas a mano sobre la mesa. */
const GIROS = [-1.3, 1, -0.7, 1.2, -1];

export default function Hero({ visible, onArea, onAsomar }: Props) {
  // Mismo filtro que el panel de área: solo cuentan las maestrías que aún no empiezan.
  const lista = vigentes(PROGRAMAS, useHoy());
  const porArea = AREAS.map((a) => lista.filter((p) => p.area === a.nombre));
  return (
    <section className={`capa hero ${visible ? "visible" : ""}`} inert={!visible}>
      {/* Panel opaco: el texto no va directo sobre el mapa. */}
      <div className="hero-caja">
        <h1>¿Qué quieres estudiar?</h1>
        <p className="hero-bajada">
          Posgrado UNEMI tiene {lista.length} maestrías por iniciar. Abre la que te interese y
          mira al instante cuánto pagarías en cuotas.
        </p>
        {/* Nota con flecha: dice por dónde se empieza. */}
        <p className="hero-nota">
          <span className="nota">Elige un área para empezar</span>
          <Flecha />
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
                style={{ ...varsDeArea(a), "--giro": `${GIROS[i % GIROS.length]}deg` } as CSSProperties}
                onClick={() => onArea(i)}
                onMouseEnter={() => onAsomar(i)}
                onFocus={() => onAsomar(i)}
                onBlur={() => onAsomar(null)}
              >
                <Garabato dibujo={a.dibujo} />
                <span className="area-nombre">{a.corto}</span>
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
