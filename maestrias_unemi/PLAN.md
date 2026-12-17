# PLAN — Landing interactiva "Postgrado UNEMI"

## Objetivo

Que una persona interesada elija una maestría de Postgrado UNEMI y en una sola pantalla
entienda: qué ofrece, cuánto pagaría al mes y cuántas horas a la semana necesita para
estudiarla sin dejar su trabajo.

## Recorrido

1. **Portada.** Título "¿Qué quieres estudiar?", grid con las 5 áreas y, de fondo, el mapa con
   las 68 maestrías agrupadas por área, desenfocado y con un movimiento lento.
2. **Área.** Al elegir un área la cámara hace zoom a su grupo (sigue desenfocado) y aparece el
   grid con sus maestrías: nombre, modalidad, duración, inicio y precio.
3. **Vuelo.** Al elegir una maestría la cámara hace zoom hasta su burbuja.
4. **Ficha.** Dentro de la burbuja: datos de la maestría, requisitos, perfil de ingreso,
   asistencia presencial.
5. **Simula tus cuotas.** Forma de pago (beneficio vigente), entrada (desde $50) y número de cuotas → valor por día y por
   semana, total, línea de tiempo y tabla de saldos que arranca con el pago inicial.

## Hecho

- [x] Proyecto Next.js 16 + TypeScript en `maestrias_unemi/`.
- [x] Lienzo tipo Prezi con cámara (zoom, desplazamiento y giro) y deriva en la portada.
- [x] Selección en dos pasos: grid de áreas → grid de maestrías, con zoom al área.
- [x] Tema claro con el color UNEMI `#042e46`.
- [x] Buscador compacto en la ficha para saltar a otra maestría: lista en dos pasos (áreas →
  maestrías del área) y panel a todo el ancho en móvil.
- [x] Ficha con todos los campos útiles del JSON y "Por confirmar" donde faltan.
- [x] Simulador de cuotas (3, 6, 9, 12… cuotas) con el valor por día y por semana.
- [x] Retirados de la ficha (2026-12-02): ficha oficial, homologación y "Tu semana con la
  maestría". `StudyPlanner.tsx` y `lib/estudio.ts` siguen en el repo sin usarse.
- [x] Enlaces directos por área y por maestría, botón Atrás y Escape.
- [x] Adaptación a móvil y a movimiento reducido.
- [x] Botón flotante de WhatsApp en la ficha: abre el chat directamente con el beneficio y
  las cuotas elegidos en el simulador (2026-12-08; antes pedía elegir 3, 6, 9 o 12 cuotas).
- [x] Botón "Quiero inscribirme en esta maestría", centrado, en lugar del de WhatsApp, listo
  para el píxel de Meta (2026-12-10).
- [x] Código base del píxel de Meta en `app/layout.tsx`, solo en producción (2026-12-17).
- [ ] Tras publicar en `main`, comprobar `PageView` y `Lead` en "Probar eventos" de Meta.
- [x] Logo de UNEMI (`public/logo.svg`) en las tres vistas; en el área y en la ficha va sobre
  el botón de volver, alineado con el texto. Al tocarlo vuelve a la portada.
- [x] Rediseño interactivo (2026-12-02): el mapa responde a la tarjeta de área señalada,
  puntos por maestría y precio "Desde" en cada área, filtro por modalidad en el panel de
  área, valor animado y barra de cuotas en el simulador, títulos en Bricolage Grotesque.

- [x] Paleta de marca y "más humanidad" (2026-12-02): papel, azul, naranja y ámbar;
  garabato por área, trazos de marcador y tarjetas como recortes de papel. Los puntos por
  maestría de las tarjetas de área se cambiaron por el garabato. Títulos y notas en
  Montserrat y precio discreto en las tarjetas de maestría (ajustes del cliente, mismo día).

- [x] Beneficios vigentes 2026 en el simulador (2026-12-08): forma de pago con sus reglas de
  entrada y plazo, requisitos, vigencia, combinación y desglose del precio. Una sola fecha de
  inicio en la ficha.

## Pendiente — necesita respuesta del cliente

- [ ] **Beneficios:** valor de la matrícula (para restarla a graduados UNEMI), si esa
      exoneración se suma a los descuentos, fecha exacta de fin de vigencia y qué pasa en 2027.

- [ ] **Plan de pagos real:** ¿hay intereses, matrícula o un máximo de cuotas? Hoy es una
      simulación sin intereses con pago inicial desde $50 (pedido del cliente, 2026-12-02).
      Aclarar si ese pago inicial es la "Reserva con 100 USD" que dicen las fichas.
- [ ] **Marca:** tipografía oficial de UNEMI Posgrados (el logo y la paleta ya están). Validar
      el título de la portada ("¿Qué quieres estudiar?" reemplazó a "Posgrado UNEMI") y que
      las áreas ya no tengan un color propio cada una.
- [ ] **Horas de estudio:** validar las horas diarias (1 / 2 / 4 h) con coordinación académica.
- [ ] **Datos por corregir en origen:** modalidades que no coinciden con la ficha, cohortes
      contradictorias y los dos programas sin ficha (ver `MEMORY.md`).

## Siguiente

- [ ] Pasar a tipo oración los perfiles de ingreso que vienen en mayúsculas.
- [ ] Comparar dos maestrías lado a lado.
- [ ] Pruebas unitarias de `lib/cuotas.ts` y `lib/estudio.ts`.
- [ ] Metadatos para compartir (imagen Open Graph) y analítica.
- [ ] Publicación (Vercel u hosting estático) y dominio.
