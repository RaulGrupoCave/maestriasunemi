"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Devuelve `valor`, pero al cambiar recorre el camino desde el valor anterior en `ms`
 * milisegundos: así se ve cuánto subió o bajó la cuota. Con movimiento reducido salta directo.
 */
export function useNumeroAnimado(valor: number, ms = 450): number {
  const [mostrado, setMostrado] = useState(valor);
  const actual = useRef(valor);

  useEffect(() => {
    const desde = actual.current;
    if (desde === valor) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let raf = 0;
    const paso = (ahora: number) => {
      const k = reducido ? 1 : Math.min(1, (ahora - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      actual.current = desde + (valor - desde) * e;
      setMostrado(k < 1 ? actual.current : valor);
      if (k < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [valor, ms]);

  return mostrado;
}
