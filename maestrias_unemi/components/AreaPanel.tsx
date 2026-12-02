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
import Logo from "./Logo";

interface Props {
  area: AreaInfo;
  visible: boolean;
  onVolver: () => void;
  onInicio: () => void;
  onElegir: (id: number) => void;
}

/** Segundo paso: las maestrías del área elegida, sobre el mapa desenfocado. */
export default function AreaPanel({ area, visible, onVolver, onInicio, onElegir }: Props) {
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
        <div className="vista-logo">
          <Logo onInicio={onInicio} />
        </div>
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
                  <article key={p.id} className="carrera-tarjeta">
                    <h4 className="carrera-nombre">{nombreCorto(p.nombre)}</h4>
                    <ul className="carrera-meta">
                      <li>{p.modalidad}</li>
                      {p.duracion && <li>{p.duracion}</li>}
                      {inicio && <li>Inicia {fechaCorta(inicio)}</li>}
                    </ul>
                    <div className="carrera-pie">
                      <span className="carrera-precio">{dinero(p.precio_usd)}</span>
                      {/* Solo este botón abre la ficha; la tarjeta no es clicable. */}
                      <button
                        type="button"
                        className="carrera-ver"
                        aria-label={`Ver más información de ${p.nombre}`}
                        onClick={() => onElegir(p.id)}
                      >
                        Ver más información <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
