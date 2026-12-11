"use client";

import { useSyncExternalStore } from "react";
import type { SeleccionPago } from "@/lib/contacto";

/**
 * Lo elegido en el simulador (beneficio, cuotas, graduado) para que el botón de WhatsApp lo
 * envíe sin volver a preguntar. Vive fuera de React: el simulador y el botón son ramas
 * distintas del árbol y así `Experience` (la cámara) no se vuelve a dibujar con cada cambio.
 */
let actual: { id: number; seleccion: SeleccionPago } | null = null;
const oyentes = new Set<() => void>();

function suscribir(aviso: () => void) {
  oyentes.add(aviso);
  return () => {
    oyentes.delete(aviso);
  };
}

/** La llama el simulador cada vez que cambia la selección de la maestría `id`. */
export function publicarSeleccion(id: number, seleccion: SeleccionPago) {
  actual = { id, seleccion };
  oyentes.forEach((aviso) => aviso());
}

/** Selección vigente para la maestría `id`; `null` si el simulador aún no publicó la suya. */
export function useSeleccionPago(id: number): SeleccionPago | null {
  const a = useSyncExternalStore(
    suscribir,
    () => actual,
    () => null,
  );
  return a?.id === id ? a.seleccion : null;
}
