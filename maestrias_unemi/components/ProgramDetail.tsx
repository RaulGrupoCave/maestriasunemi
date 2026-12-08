"use client";

import type { CSSProperties } from "react";
import {
  type Programa,
  areaDe,
  dinero,
  fechaInicio,
  fechaLarga,
  varsDeArea,
} from "@/lib/programas";
import {
  CONVALIDACION_INTERNACIONAL,
  beneficiosVigentes,
} from "@/lib/beneficios";
import CuotasSimulator from "./CuotasSimulator";
import Logo from "./Logo";
import Selector from "./Selector";
import { Garabato, Globo, Subrayado } from "./Trazos";
import { useHoy } from "./useHoy";

interface Props {
  programa: Programa;
  visible: boolean;
  onVolver: () => void;
  onInicio: () => void;
  onElegir: (id: number) => void;
}

const POR_CONFIRMAR = "A tu ritmo";

export default function ProgramDetail({
  programa: p,
  visible,
  onVolver,
  onInicio,
  onElegir,
}: Props) {
  const area = areaDe(p);
  // Una sola fecha, la misma de las tarjetas del área: inicio del programa (o de clases).
  const inicio = fechaInicio(p);
  const hoy = useHoy();
  const internacional = hoy !== null && beneficiosVigentes(hoy);
  const requisitos = p.requisitos
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean);
  const fichaDistinta =
    p.modalidad_en_ficha &&
    p.modalidad_en_ficha.toLowerCase() !== p.modalidad.toLowerCase();
  const hayPresencial =
    p.asistencia_presencial || p.modulos_presenciales.length > 0;

  return (
    <article
      className={`ficha ${visible ? "visible" : ""}`}
      style={varsDeArea(area) as CSSProperties}
      inert={!visible}
    >
      <div className="ficha-barra">
        {/* Mismo ancho y margen que .ficha-cuerpo: logo y botón quedan alineados con el texto. */}
        <div className="ficha-barra-cuerpo">
          <div className="vista-logo">
            <Logo onInicio={onInicio} />
          </div>
          <div className="ficha-barra-fila">
            <button type="button" className="volver" onClick={onVolver}>
              <span aria-hidden="true">←</span> {area.corto}
            </button>
            <Selector compacto onElegir={onElegir} excluirId={p.id} />
          </div>
        </div>
      </div>

      <div className="ficha-cuerpo">
        <header className="ficha-cabecera">
          {/* El garabato del área, grande, acompaña al título. */}
          <Garabato dibujo={area.dibujo} />
          <p className="etiquetas">
            <span className="etiqueta area">{area.nombre}</span>
            <span className="etiqueta">{p.modalidad}</span>
          </p>
          <h1>{p.nombre}</h1>
          {p.resolucion_ces && (
            <p className="resolucion">
              Aprobada por el CES · Resolución {p.resolucion_ces}
            </p>
          )}
        </header>

        <dl className="datos">
          <div>
            <dt>Inversión</dt>
            <dd className="grande">{dinero(p.precio_usd)}</dd>
            {p.precio_en_ficha !== p.precio_usd && (
              <dd className="nota">
                Precio en la ficha: {dinero(p.precio_en_ficha)}
              </dd>
            )}
          </div>
        </dl>
        <CuotasSimulator programa={p} />
        {/* Beneficio internacional: fuera del simulador y directo sobre el color del área,
            para que no se confunda con las tarjetas de datos. */}
        {internacional && (
          <section className="internacional">
            <Globo />
            <div>
              <h2>
                <span>
                  {CONVALIDACION_INTERNACIONAL.titulo}
                  <Subrayado />
                </span>
              </h2>
              <p>{CONVALIDACION_INTERNACIONAL.texto}</p>
              <p className="nota">{CONVALIDACION_INTERNACIONAL.nota}</p>
            </div>
          </section>
        )}
        <dl className="datos">
          <div>
            <dt>Duración</dt>
            <dd className="grande">{p.duracion || POR_CONFIRMAR}</dd>
          </div>
          <div className="ancho">
            <dt>Inicio</dt>
            <dd className="grande">
              {inicio ? fechaLarga(inicio) : POR_CONFIRMAR}
            </dd>
          </div>
          <div className="ancho">
            <dt>Horario</dt>
            <dd>{p.horario || POR_CONFIRMAR}</dd>
          </div>
          <div className="ancho">
            <dt>Modalidad</dt>
            <dd>{p.modalidad}</dd>
            {fichaDistinta}
          </div>
        </dl>

        <div className="dos-columnas sola">
          <div>
            <section className="bloque">
              <h2>Requisitos</h2>
              {requisitos.length ? (
                <ul className="checks">
                  {requisitos.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              ) : (
                <p className="tenue">{POR_CONFIRMAR}.</p>
              )}
            </section>

            <section className="bloque">
              <h2>Perfil de ingreso</h2>
              <p className={p.perfil_ingreso ? "perfil" : "tenue"}>
                {p.perfil_ingreso || `${POR_CONFIRMAR}.`}
              </p>
            </section>

            <section className="bloque">
              <h2>¿De qué trata?</h2>
              <p className={p.de_que_trata ? "perfil" : "tenue"}>
                {p.de_que_trata || `${POR_CONFIRMAR}.`}
              </p>
            </section>

            {hayPresencial && (
              <section className="bloque">
                <h2>Asistencia presencial</h2>
                {p.asistencia_presencial && <p>{p.asistencia_presencial}.</p>}
                {p.modulos_presenciales.length > 0 && (
                  <>
                    <h3>Módulos presenciales</h3>
                    <ul className="simple">
                      {p.modulos_presenciales.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}
          </div>
        </div>

        <footer className="ficha-pie">
          Valores, fechas y horarios pueden cambiar, confírmalos con Postgrado
          UNEMI antes de inscribirte.
        </footer>
      </div>
    </article>
  );
}
