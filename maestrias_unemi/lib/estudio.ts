/** Bloque dentro de la semana. `dia`: 0 = lunes … 6 = domingo. Horas en decimal (18.5 = 18h30). */
export interface Bloque {
  dia: number;
  inicio: number;
  fin: number;
}

export const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const INDICE_DIA: Record<string, number> = {
  lunes: 0,
  martes: 1,
  miercoles: 2,
  jueves: 3,
  viernes: 4,
  sabado: 5,
  sabados: 5,
  domingo: 6,
  domingos: 6,
};

const DIA = "lunes|martes|miercoles|jueves|viernes|sabados?|domingos?";
const TOKEN = new RegExp(
  `(${DIA})(?:\\s+a\\s+(${DIA}))?|(\\d{1,2})[h:](\\d{2})\\s*(?:a|-)\\s*(\\d{1,2})[h:](\\d{2})`,
  "g",
);

/**
 * Convierte el texto libre de `horario` ("Viernes: 18h00 a 22h00 Sábados y
 * domingos: 08h00 a 12h00") en bloques semanales. Devuelve [] si no se entiende.
 */
export function parseHorario(texto: string): Bloque[] {
  const limpio = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  const bloques: Bloque[] = [];
  let dias: number[] = [];
  let diasUsados = false;
  for (const m of limpio.matchAll(TOKEN)) {
    if (m[1]) {
      if (diasUsados) {
        dias = [];
        diasUsados = false;
      }
      const desde = INDICE_DIA[m[1]];
      if (m[2]) {
        const hasta = INDICE_DIA[m[2]];
        for (let d = desde; d <= hasta; d++) dias.push(d);
      } else {
        dias.push(desde);
      }
    } else if (dias.length) {
      const inicio = Number(m[3]) + Number(m[4]) / 60;
      const fin = Number(m[5]) + Number(m[6]) / 60;
      if (fin > inicio) for (const dia of dias) bloques.push({ dia, inicio, fin });
      diasUsados = true;
    }
  }
  return bloques;
}

export function horas(bloques: Bloque[]): number {
  return bloques.reduce((s, b) => s + (b.fin - b.inicio), 0);
}

// ---------- Recomendación de estudio autónomo ----------
// SUPUESTO editable: horas diarias de estudio por tu cuenta, además de las
// clases. No viene del archivo de datos; es una guía para repartir la semana
// (ver MEMORY.md).

export interface Nivel {
  id: string;
  nombre: string;
  /** Horas de estudio por tu cuenta en cada día de estudio. */
  horasDia: number;
  descripcion: string;
}

export const NIVELES: Nivel[] = [
  {
    id: "esencial",
    nombre: "Esencial",
    horasDia: 1,
    descripcion:
      "Alrededor de 1 h al día por tu cuenta, además de las clases: repasar lo visto y entregar las tareas a tiempo.",
  },
  {
    id: "recomendado",
    nombre: "Recomendado",
    horasDia: 2,
    descripcion:
      "Unas 2 h al día por tu cuenta, además de las clases: lecturas, tareas y repaso para comprender bien cada módulo.",
  },
  {
    id: "profundo",
    nombre: "A fondo",
    horasDia: 4,
    descripcion:
      "Unas 4 h al día por tu cuenta, además de las clases: todo lo anterior más tiempo para investigar y avanzar la titulación.",
  },
];

/** Horas de clase asumidas cuando el horario aún no está publicado. */
export const HORAS_CLASE_POR_DEFECTO = 10;

export interface Jornada {
  /** Primer y último día de trabajo (0 = lunes). Si `hasta` < `desde`, cruza el domingo. */
  desde: number;
  hasta: number;
  /** Hora de entrada y de salida, en decimal. */
  inicio: number;
  fin: number;
}

export const JORNADA_POR_DEFECTO: Jornada = { desde: 0, hasta: 4, inicio: 8, fin: 17 };

/** Horas que se pueden elegir como entrada o salida: 05h00 a 23h00, cada 30 min. */
export const HORAS_JORNADA = Array.from({ length: 37 }, (_, i) => 5 + i / 2);

