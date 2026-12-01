"use client";

import { useState } from "react";
import {
  EXTRAIDO,
  FUENTE,
  type Programa,
  areaDe,
  buscarPorNombre,
  dinero,
  fechaLarga,
  parseFecha,
} from "@/lib/programas";
import CuotasSimulator from "./CuotasSimulator";
import Selector from "./Selector";
import StudyPlanner from "./StudyPlanner";

interface Props {
  programa: Programa;
  visible: boolean;
  onVolver: () => void;
  onElegir: (id: number) => void;
}

const POR_CONFIRMAR = "Por confirmar";

function fecha(iso: string): string {
  const d = parseFecha(iso);
  return d ? fechaLarga(d) : POR_CONFIRMAR;
}

function ListaProgramas({
  titulo,
  nombres,
  onElegir,
}: {
  titulo: string;
  nombres: string[];
  onElegir: (id: number) => void;
}) {
  if (!nombres.length) return null;
  return (
    <div className="homologa-col">
      <h3>{titulo}</h3>
      <ul>
        {nombres.map((nombre) => {
          const destino = buscarPorNombre(nombre);
          return (
            <li key={nombre}>
              {destino ? (
                <button type="button" onClick={() => onElegir(destino.id)}>
                  {nombre} <span aria-hidden="true">→</span>
                </button>
              ) : (
                nombre
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ProgramDetail({ programa: p, visible, onVolver, onElegir }: Props) {
  const area = areaDe(p);
  const [fichaRota, setFichaRota] = useState(false);
  const requisitos = p.requisitos
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean);
  const fichaDistinta =
    p.modalidad_en_ficha && p.modalidad_en_ficha.toLowerCase() !== p.modalidad.toLowerCase();
  const hayPresencial = p.asistencia_presencial || p.modulos_presenciales.length > 0;
  const hayHomologacion = p.homologable_desde.length > 0 || p.sirve_para_homologar.length > 0;
  const hayFicha = p.ficha_imagen_url || p.ficha_enlace || p.ficha_descarga;

  return (
    <article
      className={`ficha ${visible ? "visible" : ""}`}
      style={{ ["--c" as string]: area.color }}
      inert={!visible}
    >
      <div className="ficha-barra">
        <button type="button" className="volver" onClick={onVolver}>
          <span aria-hidden="true">←</span> {area.corto}
        </button>
        <Selector compacto onElegir={onElegir} excluirId={p.id} />
      </div>

      <div className="ficha-cuerpo">
        <header className="ficha-cabecera">
          <p className="etiquetas">
            <span className="etiqueta area">{area.nombre}</span>
            <span className="etiqueta">{p.modalidad}</span>
          </p>
          <h1>{p.nombre}</h1>
          {p.resolucion_ces && (
            <p className="resolucion">Aprobada por el CES · Resolución {p.resolucion_ces}</p>
          )}
        </header>

        <dl className="datos">
          <div>
            <dt>Inversión</dt>
            <dd className="grande">{dinero(p.precio_usd)}</dd>
            {p.precio_en_ficha !== p.precio_usd && (
              <dd className="nota">Precio en la ficha: {dinero(p.precio_en_ficha)}</dd>
            )}
          </div>
        </dl>
        <CuotasSimulator programa={p} />
        <dl className="datos">
          <div>
            <dt>Duración</dt>
            <dd className="grande">{p.duracion || POR_CONFIRMAR}</dd>
          </div>
          <div className="ancho">
            <dt>Inicio de clases</dt>
            <dd className="grande">{fecha(p.fecha_inicio_clases)}</dd>
            <dd className="nota">Inicio del programa: {fecha(p.fecha_inicio_programa)}</dd>
          </div>
          <div className="ancho">
            <dt>Horario</dt>
            <dd>{p.horario || POR_CONFIRMAR}</dd>
          </div>
          <div className="ancho">
            <dt>Modalidad</dt>
            <dd>{p.modalidad}</dd>
            {fichaDistinta && <dd className="nota">Según la ficha: {p.modalidad_en_ficha}</dd>}
          </div>
          
          
        </dl>
        

        <div className={`dos-columnas ${hayFicha ? "" : "sola"}`}>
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

          {hayFicha && (
            <aside className="bloque ficha-oficial">
              <h2>Ficha oficial</h2>
              {p.ficha_imagen_url && !fichaRota && (
                <a href={p.ficha_enlace || p.ficha_imagen_url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.ficha_imagen_url}
                    alt={`Ficha de ${p.nombre}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setFichaRota(true)}
                  />
                </a>
              )}
              <p className="acciones">
                {p.ficha_enlace && (
                  <a className="boton" href={p.ficha_enlace} target="_blank" rel="noreferrer">
                    Ver ficha
                  </a>
                )}
                {p.ficha_descarga && (
                  <a className="boton suave" href={p.ficha_descarga} target="_blank" rel="noreferrer">
                    Descargar
                  </a>
                )}
              </p>
            </aside>
          )}
        </div>

        {hayHomologacion && (
          <section className="bloque">
            <h2>Homologación</h2>
            <div className="homologa">
              <ListaProgramas
                titulo="Puedes homologar si vienes de"
                nombres={p.homologable_desde}
                onElegir={onElegir}
              />
              <ListaProgramas
                titulo="Esta maestría te sirve para homologar"
                nombres={p.sirve_para_homologar}
                onElegir={onElegir}
              />
            </div>
          </section>
        )}

        <StudyPlanner programa={p} />

        <footer className="ficha-pie">
          Información tomada de{" "}
          <a href={FUENTE} target="_blank" rel="noreferrer">
            {FUENTE.replace(/^https?:\/\/|\/$/g, "")}
          </a>{" "}
          el {fecha(EXTRAIDO)}. Valores, fechas y horarios pueden cambiar; confírmalos con Postgrado
          UNEMI antes de inscribirte.
        </footer>
      </div>
    </article>
  );
}
