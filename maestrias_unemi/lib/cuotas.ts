export interface Cuota {
  numero: number;
  fecha: Date;
  monto: number;
  acumulado: number;
}

export interface PlanPago {
  total: number;
  /** Pago inicial al inscribirse. */
  inicial: number;
  /** Lo que queda por pagar en cuotas: total − inicial. */
  saldo: number;
  cuotas: Cuota[];
}

/** Pago inicial mínimo para inscribirse. Regla del cliente (2026-12-02), no viene del JSON. */
export const PAGO_INICIAL_MINIMO = 50;

/**
 * Pago inicial más alto que se acepta: deja al menos 1 USD por cuota. Es un límite técnico
 * para que el plan tenga sentido, no una regla de UNEMI.
 */
export function pagoInicialMaximo(precio: number, numCuotas: number): number {
  return Math.max(PAGO_INICIAL_MINIMO, Math.floor(precio) - Math.max(1, numCuotas));
}

/** Ajusta un pago inicial cualquiera (o NaN) a [mínimo, máximo], redondeado a centavos. */
export function ajustarPagoInicial(valor: number, precio: number, numCuotas: number): number {
  if (!Number.isFinite(valor)) return PAGO_INICIAL_MINIMO;
  const tope = pagoInicialMaximo(precio, numCuotas);
  return Math.round(Math.min(tope, Math.max(PAGO_INICIAL_MINIMO, valor)) * 100) / 100;
}

export function sumarMeses(base: Date, meses: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth() + meses, 1);
  const ultimoDia = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(base.getDate(), ultimoDia));
  return d;
}

/**
 * Plan referencial SIN intereses: se descuenta el pago inicial y el saldo se reparte en
 * cuotas mensuales iguales (la última absorbe los centavos del redondeo). `acumulado`
 * incluye el pago inicial.
 */
export function planDePago(
  precio: number,
  numCuotas: number,
  primerPago: Date,
  pagoInicial = 0,
): PlanPago {
  const inicialCentavos = Math.round(Math.min(Math.max(0, pagoInicial), precio) * 100);
  const centavos = Math.round(precio * 100) - inicialCentavos;
  numCuotas = Math.max(1, numCuotas);
  const base = Math.floor(centavos / numCuotas);
  const cuotas: Cuota[] = [];
  let repartido = 0;
  for (let i = 0; i < numCuotas; i++) {
    const monto = i === numCuotas - 1 ? centavos - repartido : base;
    repartido += monto;
    cuotas.push({
      numero: i + 1,
      fecha: sumarMeses(primerPago, i),
      monto: monto / 100,
      acumulado: (inicialCentavos + repartido) / 100,
    });
  }
  return { total: precio, inicial: inicialCentavos / 100, saldo: centavos / 100, cuotas };
}

export type Periodo = "dia" | "semana" | "mes";

/** Cuánto representa una cuota mensual repartida por día o por semana (año de 365 días). */
export function equivalente(cuotaMensual: number, periodo: Periodo): number {
  if (periodo === "dia") return (cuotaMensual * 12) / 365;
  if (periodo === "semana") return (cuotaMensual * 12) / 52;
  return cuotaMensual;
}

/** Opciones de número de cuotas para un programa de `meses` de duración (sin pago de contado). */
export function opcionesCuotas(meses: number): number[] {
  const base = [3, 6, 9, 12, 18, 24].filter((n) => n <= meses);
  if (!base.includes(meses)) base.push(meses);
  return base.sort((a, b) => a - b);
}
