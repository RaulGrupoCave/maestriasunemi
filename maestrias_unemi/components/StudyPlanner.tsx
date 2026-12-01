"use client";

import { useState } from "react";
import {
  type Bloque,
  DIAS,
  HORAS_CLASE_POR_DEFECTO,
  HORAS_JORNADA,
  JORNADA_POR_DEFECTO,
  type Jornada,
  NIVELES,
  horaTexto,
  bloquesJornada,
  horas,
  parseHorario,
  planificarEstudio,
} from "@/lib/estudio";
import type { Programa } from "@/lib/programas";

const DESDE = 6;
const HASTA = 23;
const MARCAS = [6, 9, 12, 15, 18, 21];

function h(n: number): string {
  return `${Number.isInteger(n) ? n : n.toFixed(1).replace(".", ",")} h`;
}

function Franja({ b, tipo }: { b: Bloque; tipo: "trabajo" | "clase" | "estudio" }) {
  const inicio = Math.max(DESDE, b.inicio);
  const fin = Math.min(HASTA, b.fin);
  const nombre = tipo === "clase" ? "Clases" : tipo === "estudio" ? "Estudio" : "Trabajo";
  return (
    <div
      className={`franja ${tipo}`}
      style={{
        top: `${((inicio - DESDE) / (HASTA - DESDE)) * 100}%`,
        height: `${((fin - inicio) / (HASTA - DESDE)) * 100}%`,
      }}
      title={`${nombre}: ${horaTexto(b.inicio)} a ${horaTexto(b.fin)}`}
    >
      {tipo !== "trabajo" && <span>{horaTexto(b.inicio)}</span>}
    </div>
  );
}

