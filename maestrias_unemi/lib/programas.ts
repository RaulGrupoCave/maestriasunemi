import raw from "@/data/maestrias.json";

export interface Programa {
  id: number;
  nombre: string;
  area: string;
  de_que_trata: string;
  modalidad: string;
  requiere_experiencia: string;
  fecha_inicio_programa: string;
  fecha_inicio_clases: string;
  cohorte: string;
  observacion: string;
  homologable: string;
  homologable_desde: string[];
  sirve_para_homologar: string[];
  duracion: string;
  horario: string;
  precio_usd: number;
  precio_contado_usd: number;
  requisitos: string;
  perfil_ingreso: string;
  resolucion_ces: string;
  asistencia_presencial: string;
  modulos_presenciales: string[];
  modalidad_en_ficha: string;
  precio_en_ficha: number;
  ficha_imagen_url: string;
  ficha_enlace: string;
  ficha_descarga: string;
  ficha_texto: string;
  nombre_original: string;
  alertas: string[];
}

/** Garabato a mano que identifica al área (se dibuja en `components/Trazos.tsx`). */
export type Dibujo = "libro" | "grafico" | "corazon" | "atomo" | "balanza";

export interface AreaInfo {
  nombre: string;
  corto: string;
  /** Relleno del área: uno de los dos colores de marca (azul o naranja). */
  color: string;
  dibujo: Dibujo;
  /** Centro del grupo en coordenadas del lienzo. */
  cx: number;
  cy: number;
  /** Giro de la cámara (grados) al entrar a una maestría del área. */
  rot: number;
}

/** Paleta de marca (pedido del cliente, 2026-12-02). El ámbar va solo en detalles (≈10 %). */
export const PAPEL = "#fdfdfd";
export const AZUL = "#002e45";
export const NARANJA = "#eb7b17";
export const AMBAR = "#e08700";

/** Orden y posición de cada área en el lienzo. Los rellenos alternan azul y naranja. */
export const AREAS: AreaInfo[] = [
  { nombre: "Educación", corto: "Educación", color: AZUL, dibujo: "libro", cx: -1550, cy: -520, rot: -7 },
  { nombre: "Negocios", corto: "Negocios", color: NARANJA, dibujo: "grafico", cx: 1550, cy: -520, rot: 6 },
  { nombre: "Salud y Serv. Sociales", corto: "Salud y Servicios Sociales", color: AZUL, dibujo: "corazon", cx: 0, cy: -1100, rot: -3 },
  { nombre: "Ciencias e Ingeniería", corto: "Ciencias e Ingeniería", color: NARANJA, dibujo: "atomo", cx: -1150, cy: 900, rot: 5 },
  { nombre: "Derecho", corto: "Derecho", color: AZUL, dibujo: "balanza", cx: 1150, cy: 900, rot: -5 },
];

/**
 * Variables CSS de un área: `--c` (relleno), `--sobre` (texto encima del relleno), `--realce`
 * (trazo que resalta encima del relleno), `--sombra` (el otro color de marca, para el canto
 * de recorte) y `--pulsado` (relleno al señalar: el naranja pasa a ámbar). Sobre naranja el
 * texto va en azul: el blanco no da contraste suficiente.
 */
export function varsDeArea(a: AreaInfo): Record<string, string> {
  const naranja = a.color === NARANJA;
  return {
    "--c": a.color,
    "--pulsado": naranja ? AMBAR : a.color,
    "--sobre": naranja ? AZUL : PAPEL,
    "--realce": naranja ? PAPEL : NARANJA,
    "--sombra": naranja ? AZUL : NARANJA,
  };
}

export const PROGRAMAS = raw.programas as Programa[];
export const FUENTE: string = raw.fuente;
export const EXTRAIDO: string = raw.extraido;

export function areaDe(p: Programa): AreaInfo {
  return AREAS.find((a) => a.nombre === p.area) ?? AREAS[0];
}

export function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const porNombre = new Map(PROGRAMAS.map((p) => [normalizar(p.nombre), p]));

export function buscarPorNombre(nombre: string): Programa | undefined {
  return porNombre.get(normalizar(nombre));
}

export function porId(id: number): Programa | undefined {
  return PROGRAMAS.find((p) => p.id === id);
}

/** "Maestría en Biotecnología" → "Biotecnología" (para las burbujas del lienzo). */
export function nombreCorto(nombre: string): string {
  return nombre.replace(/^Maestr[ií]a\s+(en\s+)?/i, "");
}

