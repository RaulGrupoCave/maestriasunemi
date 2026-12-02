"use client";

import { useMemo, useState } from "react";
import { type Periodo, equivalente, opcionesCuotas, planDePago } from "@/lib/cuotas";
import {
  type Programa,
  dinero,
  fechaCorta,
  mesesDuracion,
  parseFecha,
} from "@/lib/programas";
import { useNumeroAnimado } from "./useNumeroAnimado";

/** Primer pago: el inicio del programa (o de clases); si ya pasó, hoy. */
function primerPago(p: Programa): Date {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const inicio = parseFecha(p.fecha_inicio_programa) ?? parseFecha(p.fecha_inicio_clases);
  return inicio && inicio > hoy ? inicio : hoy;
}

const PERIODOS: { id: Periodo; nombre: string; titulo: string }[] = [
  { id: "dia", nombre: "Por día", titulo: "Pagarías por día" },
  { id: "semana", nombre: "Por semana", titulo: "Pagarías por semana" },
];

export default function CuotasSimulator({ programa: p }: { programa: Programa }) {
  const meses = mesesDuracion(p);
  const opciones = useMemo(() => opcionesCuotas(meses), [meses]);
  const [cuotas, setCuotas] = useState(() => opciones[opciones.length - 1]);
  const [inicio] = useState(() => primerPago(p));
  const [periodo, setPeriodo] = useState<Periodo>("dia");

  const plan = useMemo(() => planDePago(p.precio_usd, cuotas, inicio), [p, cuotas, inicio]);

  const ultima = plan.cuotas[plan.cuotas.length - 1];
  const mensual = plan.cuotas[0].monto;
  const actual = PERIODOS.find((x) => x.id === periodo)!;
  const principal = useNumeroAnimado(equivalente(mensual, periodo));

  return (
    <section className="bloque simulador">
      <div className="simulador-cabecera">
        <div>
          <h2>Simula tus cuotas</h2>
          <p className="tenue">Mira cuánto representa la maestría en tu día a día.</p>
        </div>
        <label className="campo-fecha">
          <span>Número de cuotas</span>
          <select value={cuotas} onChange={(e) => setCuotas(Number(e.target.value))}>
            {opciones.map((n) => (
              <option key={n} value={n}>
                {n} cuotas
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="segmentos periodos" role="radiogroup" aria-label="Ver el valor por">
        {PERIODOS.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={periodo === x.id}
            className={periodo === x.id ? "on" : ""}
            onClick={() => setPeriodo(x.id)}
          >
            {x.nombre}
          </button>
        ))}
      </div>

      <div className="resumen">
        <div className="principal">
          <span>{actual.titulo}</span>
          <strong>{dinero(principal)}</strong>
        </div>
        {PERIODOS.filter((x) => x.id !== periodo).map((x) => (
          <div key={x.id}>
            <span>{x.nombre}</span>
            <b>{dinero(equivalente(mensual, x.id))}</b>
          </div>
        ))}
        <div>
          <span>Total</span>
          <b>{dinero(plan.total)}</b>
        </div>
        <div>
          <span>Terminas de pagar</span>
          <b>{fechaCorta(ultima.fecha)}</b>
        </div>
      </div>

      {/* Una barra por cuota, de la primera a la última fecha. */}
      <div className="cuotas-linea">
        <ol className="cuotas-barra" key={cuotas} aria-hidden="true">
          {plan.cuotas.map((c) => (
            <li
              key={c.numero}
              style={{ ["--i" as string]: c.numero - 1 }}
              title={`Cuota ${c.numero}: ${fechaCorta(c.fecha)}`}
            />
          ))}
        </ol>
        <div className="cuotas-extremos">
          <span>Primer pago {fechaCorta(plan.cuotas[0].fecha)}</span>
          <span>{cuotas} cuotas</span>
        </div>
      </div>

      <details className="tabla-pagos">
        <summary>Ver el detalle de fechas y saldos</summary>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Fecha</th>
              <th>Cuota</th>
              <th>Pagado</th>
              <th>Saldo</th>
            </tr>
          </thead>
          <tbody>
            {plan.cuotas.map((c) => (
              <tr key={c.numero}>
                <td>{c.numero}</td>
                <td>
                  {fechaCorta(c.fecha).slice(0, -4)}
                  <span className="anio-largo">{c.fecha.getFullYear()}</span>
                  <span className="anio-corto">{String(c.fecha.getFullYear()).slice(2)}</span>
                </td>
                <td>{dinero(c.monto)}</td>
                <td>{dinero(c.acumulado)}</td>
                <td>{dinero(Math.max(0, plan.total - c.acumulado))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      <p className="aviso">
        Simulación referencial: reparte el valor de la maestría en cuotas mensuales iguales, sin
        intereses ni recargos. El plan definitivo lo confirma Postgrado UNEMI.
      </p>
    </section>
  );
}
