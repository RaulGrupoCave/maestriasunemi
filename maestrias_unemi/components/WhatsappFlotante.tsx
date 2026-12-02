"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { CUOTAS_INSCRIPCION, enlaceInscripcion } from "@/lib/contacto";
import { type AreaInfo, type Programa, varsDeArea } from "@/lib/programas";

interface Props {
  programa: Programa;
  visible: boolean;
  area: AreaInfo;
}

function LogoWhatsapp() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
      />
    </svg>
  );
}

/** Botón flotante de WhatsApp: primero se eligen las cuotas y luego se abre el chat. */
export default function WhatsappFlotante({ programa, visible, area }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [cuotas, setCuotas] = useState<number | null>(null);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const alPulsarFuera = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAbierto(false);
    };
    // En captura: cierra el panel sin que Escape suba además un nivel en el recorrido.
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setAbierto(false);
    };
    document.addEventListener("pointerdown", alPulsarFuera);
    window.addEventListener("keydown", alTeclear, true);
    return () => {
      document.removeEventListener("pointerdown", alPulsarFuera);
      window.removeEventListener("keydown", alTeclear, true);
    };
  }, [abierto]);

  return (
    <div
      ref={raiz}
      className={`whatsapp ${visible ? "visible" : ""}`}
      style={varsDeArea(area) as CSSProperties}
      inert={!visible}
    >
      {abierto && (
        <div className="whatsapp-panel" role="dialog" aria-label="Inscripción por WhatsApp">
          <h2>Quiero inscribirme</h2>
          <p className="whatsapp-programa">{programa.nombre}</p>
          <p className="whatsapp-pregunta" id="whatsapp-pregunta">
            ¿En cuántas cuotas te gustaría pagar?
          </p>
          <div className="segmentos" role="radiogroup" aria-labelledby="whatsapp-pregunta">
            {CUOTAS_INSCRIPCION.map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={cuotas === n}
                className={cuotas === n ? "on" : ""}
                onClick={() => setCuotas(n)}
              >
                {n} <small>cuotas</small>
              </button>
            ))}
          </div>
          {cuotas ? (
            <a
              className="whatsapp-ir"
              href={enlaceInscripcion(programa.nombre, cuotas)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setAbierto(false)}
            >
              <LogoWhatsapp /> Continuar a WhatsApp
            </a>
          ) : (
            <span className="whatsapp-ir inactivo" aria-disabled="true">
              <LogoWhatsapp /> Elige tus cuotas
            </span>
          )}
          <p className="whatsapp-nota">
            Se abrirá un chat con el mensaje ya escrito. La forma de pago definitiva la confirma
            Postgrado UNEMI.
          </p>
        </div>
      )}
      <button
        type="button"
        className="whatsapp-boton"
        aria-label={abierto ? "Cerrar" : "Inscribirme por WhatsApp"}
        aria-expanded={abierto}
        onClick={() => setAbierto((a) => !a)}
      >
        {abierto ? <span aria-hidden="true">×</span> : <LogoWhatsapp />}
      </button>
    </div>
  );
}
