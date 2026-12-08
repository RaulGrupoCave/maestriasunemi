"use client";

import { type CSSProperties, useState } from "react";
import {
  type AreaInfo,
  PROGRAMAS,
  agruparPorMes,
  dinero,
  fechaCorta,
  fechaInicio,
  nombreCorto,
  varsDeArea,
  vigentes,
} from "@/lib/programas";
import { useHoy } from "./useHoy";
import Logo from "./Logo";
import { Subrayado } from "./Trazos";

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
  // Filtro por modalidad: solo aparece si el área tiene más de una.
  const modalidades = [...new Set(programas.map((p) => p.modalidad))].sort();
  const [modalidad, setModalidad] = useState<string | null>(null);
  const activa = modalidad && modalidades.includes(modalidad) ? modalidad : null;
  const mostrados = activa ? programas.filter((p) => p.modalidad === activa) : programas;
  const filtros: { valor: string | null; nombre: string; n: number }[] = [
    { valor: null, nombre: "Todas", n: programas.length },
    ...modalidades.map((m) => ({
      valor: m,
      nombre: m,
      n: programas.filter((p) => p.modalidad === m).length,
    })),
  ];
  return (
    <section
      className={`capa panel-area ${visible ? "visible" : ""}`}
      style={varsDeArea(area) as CSSProperties}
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
          <small className="nota">Maestrías en</small>{" "}
          <span className="area-titulo">
            {area.corto}
            <Subrayado />
          </span>
        </h2>
        <p className="tenue">
          {programas.length === 0
            ? "Por ahora no hay maestrías por iniciar en esta área."
            : `${programas.length} ${programas.length === 1 ? "maestría está" : "maestrías están"} por iniciar. Abre la que te llame la atención.`}
        </p>

        {modalidades.length > 1 && (
          <div className="filtros" role="group" aria-label="Filtrar por modalidad">
            {filtros.map((f) => (
              <button
                key={f.nombre}
                type="button"
                aria-pressed={activa === f.valor}
                onClick={() => setModalidad(f.valor)}
              >
                {f.nombre} <span className="filtro-n">{f.n}</span>
              </button>
            ))}
          </div>
        )}

        {/* La clave reinicia la entrada en cascada de las tarjetas al cambiar el filtro. */}
        <div key={activa ?? "todas"}>
          {agruparPorMes(mostrados).map((g) => (
            <section key={g.clave} className="mes-grupo" aria-label={`${g.mes} ${g.anio}`.trim()}>
              <h3 className="mes-divisor">
                <span className="mes-nombre">{g.mes}</span>
                {g.anio && <span className="mes-anio">{g.anio}</span>}
              </h3>
              <div className="carreras-grid">
                {g.programas.map((p, j) => {
                  const inicio = fechaInicio(p);
                  return (
                    <article
                      key={p.id}
                      className="carrera-tarjeta"
                      style={{ ["--i" as string]: Math.min(j, 8) }}
                    >
                      <h4 className="carrera-nombre">{nombreCorto(p.nombre)}</h4>
                      <ul className="carrera-meta">
                        <li>{p.modalidad}</li>
                        {p.duracion && <li>{p.duracion}</li>}
                        {inicio && <li>Inicia {fechaCorta(inicio)}</li>}
                      </ul>
                      <div className="carrera-pie">
                        <span className="carrera-precio">{dinero(p.precio_usd)}</span>
                        {/* Su ::after cubre toda la tarjeta: clic en cualquier parte abre la ficha. */}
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
      </div>
    </section>
  );
}
