/** WhatsApp de inscripciones (indicado por el cliente), en formato internacional sin "+". */
export const WHATSAPP = "593968366623";

/** Lo elegido en el simulador de cuotas, que viaja tal cual al mensaje de WhatsApp. */
export interface SeleccionPago {
  /** Nombre del beneficio elegido; `null` si ya no hay beneficios vigentes. */
  beneficio: string | null;
  /** Número de cuotas. 0 = pago de contado. */
  cuotas: number;
  /** Marcó "Soy graduado de UNEMI" (matrícula gratuita). */
  graduado: boolean;
}

/** "Bono de financiamiento, 10 cuotas" · "Pago de contado, un solo pago" · "18 cuotas". */
export function formaDePago(s: SeleccionPago): string {
  const plazo = s.cuotas > 0 ? `${s.cuotas} cuotas` : "un solo pago";
  return s.beneficio ? `${s.beneficio}, ${plazo}` : plazo;
}

export function mensajeInscripcion(nombre: string, s: SeleccionPago | null): string {
  if (!s) return `Quiero inscribirme a la ${nombre}.`;
  const graduado = s.graduado
    ? " Soy graduado de UNEMI y quiero aplicar a la matrícula gratuita."
    : "";
  return `(SIM) Quiero inscribirme a la ${nombre} con esta forma de pago: ${formaDePago(s)}.${graduado}`;
}

/** Enlace a un chat de WhatsApp con el mensaje de inscripción ya escrito. */
export function enlaceInscripcion(nombre: string, s: SeleccionPago | null): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensajeInscripcion(nombre, s))}`;
}
