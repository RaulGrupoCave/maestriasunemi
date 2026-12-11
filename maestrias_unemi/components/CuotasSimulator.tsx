"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type FormaPagoId,
  MATRICULA_GRADUADOS,
  VIGENCIA_TEXTO,
  cuotasAplicables,
  cuotasPermitidas,
  descuentoDe,
  formasDisponibles,
  simular,
} from "@/lib/beneficios";
import {
  PAGO_INICIAL_MINIMO,
  type Periodo,
  ajustarPagoInicial,
  equivalente,
  pagoInicialMaximo,
  sumarMeses,
} from "@/lib/cuotas";
import {
  type Programa,
  dinero,
  fechaCorta,
  hoyIso,
  mesesDuracion,
  parseFecha,
} from "@/lib/programas";
import { Circulo, Subrayado } from "./Trazos";
import { useNumeroAnimado } from "./useNumeroAnimado";
import { publicarSeleccion } from "./useSeleccionPago";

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
  const inicio =
    parseFecha(p.fecha_inicio_programa) ?? parseFecha(p.fecha_inicio_clases);
  return inicio && inicio > hoy ? inicio : sumarMeses(hoy, 1);
}

const PERIODOS: { id: Periodo; nombre: string; titulo: string }[] = [
  { id: "dia", nombre: "Por día", titulo: "Pagarías por día" },
  { id: "semana", nombre: "Por semana", titulo: "Pagarías por semana" },
];

