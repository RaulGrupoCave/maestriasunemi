export interface Cuota {
  numero: number;
  fecha: Date;
  monto: number;
  acumulado: number;
}

export interface PlanPago {
  total: number;
  cuotas: Cuota[];
}

function sumarMeses(base: Date, meses: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth() + meses, 1);
  const ultimoDia = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(base.getDate(), ultimoDia));
  return d;
}

/**
 * Plan referencial SIN intereses: el precio de lista se reparte en cuotas
 * mensuales iguales (la última absorbe los centavos del redondeo).
 */
export function planDePago(
  precio: number,
  numCuotas: number,
  primerPago: Date,
): PlanPago {
  const centavos = Math.round(precio * 100);
  numCuotas = Math.max(1, numCuotas);
  const base = Math.floor(centavos / numCuotas);
  const cuotas: Cuota[] = [];
  let acumulado = 0;
  for (let i = 0; i < numCuotas; i++) {
    const monto = i === numCuotas - 1 ? centavos - acumulado : base;
    acumulado += monto;
    cuotas.push({
      numero: i + 1,
      fecha: sumarMeses(primerPago, i),
      monto: monto / 100,
      acumulado: acumulado / 100,
    });
  }
  return { total: precio, cuotas };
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
