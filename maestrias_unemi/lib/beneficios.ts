import { type PlanPago, planDePago } from "./cuotas";
import { fechaLarga, parseFecha } from "./programas";

/**
 * Beneficios comerciales de Postgrado UNEMI. Fuente: documento "Beneficios vigentes 2026"
 * que entregó el cliente (2026-12-08); no vienen del JSON. Lo que el documento no dice
 * (si la matrícula gratuita se suma a un descuento, cuánto vale la matrícula) no se inventa:
 * se rotula "por confirmar".
 */

/**
 * Último día en que aplican los beneficios, en formato `AAAA-MM-DD` (el documento solo dice
 * "vigentes 2026"). ES LO ÚNICO QUE HAY QUE CAMBIAR SI SE EXTIENDEN: desde el día siguiente
 * dejan de mostrarse solos (selector de forma de pago, descuentos, matrícula de graduados y
 * la tarjeta de convalidación internacional) y, al poner una fecha futura, vuelven a salir.
 * Los textos de vigencia se escriben a partir de esta fecha.
 */
export const VIGENCIA_HASTA = "2026-12-31";

const vence = parseFecha(VIGENCIA_HASTA);
/** "31 de diciembre de 2026", para los textos. */
export const VIGENCIA_FECHA = vence ? fechaLarga(vence) : VIGENCIA_HASTA;
export const VIGENCIA_TEXTO = `Beneficio comercial vigente hasta el ${VIGENCIA_FECHA}.`;

/** ¿Siguen vigentes los beneficios? `hoy` en formato `AAAA-MM-DD`. */
export function beneficiosVigentes(hoy: string): boolean {
  return hoy <= VIGENCIA_HASTA;
}

export type FormaPagoId = "flexible" | "bono" | "contado";

/**
 * Cada beneficio económico es, a la vez, una forma de pagar: por eso solo se elige uno.
 * Las reglas de entrada y plazo salen de aquí, no de la interfaz.
 */
export interface FormaPago {
  id: FormaPagoId;
  nombre: string;
  /** Lo que se gana, en pocas palabras. */
  gancho: string;
  requisitos: string;
  combinacion: string;
  /** Plazo máximo en cuotas mensuales. 0 = un solo pago, sin cuotas. */
  maxCuotas: number;
  /** Descuento en USD sobre el precio regular. */
  descuento: (precio: number) => number;
}

export const DESCUENTO_CONTADO_PCT = 25;
export const BONO_FINANCIAMIENTO_USD = 200;
export const BONO_MAX_CUOTAS = 10;
export const PLAZO_MAXIMO_CUOTAS = 24;

export const FORMAS_PAGO: FormaPago[] = [
  {
    id: "flexible",
    nombre: `Hasta ${PLAZO_MAXIMO_CUOTAS} cuotas`,
    gancho: "Flexibilidad de pago",
    requisitos: `Financiar la maestría en un plan de hasta ${PLAZO_MAXIMO_CUOTAS} meses, con cuotas adaptadas a tu capacidad de pago.`,
    combinacion: `No se suma al pago de contado. El bono de financiamiento solo aplica si eliges ${BONO_MAX_CUOTAS} cuotas o menos.`,
    maxCuotas: PLAZO_MAXIMO_CUOTAS,
    descuento: () => 0,
  },
  {
    id: "bono",
    nombre: `${dolares(BONO_FINANCIAMIENTO_USD)} menos`,
    gancho: "Bono de financiamiento",
    requisitos: `Financiar la maestría en ${BONO_MAX_CUOTAS} cuotas o menos.`,
    combinacion: `No se suma al descuento por pago de contado ni a planes de más de ${BONO_MAX_CUOTAS} cuotas.`,
    maxCuotas: BONO_MAX_CUOTAS,
    descuento: () => BONO_FINANCIAMIENTO_USD,
  },
  {
    id: "contado",
    nombre: `${DESCUENTO_CONTADO_PCT} % menos`,
    gancho: "Pago de contado",
    requisitos: "Pagar el valor completo de la maestría en un solo pago, sin cuotas.",
    combinacion: "No se suma al bono de financiamiento ni a los planes en cuotas.",
    maxCuotas: 0,
    descuento: (precio) => (precio * DESCUENTO_CONTADO_PCT) / 100,
  },
];