/** Bloques de trabajo de la semana a partir de la jornada elegida. */
export function bloquesJornada(j: Jornada): Bloque[] {
  if (j.fin <= j.inicio) return [];
  const bloques: Bloque[] = [];
  for (let dia = j.desde; ; dia = (dia + 1) % 7) {
    bloques.push({ dia, inicio: j.inicio, fin: j.fin });
    if (dia === j.hasta || bloques.length === 7) break;
  }
  return bloques.sort((x, y) => x.dia - y.dia);
}

type Intervalo = [number, number];

function restar(libres: Intervalo[], ocupado: Intervalo): Intervalo[] {
  const [a, b] = ocupado;
  return libres.flatMap(([x, y]): Intervalo[] => {
    if (b <= x || a >= y) return [[x, y]];
    const r: Intervalo[] = [];
    if (a > x) r.push([x, a]);
    if (b < y) r.push([b, y]);
    return r;
  });
}

export interface PlanEstudio {
  bloques: Bloque[];
  /** Horas que no cupieron en días sin clases con las reglas de descanso. */
  sinUbicar: number;
}

/** Días con estudio por tu cuenta: de lunes a viernes; el fin de semana queda libre. */
export const DIAS_ESTUDIO = [0, 1, 2, 3, 4];

/**
 * Coloca `horasDia` de estudio de lunes a viernes. Nunca dentro del trabajo ni
 * de clases: 1 h 30 de margen con el trabajo y 30 min con las clases, y
 * sesiones de hasta 2 h cuando hay más de un hueco. En los días con clases se
 * estudia lo que quepa: la clase ya es la dedicación de ese día, así que lo
 * que falte no se avisa.
 */
export function planificarEstudio(
  clases: Bloque[],
  trabajo: Bloque[],
  horasDia: number,
): PlanEstudio {
  const MARGEN = 0.5;
  const MARGEN_TRABAJO = 1.5;
  const SESION = 2;

  const bloques: Bloque[] = [];
  let sinUbicar = 0;

  for (const dia of DIAS_ESTUDIO) {
    const trabajoDia = trabajo.filter((b) => b.dia === dia);
    let ventanas: Intervalo[];
    if (trabajoDia.length) {
      // Antes de entrar (desde las 07h00) o después de salir (hasta las 22h30).
      ventanas = [[7, 22.5]];
      for (const t of trabajoDia) {
        ventanas = restar(ventanas, [t.inicio - MARGEN_TRABAJO, t.fin + MARGEN_TRABAJO]);
      }
    } else {
      ventanas = [
        [9, 12],
        [15, 18],
        [19, 21.5],
      ];
    }
    for (const c of clases.filter((b) => b.dia === dia)) {
      ventanas = restar(ventanas, [c.inicio - MARGEN, c.fin + MARGEN]);
    }
    // Huecos de al menos 1 h, del más amplio al más pequeño.
    const huecos = ventanas
      .map(([x, y]) => ({ inicio: x, libre: Math.floor(y - x), usado: 0 }))
      .filter((v) => v.libre >= 1)
      .sort((a, b) => b.libre - a.libre || a.inicio - b.inicio);

    let pendiente = horasDia;
    // Primero sesiones de hasta 2 h repartidas en los huecos; luego se alargan.
    for (const tope of [SESION, Infinity]) {
      for (const v of huecos) {
        const extra = Math.min(pendiente, Math.min(v.libre, tope) - v.usado);
        if (extra > 0) {
          v.usado += extra;
          pendiente -= extra;
        }
      }
    }
    for (const v of huecos) {
      if (v.usado) bloques.push({ dia, inicio: v.inicio, fin: v.inicio + v.usado });
    }
    if (clases.every((c) => c.dia !== dia)) sinUbicar += pendiente;
  }

  bloques.sort((a, b) => a.dia - b.dia || a.inicio - b.inicio);
  return { bloques, sinUbicar };
}

export function horaTexto(h: number): string {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}h${String(mm).padStart(2, "0")}`;
}
