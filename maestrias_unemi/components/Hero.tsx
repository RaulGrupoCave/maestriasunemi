"use client";

import { AREAS, PROGRAMAS, vigentes } from "@/lib/programas";
import { useHoy } from "./useHoy";

interface Props {
  visible: boolean;
  onArea: (indice: number) => void;
}

export default function Hero({ visible, onArea }: Props) {
  // Mismo filtro que el panel de área: solo cuentan las maestrías que aún no empiezan.
  const lista = vigentes(PROGRAMAS, useHoy());
  const cantidad = AREAS.map((a) => lista.filter((p) => p.area === a.nombre).length);
  return (
    <section className={`capa hero ${visible ? "visible" : ""}`} inert={!visible}>
      <p className="hero-sobre">Universidad Estatal de Milagro</p>
      <h1>
        Postgrado <em>UNEMI</em>
      </h1>
      <p className="hero-bajada">
        {lista.length} maestrías en {AREAS.length} áreas. Elige un área para ver sus maestrías,
        simular tus cuotas y saber cuántas horas a la semana necesitas.
      </p>

      <h2 className="hero-paso">¿Qué área te interesa?</h2>
      <div className="areas-grid">
        {AREAS.map((a, i) => (
          <button
            key={a.nombre}
            type="button"
            className="area-tarjeta"
            style={{ ["--c" as string]: a.color }}
            onClick={() => onArea(i)}
          >
            <span className="area-nombre">{a.corto}</span>
            <span className="area-meta">
              {cantidad[i]} {cantidad[i] === 1 ? "maestría" : "maestrías"}
            </span>
            <span className="area-flecha" aria-hidden="true">
              →
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
