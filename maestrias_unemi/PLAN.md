# PLAN — Landing interactiva "Postgrado UNEMI"

## Objetivo

Que una persona interesada elija una maestría de Postgrado UNEMI y en una sola pantalla
entienda: qué ofrece, cuánto pagaría al mes y cuántas horas a la semana necesita para
estudiarla sin dejar su trabajo.

## Recorrido

1. **Portada.** Título "Postgrado UNEMI", grid con las 5 áreas y, de fondo, el mapa con las 68
   maestrías agrupadas por área, desenfocado y con un movimiento lento.
2. **Área.** Al elegir un área la cámara hace zoom a su grupo (sigue desenfocado) y aparece el
   grid con sus maestrías: nombre, modalidad, duración, inicio y precio.
3. **Vuelo.** Al elegir una maestría la cámara hace zoom hasta su burbuja.
4. **Ficha.** Dentro de la burbuja: datos de la maestría, requisitos, perfil de ingreso,
   asistencia presencial, homologación y ficha oficial.
5. **Simula tus cuotas.** Número de cuotas y fecha del primer pago → valor mensual, total,
   línea de tiempo y tabla de saldos.
6. **Tu semana con la maestría.** Ritmo de estudio y jornada de trabajo → horas totales y una
   semana tipo con clases, trabajo y estudio.

## Hecho

- [x] Proyecto Next.js 16 + TypeScript en `maestrias_unemi/`.
- [x] Lienzo tipo Prezi con cámara (zoom, desplazamiento y giro) y deriva en la portada.
- [x] Selección en dos pasos: grid de áreas → grid de maestrías, con zoom al área.
- [x] Tema claro con el color UNEMI `#042e46`.
- [x] Buscador compacto en la ficha para saltar a otra maestría: lista en dos pasos (áreas →
  maestrías del área) y panel a todo el ancho en móvil.
- [x] Ficha con todos los campos útiles del JSON y "Por confirmar" donde faltan.
- [x] Vuelo entre maestrías relacionadas por homologación.
- [x] Simulador de cuotas (3, 6, 9, 12… cuotas) con el valor por día y por semana.
- [x] Planificador semanal a partir del horario publicado.
- [x] Enlaces directos por área y por maestría, botón Atrás y Escape.
- [x] Adaptación a móvil y a movimiento reducido.
- [x] Botón flotante de WhatsApp en la ficha: se eligen las cuotas (3, 6, 9 o 12) y abre el
  chat con el mensaje de inscripción ya escrito.

## Pendiente — necesita respuesta del cliente

- [ ] **Plan de pagos real:** ¿hay intereses, matrícula, valor de reserva (las fichas dicen
      "Reserva con 100 USD") o un máximo de cuotas? Hoy es una simulación sin intereses.
- [ ] **Marca:** logo y tipografía oficiales de UNEMI Posgrados (el color ya está: `#042e46`).
- [ ] **Horas de estudio:** validar las horas diarias (1 / 2 / 4 h) con coordinación académica.
- [ ] **Datos por corregir en origen:** modalidades que no coinciden con la ficha, cohortes
      contradictorias y los dos programas sin ficha (ver `MEMORY.md`).

## Siguiente

- [ ] Pasar a tipo oración los perfiles de ingreso que vienen en mayúsculas.
- [ ] Comparar dos maestrías lado a lado.
- [ ] Pruebas unitarias de `lib/cuotas.ts` y `lib/estudio.ts`.
- [ ] Metadatos para compartir (imagen Open Graph) y analítica.
- [ ] Publicación (Vercel u hosting estático) y dominio.