export default function CuotasSimulator({
  programa: p,
}: {
  programa: Programa;
}) {
  const meses = mesesDuracion(p);
  const [hoy] = useState(hoySinHora);
  // Beneficios: cada forma de pago trae su descuento y su plazo máximo (lib/beneficios.ts).
  const formas = useMemo(() => formasDisponibles(hoyIso(hoy)), [hoy]);
  const [formaId, setFormaId] = useState<FormaPagoId>("flexible");
  const forma = formas.find((f) => f.id === formaId) ?? formas[0];
  const [graduado, setGraduado] = useState(false);
  const opciones = useMemo(
    () => cuotasPermitidas(forma, meses),
    [forma, meses],
  );
  // Se recuerda lo elegido, pero se calcula solo con un plazo que la forma de pago admita.
  const [elegidas, setElegidas] = useState(meses);
  const cuotas = cuotasAplicables(forma, meses, elegidas);
  const deContado = cuotas === 0;
  // El botón de WhatsApp envía esto mismo, sin volver a preguntar las cuotas.
  const hayBeneficios = formas.length > 1;
  useEffect(() => {
    publicarSeleccion(p.id, {
      beneficio: hayBeneficios ? forma.nombre : null,
      cuotas,
      graduado: hayBeneficios && graduado,
    });
  }, [p.id, hayBeneficios, forma.nombre, cuotas, graduado]);
  const [inicio] = useState(() => primeraCuota(p, hoy));
  const [periodo, setPeriodo] = useState<Periodo>("dia");
  // Se guarda el texto tal cual se escribe; el plan usa el valor ajustado a los límites.
  const [textoInicial, setTextoInicial] = useState(String(PAGO_INICIAL_MINIMO));
  const escrito = Number.parseFloat(textoInicial.replace(",", "."));
  // La entrada se limita sobre el total ya con descuento.
  const conDescuento = p.precio_usd - descuentoDe(forma, p.precio_usd);
  const inicial = ajustarPagoInicial(escrito, conDescuento, cuotas);
  const maximo = pagoInicialMaximo(conDescuento, cuotas);
  const fueraDeRango = textoInicial !== "" && escrito !== inicial;

  const simulacion = useMemo(
    () => simular(p.precio_usd, forma, cuotas, inicio, inicial),
    [p, forma, cuotas, inicio, inicial],
  );
  const plan = simulacion.plan;

  const ultima = plan.cuotas[plan.cuotas.length - 1];
  const mensual = plan.cuotas[0]?.monto ?? 0;
  const actual = PERIODOS.find((x) => x.id === periodo)!;
  const principal = useNumeroAnimado(
    deContado ? plan.total : equivalente(mensual, periodo),
  );

  return (
    <section className="bloque simulador">
      <div className="simulador-cabecera">
        <div>
          <h2>Simula tus cuotas</h2>
          <p className="tenue">
            Mira cuánto representa la maestría en tu día a día.
          </p>
        </div>
      </div>

      {/* Beneficios vigentes: se elige uno, porque cada uno es una forma de pago distinta. */}
      {formas.length > 1 && (
        <div className="beneficios">
          <h3 id="titulo-beneficios">Elige tu forma de pago</h3>
          <div
            className="beneficios-opciones"
            role="radiogroup"
            aria-labelledby="titulo-beneficios"
          >
            {formas.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={forma.id === f.id}
                className={forma.id === f.id ? "on" : ""}
                onClick={() => setFormaId(f.id)}
              >
                <b>{f.gancho}</b>
                <span>{f.nombre}</span>
              </button>
            ))}
          </div>
          <label className="beneficio-extra">
            <input
              type="checkbox"
              checked={graduado}
              onChange={(e) => setGraduado(e.target.checked)}
            />
            <span>
              Soy graduado de UNEMI <small>Matrícula gratuita</small>
            </span>
          </label>
          {/* Lo que hay que cumplir, junto y a la vista: un requisito por beneficio elegido. */}
          <div className="requisitos-beneficio" aria-live="polite">
            <h3>
              <span>
                {graduado
                  ? "Requisitos para acceder a tus beneficios"
                  : "Requisito para acceder a este beneficio"}
                <Subrayado />
              </span>
            </h3>
            <ul className="checks">
              <li>
                <b>{forma.requisitos}</b>
                <small>{forma.nombre}</small>
              </li>
              {graduado && (
                <li>
                  <b>{MATRICULA_GRADUADOS.requisitos}</b>
                  <small>{MATRICULA_GRADUADOS.nombre}</small>
                </li>
              )}
            </ul>
          </div>
          <dl className="beneficio-detalle">
            <div>
              <dt>Vigencia</dt>
              <dd>{VIGENCIA_TEXTO}</dd>
            </div>
            <div>
              <dt>¿Se combina?</dt>
              <dd>
                {forma.combinacion}
                {graduado &&
                  ` Matrícula gratuita: ${MATRICULA_GRADUADOS.combinacion}`}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* Ya elegida la forma de pago, se arma el plan: entrada y cuotas a la derecha en
          escritorio; en el teléfono van antes de "Pagarías por día". */}
      <div
        className={deContado ? "simulador-plan de-contado" : "simulador-plan"}
      >
        {!deContado && (
          <div className="simulador-campos">
            <label className="campo-fecha campo-inicial">
              <span>Entrada</span>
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
              <small
                id="nota-inicial"
                className={fueraDeRango ? "alerta" : undefined}
              >
                {fueraDeRango
                  ? `Entre ${dinero(PAGO_INICIAL_MINIMO)} y ${dinero(maximo)}`
                  : `Desde ${dinero(PAGO_INICIAL_MINIMO)}`}
              </small>
            </label>
            <label className="campo-fecha">
              <span>Número de cuotas</span>
              <select
                value={cuotas}
                onChange={(e) => setElegidas(Number(e.target.value))}
              >
                {opciones.map((n) => (
                  <option key={n} value={n}>
                    {n} cuotas
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {!deContado && (
          <div
            className="segmentos periodos"
            role="radiogroup"
            aria-label="Ver el valor por"
          >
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
        )}
        <div className="resumen">
          <div className="principal">
            <span className="nota">
              {deContado ? "Pagarías una sola vez" : actual.titulo}
            </span>
            {/* La cifra que importa va rodeada con marcador; el trazo se repite al cambiar
                el periodo, el número de cuotas o la forma de pago. */}
            <strong>
              {dinero(principal)}
              <Circulo key={`${periodo}-${cuotas}-${forma.id}`} />
            </strong>
          </div>
          {!deContado &&
            PERIODOS.filter((x) => x.id !== periodo).map((x) => (
              <div key={x.id}>
                <span>{x.nombre}</span>
                <b>{dinero(equivalente(mensual, x.id))}</b>
              </div>
            ))}
          {simulacion.descuento > 0 && (
            <div>
              <span>Ahorras</span>
              <b>{dinero(simulacion.descuento)}</b>
            </div>
          )}
          {ultima && (
            <div>
              <span>Terminas de pagar</span>
              <b>{fechaCorta(ultima.fecha)}</b>
            </div>
          )}
        </div>
      </div>

      {/* Las cuentas, paso a paso: del precio regular a lo que se paga en cada cuota. */}
      <dl className="desglose">
        <div>
          <dt>Precio regular</dt>
          <dd>{dinero(simulacion.precioRegular)}</dd>
        </div>
        {simulacion.descuento > 0 && (
          <div>
            <dt>Descuento · {forma.nombre}</dt>
            <dd>−{dinero(simulacion.descuento)}</dd>
          </div>
        )}
        {graduado && (
          <div>
            <dt>Matrícula · graduado UNEMI</dt>
            <dd>Exonerada</dd>
          </div>
        )}
        <div className="total">
          <dt>{simulacion.descuento > 0 ? "Total con beneficio" : "Total"}</dt>
          <dd>{dinero(simulacion.total)}</dd>
        </div>
        <div>
          <dt>{deContado ? "Entrada (pago único)" : "Entrada"}</dt>
          <dd>{dinero(plan.inicial)}</dd>
        </div>
        <div>
          <dt>Saldo en cuotas</dt>
          <dd>{dinero(plan.saldo)}</dd>
        </div>
        <div>
          <dt>Cuotas</dt>
          <dd>
            {deContado ? "Sin cuotas" : `${cuotas} de ${dinero(mensual)}`}
          </dd>
        </div>
      </dl>
      {graduado && <p className="aviso">{MATRICULA_GRADUADOS.nota}</p>}

      {!deContado && (
        <>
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
                  <td>Entrada</td>
                  <td>
                    {fechaCorta(hoy).slice(0, -4)}
                    <span className="anio-largo">{hoy.getFullYear()}</span>
                    <span className="anio-corto">
                      {String(hoy.getFullYear()).slice(2)}
                    </span>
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
                      <span className="anio-largo">
                        {c.fecha.getFullYear()}
                      </span>
                      <span className="anio-corto">
                        {String(c.fecha.getFullYear()).slice(2)}
                      </span>
                    </td>
                    <td>{dinero(c.monto)}</td>
                    <td>{dinero(c.acumulado)}</td>
                    <td>{dinero(Math.max(0, plan.total - c.acumulado))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}

      <p className="aviso">
        Simulación referencial: al valor de la maestría se le resta el beneficio
        elegido y la entrada (desde {dinero(PAGO_INICIAL_MINIMO)}), y el saldo
        se reparte en cuotas mensuales iguales, sin intereses ni recargos. El
        plan definitivo y la aplicación de cada beneficio los confirma Postgrado
        UNEMI.
      </p>
    </section>
  );
}
