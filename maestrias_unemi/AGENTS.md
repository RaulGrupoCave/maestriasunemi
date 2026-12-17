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
| `lib/beneficios.ts` | Beneficios vigentes: formas de pago (descuento y plazo máximo de cada una), vigencia y la simulación completa. |
| `lib/estudio.ts` | Parser del texto de `horario`, niveles de estudio, jornadas de trabajo y reparto de la semana. |
| `app/layout.tsx` | Fuentes, metadatos y código base del píxel de Meta (solo en producción). |
| `components/Experience.tsx` | Estado global (`Vista`: inicio, área o programa), cámara del lienzo, vuelo, enlaces `#a=<índice>` / `#m=<id>` y el logo de la portada. |
| `components/Hero.tsx` | Portada con el grid de áreas (paso 1). |
| `components/AreaPanel.tsx` | Grid de maestrías del área elegida (paso 2). |
| `components/Logo.tsx` | Logo de UNEMI (`public/logo.svg`), botón que lleva a la portada. |
| `components/Trazos.tsx` | Trazos a mano en SVG: el garabato de cada área y las marcas de marcador (flecha, subrayado, círculo). |
| `components/Selector.tsx` | Buscador compacto de la barra de la ficha, para saltar a otra maestría. |
| `components/ProgramDetail.tsx` | Ficha de la maestría con todos los campos. |
| `components/CuotasSimulator.tsx` | Simulador de cuotas, con la elección del beneficio y el desglose. (`StudyPlanner.tsx` ya no se usa.) |
| `components/BotonInscripcion.tsx`, `components/useSeleccionPago.ts`, `lib/contacto.ts` | Botón "Quiero inscribirme en esta maestría", centrado abajo en la ficha: abre el chat de WhatsApp con el beneficio y las cuotas elegidos en el simulador y avisa al píxel de Meta (`id="boton-inscripcion"`, evento `Lead`). |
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
  directo sobre ese fondo (cabecera y pie de la ficha) usa `--sobre`; el resto va en tarjetas
  de papel (`--papel`).
- **Colores sólidos, poca transparencia** (pedido del cliente): tarjetas y barras opacas, sin
  `backdrop-filter`; el color de área se usa pleno, no en tintes pastel.
- **Paleta de marca, y nada más** (cliente, 2026-12-02): papel `#fdfdfd` (`--papel`), azul
  `#002e45` (`--unemi`, también el color del texto), naranja `#eb7b17` (`--naranja`) y ámbar
  `#e08700` (`--ambar`). El ámbar es solo para detalles (≈10 %): estados al señalar y marcas
  pequeñas, nunca un relleno grande. Las áreas alternan azul y naranja (`AREAS`).
- **El naranja y el ámbar no dan contraste como texto sobre papel, ni el blanco sobre
  naranja.** Sobre papel el texto va en azul y el naranja se usa en trazos y rellenos. Todo lo
  que va encima del color de un área usa `--sobre` (lo fija `varsDeArea` en
  `lib/programas.ts` junto con `--c`, `--realce`, `--sombra` y `--pulsado`): no escribas
  `color: #fff` sobre `var(--c)` ni `color: var(--c)` sobre papel.
- **La mano.** La personalidad sale de los trazos de marcador de `Trazos.tsx` y de los
  recortes de papel (borde de tinta y sombra plena, sin difuminar), usados con medida. Nada
  de letra cursiva ni de títulos condensados (el cliente los descartó): títulos y notas
  cortas (clase `.nota`) van en Montserrat; el texto corrido, en Bricolage Grotesque.
- **El precio en las tarjetas de maestría va discreto** (pastilla gris azulada, mismo tamaño
  que el texto): el cliente pidió que no llame tanto la atención.
- **Movimiento reducido:** respeta `prefers-reduced-motion` (ya lo hacen el vuelo y la deriva).
- **Lógica pura en `lib/`**, sin React, para poder probarla sola. Si cambias el parser de
  horarios, compruébalo contra todos los valores distintos de `horario` del JSON.
- Verifica los cambios visuales en el navegador en escritorio y en móvil (375 px) antes de
  darlos por terminados.
