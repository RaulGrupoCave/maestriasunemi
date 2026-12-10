"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { interpolateZoom } from "d3-interpolate";
import {
  AREAS,
  NODOS,
  RADIO_NODO,
  areaDe,
  nombreCorto,
  porId,
  radioGrupo,
  varsDeArea,
} from "@/lib/programas";
import AreaPanel from "./AreaPanel";
import Hero from "./Hero";
import Logo from "./Logo";
import ProgramDetail from "./ProgramDetail";
import BotonInscripcion from "./BotonInscripcion";

interface Camara {
  x: number;
  y: number;
  /** Ancho del lienzo visible: a menor valor, más zoom. */
  w: number;
  rot: number;
}

/** Los tres niveles del recorrido: portada → área → maestría. */
type Vista =
  | { tipo: "inicio" }
  | { tipo: "area"; area: number }
  | { tipo: "programa"; id: number };

const INICIO: Vista = { tipo: "inicio" };
const CENTRO = { x: 0, y: -290 };

const clave = (v: Vista) =>
  v.tipo === "inicio" ? "" : v.tipo === "area" ? `a=${v.area}` : `m=${v.id}`;

function vistaDesdeHash(): Vista {
  const m = window.location.hash.match(/^#([am])=(\d+)$/);
  if (!m) return INICIO;
  const n = Number(m[2]);
  if (m[1] === "a") return AREAS[n] ? { tipo: "area", area: n } : INICIO;
  return porId(n) ? { tipo: "programa", id: n } : INICIO;
}

function camaraGeneral(): Camara {
  const aspecto = window.innerWidth / window.innerHeight;
  return { ...CENTRO, w: Math.min(5600, Math.max(2700, 3500 * aspecto)), rot: 0 };
}

function camaraDeArea(indice: number): Camara {
  const area = AREAS[indice];
  const aspecto = window.innerWidth / window.innerHeight;
  const diametro = 2 * radioGrupo(area) + 260;
  return {
    x: area.cx,
    y: area.cy - 60,
    w: diametro * 1.15 * Math.max(1, aspecto),
    rot: area.rot / 2,
  };
}

function camaraDeNodo(id: number): Camara {
  const nodo = NODOS.find((n) => n.programa.id === id)!;
  const diagonal = Math.hypot(window.innerWidth, window.innerHeight);
  // El interior del círculo debe cubrir toda la pantalla al terminar el zoom.
  const escala = (1.25 * diagonal) / (2 * RADIO_NODO);
  return { x: nodo.x, y: nodo.y, w: window.innerWidth / escala, rot: nodo.area.rot };
}

const camaraDeMapa = (v: Vista) => (v.tipo === "area" ? camaraDeArea(v.area) : camaraGeneral());

const suavizar = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function Experience() {
  const [vista, setVista] = useState<Vista>(INICIO);
  const [llegada, setLlegada] = useState(false);

  const escena = useRef<HTMLElement>(null);
  const mundo = useRef<HTMLDivElement>(null);
  const camara = useRef<Camara>({ ...CENTRO, w: 4000, rot: 0 });
  const raf = useRef(0);
  const vistaRef = useRef<Vista>(INICIO);
  /** Inclinación de la cámara hacia el área que se señala en la portada (objetivo y valor
   *  suavizado). Se suma a la deriva; no pasa por el estado de React. */
  const asomoObjetivo = useRef({ x: 0, y: 0, k: 0 });
  const asomo = useRef({ x: 0, y: 0, k: 0 });

  const pintar = useCallback(() => {
    const el = mundo.current;
    if (!el) return;
    const c = camara.current;
    const s = window.innerWidth / c.w;
    el.style.transform =
      `translate(${window.innerWidth / 2}px, ${window.innerHeight / 2}px) ` +
      `scale(${s}) rotate(${-c.rot}deg) translate(${-c.x}px, ${-c.y}px)`;
  }, []);

  /** Deriva lenta de la cámara mientras se ve el mapa (completo o de un área). */
  const flotar = useCallback(
    (base: Camara) => {
      cancelAnimationFrame(raf.current);
      camara.current = base;
      pintar();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const amplitud = base.w / 5000;
      const t0 = performance.now();
      const paso = (ahora: number) => {
        const t = (ahora - t0) / 1000;
        const entrada = Math.min(1, t / 3);
        const a = asomo.current;
        const o = asomoObjetivo.current;
        a.x += (o.x - a.x) * 0.05;
        a.y += (o.y - a.y) * 0.05;
        a.k += (o.k - a.k) * 0.05;
        camara.current = {
          x: base.x + a.x + entrada * amplitud * 70 * Math.sin(t / 9),
          y: base.y + a.y + entrada * amplitud * 45 * Math.sin(t / 7),
          w: base.w * (1 - a.k) * (1 + entrada * 0.025 * Math.sin(t / 11)),
          rot: base.rot + entrada * 1.2 * Math.sin(t / 13),
        };
        pintar();
        raf.current = requestAnimationFrame(paso);
      };
      raf.current = requestAnimationFrame(paso);
    },
    [pintar],
  );

  /** Vuelo tipo Prezi: aleja, desplaza y acerca en una sola curva (van Wijk). */
  const volar = useCallback(
    (destino: Camara, alLlegar: () => void, alAcercarse?: () => void) => {
      cancelAnimationFrame(raf.current);
      const origen = { ...camara.current };
      const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const curva = interpolateZoom(
        [origen.x, origen.y, origen.w],
        [destino.x, destino.y, destino.w],
      );
      const duracion = reducido ? 0 : Math.min(2600, Math.max(1300, curva.duration * 1.15));
      const t0 = performance.now();
      let avisado = false;
      const paso = (ahora: number) => {
        const k = duracion ? Math.min(1, (ahora - t0) / duracion) : 1;
        const e = suavizar(k);
        const [x, y, w] = curva(e);
        camara.current = { x, y, w, rot: origen.rot + (destino.rot - origen.rot) * e };
        pintar();
        if (!avisado && k >= 0.7) {
          avisado = true;
          alAcercarse?.();
        }
        if (k < 1) raf.current = requestAnimationFrame(paso);
        else alLlegar();
      };
      raf.current = requestAnimationFrame(paso);
    },
    [pintar],
  );

  const irA = useCallback(
    (v: Vista) => {
      if (clave(v) === clave(vistaRef.current)) return;
      vistaRef.current = v;
      // Al salir de la portada se suelta el área señalada.
      asomoObjetivo.current = { x: 0, y: 0, k: 0 };
      asomo.current = { x: 0, y: 0, k: 0 };
      escena.current?.removeAttribute("data-asoma");
      setLlegada(false);
      setVista(v);
      if (v.tipo === "programa") {
        volar(
          camaraDeNodo(v.id),
          () => {},
          () => setLlegada(true),
        );
      } else {
        const base = camaraDeMapa(v);
        volar(base, () => flotar(base));
      }
    },
    [volar, flotar],
  );

  const elegir = useCallback(
    (v: Vista) => {
      const k = clave(v);
      window.history.pushState(null, "", k ? `#${k}` : window.location.pathname);
      irA(v);
    },
    [irA],
  );

  /**
   * Portada: al señalar un área (cursor o foco) sus burbujas se encienden, las demás se
   * apagan y la cámara se inclina hacia ella. Escribe en el DOM, sin re-render.
   */
  const asomar = useCallback((indice: number | null) => {
    if (vistaRef.current.tipo !== "inicio") return;
    const el = escena.current;
    if (indice === null) {
      asomoObjetivo.current = { x: 0, y: 0, k: 0 };
      el?.removeAttribute("data-asoma");
      return;
    }
    el?.setAttribute("data-asoma", String(indice));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = AREAS[indice];
    asomoObjetivo.current = {
      x: (a.cx - CENTRO.x) * 0.36,
      y: (a.cy - CENTRO.y) * 0.36,
      k: 0.1,
    };
  }, []);

  /** Sube un nivel: maestría → su área → portada. */
  const subir = useCallback(() => {
    const v = vistaRef.current;
    if (v.tipo === "programa") {
      const area = AREAS.findIndex((a) => a.nombre === porId(v.id)?.area);
      elegir(area >= 0 ? { tipo: "area", area } : INICIO);
    } else if (v.tipo === "area") {
      elegir(INICIO);
    }
  }, [elegir]);

  useEffect(() => {
    escena.current?.setAttribute("data-lista", "");
    flotar(camaraGeneral());
    // Enlace directo (#a=1 o #m=12): entra con el mismo vuelo.
    const entrada = window.setTimeout(() => irA(vistaDesdeHash()), 350);

    const alNavegar = () => irA(vistaDesdeHash());
    const alRedimensionar = () => {
      const v = vistaRef.current;
      if (v.tipo === "programa") {
        cancelAnimationFrame(raf.current);
        camara.current = camaraDeNodo(v.id);
        pintar();
        setLlegada(true);
      } else {
        flotar(camaraDeMapa(v));
      }
    };
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") subir();
    };
    window.addEventListener("popstate", alNavegar);
    window.addEventListener("resize", alRedimensionar);
    window.addEventListener("keydown", alTeclear);
    return () => {
      window.clearTimeout(entrada);
      cancelAnimationFrame(raf.current);
      window.removeEventListener("popstate", alNavegar);
      window.removeEventListener("resize", alRedimensionar);
      window.removeEventListener("keydown", alTeclear);
    };
  }, [pintar, flotar, irA, subir]);

  const programa = vista.tipo === "programa" ? porId(vista.id) : undefined;
  const enMapa = vista.tipo !== "programa";
  const irAPrograma = (id: number) => elegir({ tipo: "programa", id });

  return (
    <main ref={escena} className={`escena ${enMapa ? "en-mapa" : "en-programa"}`}>
      <div className="lienzo" aria-hidden="true">
        <div className="mundo" ref={mundo}>
          {AREAS.map((a, i) => (
            <div
              key={a.nombre}
              data-area={i}
              className="grupo-titulo"
              style={{ left: a.cx, top: a.cy - radioGrupo(a) - 70, color: a.color }}
            >
              {a.corto}
            </div>
          ))}
          {NODOS.map((n) => (
            <div
              key={n.programa.id}
              data-area={AREAS.indexOf(n.area)}
              className={`nodo ${programa?.id === n.programa.id ? "activo" : ""}`}
              style={{ left: n.x, top: n.y, ...varsDeArea(n.area) } as CSSProperties}
            >
              <span>{nombreCorto(n.programa.nombre)}</span>
            </div>
          ))}
        </div>
      </div>

      <Hero
        visible={vista.tipo === "inicio"}
        onArea={(area) => elegir({ tipo: "area", area })}
        onAsomar={asomar}
      />

      {AREAS.map((a, i) => (
        <AreaPanel
          key={a.nombre}
          area={a}
          visible={vista.tipo === "area" && vista.area === i}
          onVolver={() => elegir(INICIO)}
          onInicio={() => elegir(INICIO)}
          onElegir={irAPrograma}
        />
      ))}

      {programa && (
        <ProgramDetail
          key={programa.id}
          programa={programa}
          visible={llegada}
          onVolver={subir}
          onInicio={() => elegir(INICIO)}
          onElegir={irAPrograma}
        />
      )}

      {/* Logo de la portada. En el área y en la ficha el logo va dentro de cada vista,
          alineado con su texto. */}
      <header className={`marca ${vista.tipo === "inicio" ? "visible" : ""}`} inert={vista.tipo !== "inicio"}>
        <Logo onInicio={() => elegir(INICIO)} />
      </header>

      {programa && (
        <BotonInscripcion
          key={`w${programa.id}`}
          programa={programa}
          visible={llegada}
          area={areaDe(programa)}
        />
      )}
    </main>
  );
}
