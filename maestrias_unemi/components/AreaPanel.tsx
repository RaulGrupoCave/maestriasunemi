"use client";

import {
  type AreaInfo,
  PROGRAMAS,
  agruparPorMes,
  dinero,
  fechaCorta,
  fechaInicio,
  nombreCorto,
  vigentes,
} from "@/lib/programas";
import { useHoy } from "./useHoy";

interface Props {
  area: AreaInfo;
  visible: boolean;
  onVolver: () => void;
  onElegir: (id: number) => void;
}

/** Segundo paso: las maestrías del área elegida, sobre el mapa desenfocado. */
export default function AreaPanel({ area, visible, onVolver, onElegir }: Props) {
  const hoy = useHoy();
  // Solo las que aún no empiezan (según fecha_inicio_programa).
  const programas = vigentes(
    PROGRAMAS.filter((p) => p.area === area.nombre),
    hoy,
  );
  return (
    <section
      className={`capa panel-area ${visible ? "visible" : ""}`}
      style={{ ["--c" as string]: area.color }}
      inert={!visible}
    >
      <div className="panel-area-cuerpo">
        <button type="button" className="volver" onClick={onVolver}>
          <span aria-hidden="true">←</span> Todas las áreas
        </button>
        <h2>
          <small>Maestrías en</small>
          {area.corto}
        </h2>
        <p className="tenue">
          {programas.length === 0
            ? "Por ahora no hay maestrías por iniciar en esta área."
            : `${programas.length} ${programas.length === 1 ? "maestría" : "maestrías"} por iniciar. Elige una para ver su ficha completa.`}
        </p>

        {agruparPorMes(programas).map((g) => (
          <section key={g.clave} className="mes-grupo" aria-label={`${g.mes} ${g.anio}`.trim()}>
            <h3 className="mes-divisor">
              <span className="mes-nombre">{g.mes}</span>
              {g.anio && <span className="mes-anio">{g.anio}</span>}
            </h3>
            <div className="carreras-grid">
              {g.programas.map((p) => {
                const inicio = fechaInicio(p);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="carrera-tarjeta"
                    onClick={() => onElegir(p.id)}
                  >
                    <span className="carrera-nombre">{nombreCorto(p.nombre)}</span>
                    <span className="carrera-meta">
                      {p.modalidad}
                      {p.duracion ? ` · ${p.duracion}` : ""}
                      {inicio ? ` · Inicia ${fechaCorta(inicio)}` : ""}
                    </span>
                    <span className="carrera-precio">{dinero(p.precio_usd)}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
