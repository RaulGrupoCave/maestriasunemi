<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Postgrado UNEMI — landing interactiva

Landing de una sola página, estilo Prezi: un lienzo con las 68 maestrías de Postgrado UNEMI
agrupadas por área. El recorrido tiene tres niveles: portada (grid de áreas) → área (zoom al
grupo, aún desenfocado, con el grid de sus maestrías) → maestría (zoom hasta su burbuja, con la
ficha y el simulador de cuotas).

Antes de trabajar lee `PLAN.md` (qué está hecho y qué falta) y `MEMORY.md` (decisiones y
supuestos que no se deducen del código). Actualiza ambos cuando cambie algo de eso.

## Comandos

```
npm run dev      # servidor de desarrollo en http://localhost:3000
npm run build    # compilación de producción (debe pasar antes de entregar)
npm run lint     # ESLint, incluye las reglas de React Compiler
npx tsc --noEmit # tipos
npm run datos    # copia ../datos/maestrias.json a data/maestrias.json
```

## Mapa del código

| Archivo | Qué hace |
| --- | --- |
| `data/maestrias.json` | Copia de `../datos/maestrias.json`. Única fuente de contenido. |
| `lib/programas.ts` | Tipos, áreas (color, posición, giro), posición de cada burbuja, formato de dinero y fechas. |
| `lib/cuotas.ts` | Plan de pagos (función pura). |
| `lib/estudio.ts` | Parser del texto de `horario`, niveles de estudio, jornadas de trabajo y reparto de la semana. |
| `components/Experience.tsx` | Estado global (`Vista`: inicio, área o programa), cámara del lienzo, vuelo, enlaces `#a=<índice>` / `#m=<id>` y el logo de la portada. |
| `components/Hero.tsx` | Portada con el grid de áreas (paso 1). |
| `components/AreaPanel.tsx` | Grid de maestrías del área elegida (paso 2). |
| `components/Logo.tsx` | Logo de UNEMI (`public/logo.svg`), botón que lleva a la portada. |
| `components/Selector.tsx` | Buscador compacto de la barra de la ficha, para saltar a otra maestría. |
| `components/ProgramDetail.tsx` | Ficha de la maestría con todos los campos. |
| `components/CuotasSimulator.tsx` | Simulador de cuotas. (`StudyPlanner.tsx` ya no se usa.) |
| `components/WhatsappFlotante.tsx`, `lib/contacto.ts` | Botón flotante de inscripción: elegir cuotas y abrir el chat de WhatsApp. |
| `app/globals.css` | Todos los estilos (CSS plano con variables, sin Tailwind). |

## Reglas de este proyecto

- **Idioma:** interfaz, nombres de clases CSS, variables y comentarios en español.
- **Contenido solo desde el JSON.** No inventes precios, fechas, requisitos ni datos de contacto.
  Si un campo viene vacío se muestra "Por confirmar". No edites `data/maestrias.json` a mano:
  se corrige en `../datos/` y se vuelve a copiar con `npm run datos`.
- **Los supuestos se rotulan.** Cuotas sin interés y horas de estudio no vienen del JSON; viven
  en `lib/cuotas.ts` y `lib/estudio.ts` y la interfaz siempre los presenta como referenciales.
- **La cámara no pasa por el estado de React.** `Experience.tsx` escribe el `transform` de
  `.mundo` directo en el DOM dentro de `requestAnimationFrame`. No lo conviertas en `useState`.
  El vuelo usa `interpolateZoom` de `d3-interpolate` (curva de van Wijk): es lo que da la
  sensación Prezi de alejar, desplazar y acercar. No lo reemplaces por una transición CSS.
- **El desenfoque va en `.lienzo`, no en `.mundo`.** Si se aplica al elemento escalado, el
  radio del blur se multiplica por el zoom.
- **El fondo de `.ficha` debe ser igual al relleno de `.nodo`** (el color del área, `--c`, sólido).
  Esa igualdad es lo que hace que la ficha parezca estar dentro de la burbuja. Lo que va
  directo sobre ese fondo (cabecera y pie de la ficha) es blanco; el resto va en tarjetas blancas.
- **Colores sólidos, poca transparencia** (pedido del cliente): tarjetas y barras opacas, sin
  `backdrop-filter`; el color de área se usa pleno, no en tintes pastel.
- **Tema claro.** Fondo claro y texto oscuro. El color de UNEMI es `#042e46` (`--unemi`); es
  también el color del texto. Los colores de área (`AREAS` en `lib/programas.ts`) deben dar
  contraste suficiente con texto blanco encima, porque se usan como relleno de botones.
- **Movimiento reducido:** respeta `prefers-reduced-motion` (ya lo hacen el vuelo y la deriva).
- **Lógica pura en `lib/`**, sin React, para poder probarla sola. Si cambias el parser de
  horarios, compruébalo contra todos los valores distintos de `horario` del JSON.
- Verifica los cambios visuales en el navegador en escritorio y en móvil (375 px) antes de
  darlos por terminados.
