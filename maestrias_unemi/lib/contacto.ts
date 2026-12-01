/** WhatsApp de inscripciones (indicado por el cliente), en formato internacional sin "+". */
export const WHATSAPP = "593968366623";

/** Formas de pago que se ofrecen antes de abrir el chat. */
export const CUOTAS_INSCRIPCION = [3, 6, 9, 12] as const;

export function mensajeInscripcion(nombre: string, cuotas: number): string {
  return `Quiero inscribirme a la ${nombre} con esta forma de pago: ${cuotas} cuotas.`;
}

/** Enlace a un chat de WhatsApp con el mensaje de inscripción ya escrito. */
export function enlaceInscripcion(nombre: string, cuotas: number): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensajeInscripcion(nombre, cuotas))}`;
}
