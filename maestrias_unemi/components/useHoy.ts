"use client";

import { useSyncExternalStore } from "react";
import { hoyIso } from "@/lib/programas";

const sinSuscripcion = () => () => {};

/**
 * Fecha de hoy (`AAAA-MM-DD`) del navegador. En el servidor devuelve `null`, así la página
 * compilada no queda fijada a la fecha del build y la hidratación no choca.
 */
export function useHoy(): string | null {
  return useSyncExternalStore(sinSuscripcion, () => hoyIso(), () => null);
}