/** Beneficio académico: no cambia la forma de pago y su valor no está en los datos. */
export const MATRICULA_GRADUADOS = {
  nombre: "Matrícula gratuita para graduados UNEMI",
  requisitos: "Ser graduado de la Universidad Estatal de Milagro.",
  combinacion:
    "el documento de beneficios no indica si se suma a los descuentos; confírmalo con Postgrado UNEMI.",
  nota: "Exoneración del valor de matrícula en la oferta académica aplicable. Ese valor no está en nuestros datos, por eso no se resta del total de esta simulación.",
};

/** Beneficio internacional: no cambia el precio; va en un bloque propio después del simulador. */
export const CONVALIDACION_INTERNACIONAL = {
  titulo: "Con posibilidad de convalidación en los Estados Unidos",
  texto:
    "Nuestras maestrías cuentan con esa posibilidad, que te da mayor proyección académica y profesional.",
  nota: `Beneficio internacional vigente hasta el ${VIGENCIA_FECHA}. Pregunta por el proceso a Postgrado UNEMI.`,
};

function dolares(n: number): string {
  return `$${n}`;
}

/** Formas de pago que se pueden elegir hoy. Sin beneficios vigentes queda solo el plan en cuotas. */
export function formasDisponibles(hoy: string): FormaPago[] {
  return beneficiosVigentes(hoy) ? FORMAS_PAGO : FORMAS_PAGO.filter((f) => f.id === "flexible");
}

/**
 * Números de cuotas que admite una forma de pago para un programa de `meses` de duración.
 * Vacío si se paga de contado. Siempre incluye el plazo máximo de la forma de pago.
 */
export function cuotasPermitidas(forma: FormaPago, meses: number): number[] {
  if (forma.maxCuotas <= 0) return [];
  const candidatas = [3, 6, 9, 12, 18, 24, meses, forma.maxCuotas];
  return [...new Set(candidatas)]
    .filter((n) => n >= 1 && n <= forma.maxCuotas)
    .sort((a, b) => a - b);
}

/**
 * Número de cuotas con el que se calcula: el elegido si la forma de pago lo admite; si no,
 * la duración del programa o, si tampoco cabe, el plazo más largo permitido. 0 = contado.
 */
export function cuotasAplicables(forma: FormaPago, meses: number, elegidas: number): number {
  const opciones = cuotasPermitidas(forma, meses);
  if (!opciones.length) return 0;
  if (opciones.includes(elegidas)) return elegidas;
  return opciones.includes(meses) ? meses : opciones[opciones.length - 1];
}

export interface Simulacion {
  precioRegular: number;
  descuento: number;
  /** Precio regular − descuento. */
  total: number;
  /** `plan.inicial` es la entrada; de contado es el total y no hay cuotas. */
  plan: PlanPago;
}

/** Descuento de la forma de pago, en centavos exactos y nunca mayor que el precio. */
export function descuentoDe(forma: FormaPago, precio: number): number {
  return Math.round(Math.min(precio, Math.max(0, forma.descuento(precio))) * 100) / 100;
}

/**
 * Simulación completa: aplica el descuento y arma el plan con las reglas de la forma de
 * pago. `numCuotas` debe venir de `cuotasAplicables`; de contado se ignora, igual que la
 * entrada (se paga todo de una vez).
 */
export function simular(
  precio: number,
  forma: FormaPago,
  numCuotas: number,
  primerPago: Date,
  entrada: number,
): Simulacion {
  const descuento = descuentoDe(forma, precio);
  const total = Math.round((precio - descuento) * 100) / 100;
  const plan: PlanPago =
    forma.maxCuotas <= 0
      ? { total, inicial: total, saldo: 0, cuotas: [] }
      : planDePago(total, Math.min(numCuotas, forma.maxCuotas), primerPago, entrada);
  return { precioRegular: precio, descuento, total, plan };
}