/** Meses de duración; 12 si el dato falta o no trae número. */
export function mesesDuracion(p: Programa): number {
  const m = p.duracion.match(/(\d+)\s*mes/i);
  if (m) return Number(m[1]);
  const a = p.duracion.match(/(\d+)\s*a[ñn]o/i);
  if (a) return Number(a[1]) * 12;
  return 12;
}

// ---------- Posiciones en el lienzo ----------

export const RADIO_NODO = 100;
const PASO = 128;
const ANGULO_AUREO = Math.PI * (3 - Math.sqrt(5));

export interface Nodo {
  programa: Programa;
  area: AreaInfo;
  x: number;
  y: number;
}

export const NODOS: Nodo[] = AREAS.flatMap((area) =>
  PROGRAMAS.filter((p) => p.area === area.nombre).map((programa, i) => {
    const r = PASO * Math.sqrt(i + 0.6);
    const t = i * ANGULO_AUREO;
    return {
      programa,
      area,
      x: Math.round(area.cx + r * Math.cos(t)),
      y: Math.round(area.cy + r * Math.sin(t)),
    };
  }),
);

export function radioGrupo(area: AreaInfo): number {
  const n = PROGRAMAS.filter((p) => p.area === area.nombre).length;
  return PASO * Math.sqrt(n) + RADIO_NODO;
}

// ---------- Formato ----------

export function dinero(n: number): string {
  const entero = Math.abs(n - Math.round(n)) < 0.005;
  return (
    "$" +
    n.toLocaleString("es-EC", {
      minimumFractionDigits: entero ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

export function parseFecha(iso: string): Date | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function fechaLarga(d: Date): string {
  return d.toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" });
}

export function fechaCorta(d: Date): string {
  return d
    .toLocaleDateString("es-EC", { day: "2-digit", month: "short", year: "numeric" })
    .replace(/\./g, "");
}

// ---------- Vigencia ----------

/** Hoy a medianoche, en formato `AAAA-MM-DD` (estable para comparar y para hooks). */
export function hoyIso(d: Date = new Date()): string {
  const dd = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}`;
}

/**
 * Fecha de inicio del programa: `fecha_inicio_programa` o, si viene vacía, `fecha_inicio_clases`.
 * Una fecha imposible (año antes de 2000) cuenta como vacía. `null` = "Por confirmar".
 */
export function fechaInicio(p: Programa): Date | null {
  const valida = (iso: string) => {
    const d = parseFecha(iso);
    return d && d.getFullYear() >= 2000 ? d : null;
  };
  return valida(p.fecha_inicio_programa) ?? valida(p.fecha_inicio_clases);
}

/**
 * ¿El programa ya empezó? Compara `fechaInicio` con `hoy` (`AAAA-MM-DD`). Sin fecha no se
 * oculta. Si inicia hoy, aún se muestra.
 */
export function yaInicio(p: Programa, hoy: string): boolean {
  const inicio = fechaInicio(p);
  return inicio ? hoyIso(inicio) < hoy : false;
}

/** Programas que aún no empiezan. Sin `hoy` (render del servidor) devuelve todos. */
export function vigentes(lista: Programa[], hoy: string | null): Programa[] {
  return hoy ? lista.filter((p) => !yaInicio(p, hoy)) : lista;
}

export interface GrupoMes {
  /** `AAAA-MM`, o `sin-fecha`. */
  clave: string;
  /** "Enero", o "Fecha por confirmar". */
  mes: string;
  /** Año, vacío si no hay fecha. */
  anio: string;
  programas: Programa[];
}

/** Agrupa por mes de inicio, en orden cronológico; las que no tienen fecha van al final. */
export function agruparPorMes(lista: Programa[]): GrupoMes[] {
  const grupos = new Map<string, GrupoMes>();
  const ordenada = [...lista].sort((a, b) => {
    const fa = fechaInicio(a)?.getTime() ?? Infinity;
    const fb = fechaInicio(b)?.getTime() ?? Infinity;
    return fa - fb || a.nombre.localeCompare(b.nombre, "es");
  });
  for (const p of ordenada) {
    const d = fechaInicio(p);
    const clave = d ? hoyIso(d).slice(0, 7) : "sin-fecha";
    let grupo = grupos.get(clave);
    if (!grupo) {
      const mes = d ? d.toLocaleDateString("es-EC", { month: "long" }) : "Fecha por confirmar";
      grupo = {
        clave,
        mes: mes.charAt(0).toUpperCase() + mes.slice(1),
        anio: d ? String(d.getFullYear()) : "",
        programas: [],
      };
      grupos.set(clave, grupo);
    }
    grupo.programas.push(p);
  }
  return [...grupos.values()];
}
