"use client";

import { type CSSProperties, useEffect, useId, useMemo, useRef, useState } from "react";
import { AREAS, PROGRAMAS, dinero, normalizar, varsDeArea } from "@/lib/programas";
import type { AreaInfo, Programa } from "@/lib/programas";

interface Props {
  onElegir: (id: number) => void;
  /** Versión reducida para la barra superior de la ficha. */
  compacto?: boolean;
  excluirId?: number;
}

/** Una fila de la lista: primero se elige el área y después la maestría. */
type Fila =
  | { tipo: "area"; a: AreaInfo; total: number }
  | { tipo: "programa"; a: AreaInfo; p: Programa };

export default function Selector({ onElegir, compacto, excluirId }: Props) {
  const [texto, setTexto] = useState("");
  const [area, setArea] = useState<string | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [cursor, setCursor] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const idLista = useId();

  const areaElegida = AREAS.find((a) => a.nombre === area) ?? null;

  const filas = useMemo<Fila[]>(() => {
    const q = normalizar(texto);
    const disponibles = PROGRAMAS.filter((p) => p.id !== excluirId);

    // Paso 1: sin área ni texto, la lista son las áreas.
    if (!area && !q) {
      return AREAS.map((a) => ({
        tipo: "area" as const,
        a,
        total: disponibles.filter((p) => p.area === a.nombre).length,
      }));
    }

    // Paso 2: las maestrías del área. Si se escribe sin haber elegido área,
    // se busca en todas, ordenadas por área.
    return AREAS.filter((a) => !area || a.nombre === area).flatMap((a) =>
      disponibles
        .filter(
          (p) =>
            p.area === a.nombre &&
            (!q || normalizar(`${p.nombre} ${p.area} ${p.modalidad}`).includes(q)),
        )
        .map((p) => ({ tipo: "programa" as const, a, p })),
    );
  }, [texto, area, excluirId]);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("pointerdown", fuera);
    return () => document.removeEventListener("pointerdown", fuera);
  }, [abierto]);

  useEffect(() => {
    lista.current?.querySelector(`[data-i="${cursor}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const irAArea = (nombre: string | null) => {
    setArea(nombre);
    setTexto("");
    setCursor(0);
    if (lista.current) lista.current.scrollTop = 0;
    campo.current?.focus();
  };

  const elegir = (fila: Fila) => {
    if (fila.tipo === "area") {
      irAArea(fila.a.nombre);
      return;
    }
    setAbierto(false);
    setTexto("");
    setArea(null);
    setCursor(0);
    campo.current?.blur();
    onElegir(fila.p.id);
  };

  const alTeclear = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setAbierto(true);
      const d = e.key === "ArrowDown" ? 1 : -1;
      setCursor((c) => (filas.length ? (c + d + filas.length) % filas.length : 0));
    } else if (e.key === "Enter" && abierto && filas[cursor]) {
      e.preventDefault();
      elegir(filas[cursor]);
    } else if (e.key === "Backspace" && abierto && area && !texto) {
      e.preventDefault();
      irAArea(null);
    } else if (e.key === "Escape" && abierto) {
      e.stopPropagation();
      setAbierto(false);
    }
  };

  const marcador = areaElegida
    ? `Buscar en ${areaElegida.corto}…`
    : compacto
      ? "Cambiar de maestría…"
      : "Elige tu maestría…";

  return (
    <div className={`selector ${compacto ? "compacto" : ""} ${abierto ? "abierto" : ""}`} ref={caja}>
      <div className="selector-campo">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={campo}
          type="text"
          role="combobox"
          aria-expanded={abierto}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-label="Elige tu maestría"
          placeholder={marcador}
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setCursor(0);
            setAbierto(true);
          }}
          onFocus={() => setAbierto(true)}
          onClick={() => setAbierto(true)}
          onKeyDown={alTeclear}
        />
      </div>

      {abierto && (
        <div className="selector-panel">
          {areaElegida ? (
            <button
              type="button"
              className="selector-titulo volver-areas"
              style={varsDeArea(areaElegida) as CSSProperties}
              onClick={() => irAArea(null)}
            >
              <span aria-hidden="true">←</span>
              <i />
              <strong>{areaElegida.corto}</strong>
              <small>Todas las áreas</small>
            </button>
          ) : (
            <p className="selector-titulo">
              {texto.trim() ? "Resultados en todas las áreas" : "Elige un área"}
            </p>
          )}
          <ul id={idLista} role="listbox" ref={lista}>
            {filas.map((fila, i) => (
              <li
                key={fila.tipo === "area" ? fila.a.nombre : fila.p.id}
                role="option"
                aria-selected={i === cursor}
                data-i={i}
                className={`${fila.tipo} ${i === cursor ? "cursor" : ""}`}
                style={varsDeArea(fila.a) as CSSProperties}
                onPointerMove={() => setCursor(i)}
                onClick={() => elegir(fila)}
              >
                <i />
                {fila.tipo === "area" ? (
                  <>
                    <span className="op-nombre">{fila.a.corto}</span>
                    <span className="op-meta">
                      {fila.total} {fila.total === 1 ? "maestría" : "maestrías"}
                    </span>
                    <span className="op-flecha" aria-hidden="true">
                      →
                    </span>
                  </>
                ) : (
                  <>
                    <span className="op-nombre">{fila.p.nombre}</span>
                    <span className="op-meta">
                      {!area && `${fila.a.corto} · `}
                      {fila.p.modalidad} · {dinero(fila.p.precio_usd)}
                    </span>
                    <span className="op-mas">
                      Ver más información <span aria-hidden="true">→</span>
                    </span>
                  </>
                )}
              </li>
            ))}
            {!filas.length && <li className="vacio">No hay maestrías con ese criterio.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