export default function StudyPlanner({ programa: p }: { programa: Programa }) {
  const [nivelId, setNivelId] = useState("recomendado");
  const [jornada, setJornada] = useState<Jornada>(JORNADA_POR_DEFECTO);
  const [trabaja, setTrabaja] = useState(true);

  const clases = parseHorario(p.horario);
  const nivel = NIVELES.find((n) => n.id === nivelId)!;
  const trabajo = trabaja ? bloquesJornada(jornada) : [];
  const cambiar = (cambio: Partial<Jornada>) => setJornada((j) => ({ ...j, ...cambio }));
  const cambiarEntrada = (inicio: number) =>
    setJornada((j) => ({
      ...j,
      inicio,
      fin: j.fin > inicio ? j.fin : Math.min(inicio + 8, HORAS_JORNADA[HORAS_JORNADA.length - 1]),
    }));

  const sinHorario = clases.length === 0;
  const horasClase = sinHorario ? HORAS_CLASE_POR_DEFECTO : horas(clases);
  const plan = planificarEstudio(clases, trabajo, nivel.horasDia);
  const estudio = horas(plan.bloques);
  const diasEstudio = new Set(plan.bloques.map((b) => b.dia)).size;

  return (
    <section className="bloque estudio">
      <h2>Tu semana con la maestría</h2>
      <p className="tenue">
        Cuánto tiempo reservar para entender bien cada módulo sin dejar tu trabajo ni tus
        actividades.
      </p>

      <div className="controles">
        <div className="segmentos" role="radiogroup" aria-label="Ritmo de estudio">
          {NIVELES.map((n) => (
            <button
              key={n.id}
              type="button"
              role="radio"
              aria-checked={n.id === nivelId}
              className={n.id === nivelId ? "on" : ""}
              onClick={() => setNivelId(n.id)}
            >
              {n.nombre}
            </button>
          ))}
        </div>
      </div>
      <p className="nivel-desc">{nivel.descripcion}</p>

      <fieldset className="jornada">
        <legend>Mi jornada de trabajo</legend>
        <label className="campo-fecha">
          <span>Primer día</span>
          <select
            value={jornada.desde}
            disabled={!trabaja}
            onChange={(e) => cambiar({ desde: Number(e.target.value) })}
          >
            {DIAS.map((dia, d) => (
              <option key={dia} value={d}>
                {dia}
              </option>
            ))}
          </select>
        </label>
        <label className="campo-fecha">
          <span>Último día</span>
          <select
            value={jornada.hasta}
            disabled={!trabaja}
            onChange={(e) => cambiar({ hasta: Number(e.target.value) })}
          >
            {DIAS.map((dia, d) => (
              <option key={dia} value={d}>
                {dia}
              </option>
            ))}
          </select>
        </label>
        <label className="campo-fecha">
          <span>Entrada</span>
          <select
            value={jornada.inicio}
            disabled={!trabaja}
            onChange={(e) => cambiarEntrada(Number(e.target.value))}
          >
            {HORAS_JORNADA.slice(0, -1).map((hora) => (
              <option key={hora} value={hora}>
                {horaTexto(hora)}
              </option>
            ))}
          </select>
        </label>
        <label className="campo-fecha">
          <span>Salida</span>
          <select
            value={jornada.fin}
            disabled={!trabaja}
            onChange={(e) => cambiar({ fin: Number(e.target.value) })}
          >
            {HORAS_JORNADA.filter((hora) => hora > jornada.inicio).map((hora) => (
              <option key={hora} value={hora}>
                {horaTexto(hora)}
              </option>
            ))}
          </select>
        </label>
        <label className="no-trabajo">
          <input type="checkbox" checked={!trabaja} onChange={(e) => setTrabaja(!e.target.checked)} />
          No trabajo o tengo horario flexible
        </label>
      </fieldset>

      <div className="resumen">
        <div className="principal">
          <span>Dedicación total por semana</span>
          <strong>{h(horasClase + estudio)}</strong>
        </div>
        <div>
          <span>Clases{sinHorario ? " (estimado)" : ""}</span>
          <b>{h(horasClase)}</b>
        </div>
        <div>
          <span>Estudio por tu cuenta</span>
          <b>{h(estudio)}</b>
        </div>
        <div>
          <span>Días de estudio</span>
          <b>{diasEstudio}</b>
        </div>
      </div>

      <div className="semana" role="img" aria-label="Distribución sugerida de la semana">
        <div className="semana-horas">
          {MARCAS.map((m) => (
            <span key={m} style={{ top: `${((m - DESDE) / (HASTA - DESDE)) * 100}%` }}>
              {String(m).padStart(2, "0")}h
            </span>
          ))}
        </div>
        {DIAS.map((dia, d) => (
          <div className="semana-dia" key={dia}>
            <header>
              <span className="largo">{dia}</span>
              <span className="corto">{dia.slice(0, 2)}</span>
            </header>
            <div className="pista">
              {trabajo
                .filter((b) => b.dia === d)
                .map((b, i) => (
                  <Franja key={`t${i}`} b={b} tipo="trabajo" />
                ))}
              {clases
                .filter((b) => b.dia === d)
                .map((b, i) => (
                  <Franja key={`c${i}`} b={b} tipo="clase" />
                ))}
              {plan.bloques
                .filter((b) => b.dia === d)
                .map((b, i) => (
                  <Franja key={`e${i}`} b={b} tipo="estudio" />
                ))}
            </div>
          </div>
        ))}
      </div>

      <ul className="leyenda">
        <li className="clase">Clases</li>
        <li className="estudio">Estudio por tu cuenta</li>
        {trabajo.length > 0 && <li className="trabajo">Trabajo</li>}
      </ul>

      {plan.sinUbicar > 0 && (
        <p className="aviso fuerte">
          Con esta jornada no caben las {h(nivel.horasDia)} diarias: quedan {h(plan.sinUbicar)} a
          la semana sin un hueco cómodo. Prueba el ritmo anterior o usa el fin de semana
          para ese tiempo.
        </p>
      )}
      <p className="aviso">
        {sinHorario
          ? "El horario de clases aún no está publicado; se estiman 10 h semanales. "
          : `Clases según el horario publicado: ${p.horario}. `}
        El estudio por tu cuenta va de lunes a viernes; el fin de semana queda libre. Las horas de
        estudio son una guía orientativa; cada módulo puede pedir más o menos tiempo.
      </p>
    </section>
  );
}
