"use client";

import { useMemo, useState } from "react";
import {
  PAGO_INICIAL_MINIMO,
  type Periodo,
  ajustarPagoInicial,
  equivalente,
  opcionesCuotas,
  pagoInicialMaximo,
  planDePago,
  sumarMeses,
} from "@/lib/cuotas";
import {
  type Programa,
  dinero,
  fechaCorta,
  mesesDuracion,
  parseFecha,
} from "@/lib/programas";
import { Circulo } from "./Trazos";
import { useNumeroAnimado } from "./useNumeroAnimado";

function hoySinHora(): Date {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return hoy;
}

/**
 * Primera cuota: el inicio del programa (o de clases). Si ya pasó, un mes después de hoy,
 * porque hoy se hace el pago inicial.
 */
function primeraCuota(p: Programa, hoy: Date): Date {
  const inicio = parseFecha(p.fecha_inicio_programa) ?? parseFecha(p.fecha_inicio_clases);
  return inicio && inicio > hoy ? inicio : sumarMeses(hoy, 1);
}

const PERIODOS: { id: Periodo; nombre: string; titulo: string }[] = [
  { id: "dia", nombre: "Por día", titulo: "Pagarías por día" },
  { id: "semana", nombre: "Por semana", titulo: "Pagarías por semana" },
];

export default function CuotasSimulator({ programa: p }: { programa: Programa }) {
  const meses = mesesDuracion(p);
  const opciones = useMemo(() => opcionesCuotas(meses), [meses]);
  const [cuotas, setCuotas] = useState(() => opciones[opciones.length - 1]);
  const [hoy] = useState(hoySinHora);
  const [inicio] = useState(() => primeraCuota(p, hoy));
  const [periodo, setPeriodo] = useState<Periodo>("dia");
  // Se guarda el texto tal cual se escribe; el plan usa el valor ajustado a los límites.
  const [textoInicial, setTextoInicial] = useState(String(PAGO_INICIAL_MINIMO));
  const escrito = Number.parseFloat(textoInicial.replace(",", "."));
  const inicial = ajustarPagoInicial(escrito, p.precio_usd, cuotas);
  const maximo = pagoInicialMaximo(p.precio_usd, cuotas);
  const fueraDeRango = textoInicial !== "" && escrito !== inicial;

  const plan = useMemo(
    () => planDePago(p.precio_usd, cuotas, inicio, inicial),
    [p, cuotas, inicio, inicial],
  );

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
        <div className="simulador-campos">
          <label className="campo-fecha campo-inicial">
            <span>Pago inicial</span>
            <span className="con-moneda">
              <input
                type="number"
                inputMode="decimal"
                min={PAGO_INICIAL_MINIMO}
                max={maximo}
                step={10}
                value={textoInicial}
                aria-describedby="nota-inicial"
                aria-invalid={fueraDeRango}
                onChange={(e) => setTextoInicial(e.target.value)}
                onBlur={() => setTextoInicial(String(inicial))}
              />
            </span>
            <small id="nota-inicial" className={fueraDeRango ? "alerta" : undefined}>
              {fueraDeRango
                ? `Entre ${dinero(PAGO_INICIAL_MINIMO)} y ${dinero(maximo)}`
                : `Desde ${dinero(PAGO_INICIAL_MINIMO)}`}
            </small>
          </label>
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
          <span className="mano">{actual.titulo}</span>
          {/* La cifra que importa va rodeada con marcador; el trazo se repite al cambiar
              el periodo o el número de cuotas. */}
          <strong>
            {dinero(principal)}
            <Circulo key={`${periodo}-${cuotas}`} />
          </strong>
        </div>
        {PERIODOS.filter((x) => x.id !== periodo).map((x) => (
          <div key={x.id}>
            <span>{x.nombre}</span>
            <b>{dinero(equivalente(mensual, x.id))}</b>
          </div>
        ))}
        <div>
          <span>Pago inicial</span>
          <b>{dinero(plan.inicial)}</b>
        </div>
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
          <span>Primera cuota {fechaCorta(plan.cuotas[0].fecha)}</span>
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
            <tr className="fila-inicial">
              <td>Inicial</td>
              <td>
                {fechaCorta(hoy).slice(0, -4)}
                <span className="anio-largo">{hoy.getFullYear()}</span>
                <span className="anio-corto">{String(hoy.getFullYear()).slice(2)}</span>
              </td>
              <td>{dinero(plan.inicial)}</td>
              <td>{dinero(plan.inicial)}</td>
              <td>{dinero(plan.saldo)}</td>
            </tr>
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
        Simulación referencial: al valor de la maestría se le resta el pago inicial (desde{" "}
        {dinero(PAGO_INICIAL_MINIMO)}) y el saldo se reparte en cuotas mensuales iguales, sin
        intereses ni recargos. El plan definitivo lo confirma Postgrado UNEMI.
      </p>
    </section>
  );
}
