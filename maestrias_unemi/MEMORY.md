# MEMORY — Postgrado UNEMI

Decisiones, supuestos y hallazgos que no se deducen leyendo el código. Añade una entrada con
fecha cuando se decida algo nuevo; corrige o borra las que dejen de ser ciertas.

## Decisiones de producto (2026-12-01)

- El nombre visible es **"Postgrado UNEMI"**. La portada muestra todas las maestrías de fondo,
  desenfocadas, y un grid de áreas para empezar a elegir.
- La experiencia imita a Prezi: un solo lienzo y una cámara que vuela con zoom hacia la
  maestría elegida. También se vuela de una maestría a otra con el selector de la barra
  superior. (2026-12-02: se quitaron de la ficha la ficha oficial, la homologación y la
  semana de estudio, por decisión del cliente.)
- Enlaces directos: `/#a=<índice de área>` y `/#m=<id>`. El botón Atrás del navegador y la
  tecla Escape suben un nivel (maestría → área → portada).
- Tema claro: fondo claro y letras oscuras (la primera versión era oscura y se descartó).
- **Paleta de marca** (la dio el cliente el 2026-12-02, con el pedido "dale vida, más
  humanidad y personalidad"): `#fdfdfd`, `#002e45`, `#eb7b17` y `#e08700`, este último "solo
  un 10 %". Reemplaza al azul `#042e46` y a los cinco colores de área de la primera propuesta.
  Decisiones propias al aplicarla, sin validar con el cliente:
  - Las áreas ya no tienen un color cada una: alternan azul y naranja (Educación, Salud y
    Derecho en azul; Negocios y Ciencias en naranja). Lo que las distingue es su garabato.
    Naranja y ámbar son demasiado parecidos para ser dos áreas distintas; por eso el ámbar
    quedó como "segundo pase del marcador": relleno al señalar una tarjeta naranja, vistos
    de los requisitos y el borde al señalar un filtro.
  - Contraste medido: blanco sobre naranja 2,9:1 y naranja sobre papel 2,8:1 (no pasan);
    azul sobre naranja 5,0:1 y naranja sobre azul 5,0:1 (pasan). De ahí que sobre naranja
    el texto vaya en azul y que sobre papel el naranja solo se use en trazos y rellenos.
  - Portada: el título pasó de "Posgrado UNEMI" a la pregunta "¿Qué quieres estudiar?"
    (las tarjetas de área son las respuestas); el nombre va al inicio de la bajada. Se
    quitaron los puntos por maestría de las tarjetas: en su lugar va el garabato del área.
  - Tipografía: **títulos y notas cortas en Montserrat** (pedido del cliente el 2026-12-02,
    tras ver la primera versión: pidió cambiar la letra cursiva — era Playwrite CO — por
    Montserrat y un título de portada "más minimalista" que la Bricolage condensada en peso
    800; Montserrat para los títulos fue elección propia). El texto corrido sigue en
    Bricolage Grotesque (antes Inter); el cliente no ha opinado sobre él.
  - Precio en las tarjetas de maestría del panel de área: el cliente pidió resaltarlo de
    forma menos llamativa (era 1,25 rem en peso 800). Ahora va en una pastilla gris azulada,
    a 0,95 rem y peso 600.
  - Las tarjetas son "recortes de papel": borde de tinta y sombra plena desplazada, sin
    difuminar. En la ficha solo el simulador lleva esa sombra, para que destaque.
  - El valor por día o por semana del simulador va rodeado con un círculo de marcador que se
    vuelve a dibujar al cambiar el periodo o el número de cuotas.
- **Colores fuertes** (pedido del cliente, 2026-12-02): menos transparencia y colores plenos.
  Burbujas, tarjetas de área y fondo de la ficha usan el color del área sólido con texto
  blanco; las tarjetas de maestría y la barra de la ficha son blancas opacas (la barra queda
  blanca porque el logo es azul oscuro y no se lee sobre el color). El velo del panel de área
  (80 %) se mantiene: sin él el texto no se lee sobre el mapa. En la portada el cliente pidió
  quitar la transparencia: ya no hay velo; el contenido va en un panel blanco opaco
  (`.hero-caja`) y la franja del logo también es blanca opaca. Desde la paleta de marca,
  "blanco" es el papel `#fdfdfd` y el color del área puede ser azul o naranja.
- **Rediseño interactivo** (2026-12-02, pedido "más interactivo y estético"; decisiones
  propias, sin validar con el cliente):
  - Portada: al señalar una tarjeta de área (cursor o foco) su grupo del mapa se enciende, los
    otros se apagan y la cámara se inclina hacia él (`asomar` en `Experience.tsx`, atributo
    `data-asoma` en `.escena`; la inclinación se suma a la deriva sin pasar por React). Las
    otras tarjetas **no** se atenúan: el cliente pidió colores plenos.
  - Cada tarjeta de área muestra el precio más bajo ("Desde $…"). Se quitaron la flecha, el
    emoji y el rótulo en mayúsculas de la portada. (Los puntos por maestría se quitaron el
    mismo día, con la paleta de marca.)
  - Panel de área: filtro por modalidad (solo si el área tiene más de una).
  - Simulador: el valor principal se anima al cambiar (`useNumeroAnimado`) y hay una barra
    con un tramo por cuota. Ninguno de los dos muestra el valor mensual.
- La selección es en dos pasos con tarjetas: primero un grid de áreas y luego el grid de
  maestrías del área. Al elegir área la cámara hace zoom al grupo pero el mapa sigue
  desenfocado; solo se enfoca al entrar a una maestría. El cliente pidió esto porque el
  buscador de la primera versión no era lo bastante fácil; no volver a un combobox en la portada.
- El buscador de la barra de la ficha sigue el mismo orden (pedido por el cliente el
  2026-12-01): al abrirlo lista las áreas y, al elegir una, las maestrías de esa área, siempre
  en formato de lista. Si se escribe sin haber elegido área, busca en todas.

- **Botón "Quiero inscribirme en esta maestría"** (pedido del cliente, 2026-12-10, para medir
  conversiones con un píxel de Meta): reemplaza al botón redondo de WhatsApp y va **centrado
  abajo**, en azul pleno con borde de papel y sombra naranja, para que se vea en áreas azules y
  naranjas. Sigue abriendo el mismo chat de WhatsApp. Tiene `id="boton-inscripcion"` y, si el
  código base del píxel (`fbq`) está cargado, envía `Lead` con `content_name` (maestría) y
  `content_category` (área). El código base está en `app/layout.tsx`
  desde el 2026-12-17 (ID `1879610699996235`, dado por el cliente).
- **El píxel solo existe en producción** (`CONTEXT === "production"` en el build de Netlify): ni
  en local ni en la rama `dev` se carga. Lleva `fbq.disablePushState = true` porque
  `fbevents.js` envía un `PageView` por cada `pushState` que cambia la URL, y aquí eso pasa al
  abrir cada área o maestría. No crear además un `Lead` para ese botón en el Administrador de
  eventos: se contaría doble.
- **Inscripción por WhatsApp** (historia): botón flotante abajo a la derecha, solo dentro de la ficha, que
  abre un chat con **+593 968 366 623** (`lib/contacto.ts`; el número lo dio el cliente, no
  viene del JSON). Desde el 2026-12-08 (pedido del cliente: no volver a preguntar las cuotas)
  el botón es un enlace directo y envía lo elegido en el simulador: beneficio, número de
  cuotas y, si se marcó, graduado UNEMI. Mensaje: "Quiero inscribirme a la <nombre> con esta
  forma de pago: <beneficio>, <n> cuotas." (de contado: "un solo pago"). Antes abría un panel
  con cuotas fijas de 3, 6, 9 o 12. La selección viaja por `components/useSeleccionPago.ts`
  (almacén fuera de React, para no redibujar `Experience`). Decisiones propias: la etiqueta
  junto al botón que muestra lo que se enviará (en móvil solo la forma de pago) y no enviar
  la entrada ni el total.

- Tarjetas de maestría del panel de área (2026-12-02, pedido del cliente): la tarjeta completa
  **no** es clicable; solo "Ver más información →" abre la ficha. Es un `<button>` con aspecto de enlace de
  texto subrayado (el cliente no quiere una etiqueta `<a>` ni un botón grande) y su color no
  cambia al hacer clic. En celular las tarjetas van en una columna.

## Datos

- Fuente: `../datos/maestrias.json`, extraído de https://unemidatos.wavesofai.com/ el
  2026-12-01. 68 programas, 5 áreas. `data/maestrias.json` es una copia (`npm run datos`).
- Campos que **no** se muestran en la ficha, a propósito:
  - `alertas`: son notas internas de calidad del dato ("perfil pendiente de revisar",
    "posible error de escritura"), no información para el aspirante.
  - `nombre_original` y `ficha_texto`: repiten lo que ya se muestra campo por campo.
- Inconsistencias conocidas del JSON que la ficha muestra tal cual:
  - `modalidad` y `modalidad_en_ficha` difieren en varios programas → se muestran ambas
    ("Según la ficha: …").
  - `cohorte` y `observacion` a veces se contradicen (cohorte "II", observación "COHORTE I
    2027") → se muestran las dos en "Convocatoria".
  - `precio_en_ficha` difiere de `precio_usd` en los id 31 y 40 → se muestra una nota.
  - 2 programas no tienen duración, horario ni requisitos; 1 no tiene fecha de inicio de clases;
    7 no tienen imagen de ficha.
  - Varios `perfil_ingreso` vienen EN MAYÚSCULAS; se muestran sin tocar.
- Las imágenes de ficha son miniaturas de Google Drive (`drive.google.com/thumbnail`). Se
  cargan con `<img>` normal y, si fallan, se ocultan.
- Las fichas en imagen mencionan "Reserva con 100 USD", pero ese dato no está en el JSON.

## Supuestos (no vienen del JSON)

- **Beneficios vigentes 2026** (`lib/beneficios.ts`; documento "Beneficios vigentes 2026" que
  entregó el cliente el 2026-12-08, con el pedido de que el cálculo siga las reglas de cada
  promoción). En el simulador se elige **una** forma de pago, porque cada beneficio económico
  es una forma de pagar distinta:
  - *Flexibilidad de pago*: sin descuento, hasta 24 cuotas (3, 6, 9, 12, 18, 24 y la duración
    del programa). Es la opción por defecto. Antes el plazo se limitaba a la duración.
  - *Bono de financiamiento*: −$200, solo con 10 cuotas o menos (3, 6, 9, 10).
  - *Pago de contado*: −25 %, un solo pago; desaparecen entrada, cuotas, valor por día y tabla.
    **Esto revierte la decisión del 2026-12-01** de no mostrar el precio de contado ni el 25 %.
  - *Matrícula gratuita para graduados UNEMI*: casilla aparte. El valor de la matrícula no
    está en el JSON ni en el documento, así que **no se resta nada**; el desglose dice
    "Exonerada" y una nota lo explica. El documento tampoco dice si se suma a los descuentos:
    se rotula "confírmalo con Postgrado UNEMI".
  - Los requisitos van destacados (pedido del cliente, 2026-12-08): un recorte con borde de
    tinta, título subrayado con marcador y un visto ámbar por requisito, con el nombre del
    beneficio debajo. Si se marca "graduado UNEMI", su requisito se suma a la misma lista.
    Vigencia y combinación quedan debajo, en letra pequeña.
  - *Convalidación en Estados Unidos* (pedido del cliente, 2026-12-08: que resalte, fuera y
    después del simulador): bloque `.internacional` en `ProgramDetail.tsx`: tarjeta de
    papel con el mismo canto de recorte que el simulador (el cliente lo pidió así tras ver una
    primera versión sin tarjeta), con el trazo `Globo` y el título subrayado en naranja.
    Solo se muestra mientras los beneficios estén vigentes. El texto sale del documento; no
    se afirma que la convalidación esté garantizada, solo la "posibilidad".
  - Decisiones propias, sin validar: "vigentes 2026" se lee como hasta el 2026-12-31
    (`VIGENCIA_HASTA`); pasado ese día el selector se oculta y queda el plan en cuotas sin
    descuento. Que contado, bono y plan largo no se combinen sale de sus propias condiciones,
    el documento no lo dice con esas palabras. La entrada mínima de $50 se mantiene con el
    bono. El desglose muestra "N de $X" (valor mensual de la cuota), aunque el cliente había
    pedido no mostrar valores por mes; el valor destacado sigue siendo por día o por semana.
    "Pago inicial" pasó a llamarse "Entrada".
- **Una sola fecha en la ficha** (pedido del cliente, 2026-12-08): "Inicio" usa `fechaInicio`
  (inicio del programa o, si falta, de clases), la misma de las tarjetas del área. Elegir la
  del programa y no la de clases fue decisión propia.

- **Cuotas** (`lib/cuotas.ts`): el precio de lista se divide en cuotas mensuales iguales, sin
  intereses, matrícula ni valor de reserva. Opciones: 3, 6, 9, 12… hasta la duración del
  programa. El cliente pidió (2026-12-01) quitar el pago de contado del simulador y mostrar
  el valor por día (por defecto) y por semana, nunca por mes; el número de cuotas se elige
  en una lista arriba a la derecha de la tarjeta y no hay selector de fecha ("calendario"); día y semana son el equivalente de la
  cuota mensual sobre un año de 365 días / 52 semanas (`equivalente`). Después pidió
  quitar el precio de contado también de la ficha y de la portada: **el precio de contado y
  el 25 % de descuento no se muestran en ningún lugar**, aunque siguen en el JSON
  (`precio_contado_usd`, `descuento_contado_pct`). El primer pago por defecto es
  `fecha_inicio_programa` (o la de clases); si ya pasó, hoy. **Pendiente de validar con UNEMI
  el plan de financiamiento real.**
- **Pago inicial** (pedido del cliente, 2026-12-02): para inscribirse se hace un pago inicial
  desde $50 (`PAGO_INICIAL_MINIMO` en `lib/cuotas.ts`), que la persona elige en el simulador.
  Las cuotas reparten el saldo (precio − pago inicial). En la tabla, la fila "Inicial" va con
  la fecha de hoy y el "Pagado" de cada cuota lo incluye. La primera cuota sigue siendo el inicio
  del programa; si ya pasó, un mes después de hoy (antes era hoy, pero hoy se hace el pago
  inicial). El tope (dejar al menos $1 por cuota) es técnico, no de UNEMI. Un valor fuera de
  rango muestra "Entre $50 y $X", se calcula con el valor ajustado y se corrige al salir del
  campo. El botón de WhatsApp no envía el pago inicial.
- **Solo maestrías por iniciar** (pedido del cliente, 2026-12-01): la portada y el panel de
  área ocultan las que ya empezaron según `fecha_inicio_programa` (si viene vacía, la de
  clases) comparada con la fecha del navegador (`yaInicio`/`vigentes` en `lib/programas.ts`,
  hook `components/useHoy.ts`). Sin fecha válida (vacía o el año `0207` de "Relaciones
  Intermacionales") no se oculta. En el servidor no se filtra, para no fijar la fecha del
  build. El mapa y el buscador de la ficha siguen mostrando las 68.
- **Panel de área agrupado por mes** (`agruparPorMes`): orden cronológico con un divisor
  mínimo (mes, año tenue y línea fina); sin fecha van al final en "Fecha por confirmar". La
  fecha "Inicia" de cada tarjeta es la misma que agrupa (`fechaInicio`: programa, o clases).
- **Horas de clase**: se calculan leyendo el texto libre de `horario` (`parseHorario`). Se
  asume que el horario se repite todas las semanas.
- **Horas de estudio** (`lib/estudio.ts`, `NIVELES`): horas diarias por tu cuenta, además de
  las clases — Esencial 1 h, Recomendado 2 h, A fondo 4 h (pedido del cliente, dic. 2026). Es
  una guía, no un dato oficial. Sin horario publicado se asumen 10 h de clase.
- **Jornada de trabajo**: la elige el usuario con cuatro selectores (primer día, último día,
  entrada y salida, cada 30 min entre 05h00 y 23h00) o marca "No trabajo". Si el último día
  es anterior al primero, la jornada cruza el domingo. No se admiten turnos nocturnos.
- **Reparto de la semana**: estudio por tu cuenta solo de lunes a viernes (pedido del cliente,
  dic. 2026); el fin de semana queda libre. Nunca dentro del trabajo (1 h 30 de margen) ni de
  clases (30 min); con trabajo, el hueco va de 07h00 a 22h30 (cabe A fondo con 08h00–17h00).
  Sesiones de 2 h si hay más de un hueco, empezando por el más amplio. En días con clases se
  estudia lo que quepa sin avisar; solo se avisa lo que falta en días sin clases.

## Técnica

- **Logo**: `public/logo.svg` (lo entregó el cliente; es un PNG incrustado en un SVG con aire
  transparente arriba y abajo), vía `components/Logo.tsx`. En la portada va en `.marca`, una
  franja de `--alto-marca` (60 px, 52 px en móvil). En el panel de área y en la ficha va dentro
  de la vista (`.vista-logo`, del mismo alto), encima del botón de volver y alineado con el
  texto (pedido del cliente, dic. 2026): en la ficha, `.ficha-barra-cuerpo` usa el mismo ancho
  y margen que `.ficha-cuerpo`. Por eso `.panel-area` y `.ficha` empiezan en `top: 0`; la fila
  del logo ocupa el lugar que antes dejaba la franja y el texto no se movió.

- Next.js 16 (App Router) + React 19 + TypeScript, CSS plano. Única dependencia extra:
  `d3-interpolate` para la curva del zoom.
- La vista previa del navegador de Claude se lanza desde `../.claude/launch.json`
  (configuración `maestrias-unemi`); hay una copia en `.claude/launch.json` para cuando la
  sesión se abre directamente en `maestrias_unemi/`.
- ESLint trae las reglas de React Compiler: no permite `setState` síncrono dentro de un
  `useEffect` ni `useMemo` con dependencias que puedan mutar.
- **Despliegue en Netlify** (sitio `maestriasunemi`, enlazado a GitHub `RaulGrupoCave/maestriasunemi`,
  rama `main`): `../netlify.toml` fija `base = "maestrias_unemi"` y `publish = "out"`. La app se
  exporta estática (`output: "export"` en `next.config.ts`); por eso se quitaron
  `cacheComponents` y `partialPrefetching`, que activan PPR y no son compatibles con export.
  Sin export, Netlify publicaba la carpeta de build en bruto y el sitio daba 404.
- **Vista previa al compartir el enlace** (pedido del cliente, 2026-12-02): WhatsApp no acepta SVG
  en `og:image`, así que `app/opengraph-image.png` es un PNG de 600×600 generado desde
  `public/logo.svg` (logo centrado sobre blanco; el PNG incrustado en el SVG trae un recuadro
  gris arriba a la derecha que se blanqueó). Es cuadrado a propósito: así WhatsApp lo muestra
  como miniatura a la izquierda del texto (una imagen 1,91:1 sale grande arriba). La URL
  absoluta sale de `metadataBase` en `app/layout.tsx`, con las variables de Netlify (`URL` en
  producción, `DEPLOY_PRIME_URL` en `dev`). WhatsApp guarda en caché la vista previa de cada
  URL: para probar un cambio, comparte el enlace con algo como `?v=2`.
- **Créditos de Netlify** (cuenta en plan Free, revisado el 2026-12-02): 300 créditos al mes, sin
  acumular, y cada deploy de producción exitoso cuesta 15 (≈ 20 deploys al mes). Si se agotan,
  todos los sitios de la cuenta quedan pausados hasta el siguiente ciclo. Los builds fallidos, los
  rollbacks y los branch deploys no cuestan (las visitas sí: 20 créditos/GB y 2 por 10 000
  peticiones; una visita completa pesa ≈ 0,9 MB). Para no gastarlos:
  - Se trabaja en la rama `dev`. Netlify tiene `allowed_branches: ["main", "dev"]` (activado el
    2026-12-02 a pedido del usuario), así que cada push a `dev` publica un branch deploy gratis en
    `https://dev--maestriasunemi.netlify.app`, que es la URL que revisa el equipo desde fuera.
    Cuando lo aprueban, se fusiona `dev` en `main`: un solo deploy de producción.
  - `ignore` en `../netlify.toml` cancela el build si el commit solo cambia `*.md`, `.claude/`,
    `.vscode/` o archivos fuera de `maestrias_unemi/` (por ejemplo `../datos/` antes de `npm run datos`).
  - `[skip netlify]` en el mensaje del commit salta el build de ese push.
  - No usar "Stop builds" + `netlify deploy --prod`: el deploy desde la CLI también cuesta 15.
