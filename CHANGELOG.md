# Cambios

Todas las versiones de Racha. La más nueva arriba.

## 3.12.3 — Enero 2027

- Arreglo: desde el detalle de un día (calendario), "Agregar otra actividad" y el lápiz de editar abrían la carga y se cerraba sola al instante. El mismo arreglo cubre pasar del perfil de alguien a la galería.
- Detalle del día: quienes no se movieron van en un solo renglón con sus caritas (antes una tarjeta grande por persona). Reacciones más chicas.
- Calendario: como mucho 2 lugares por día (una cara + "+N"), sin coronas, para que no se pisen.
- Logros: el puntito solo aparece si podés reclamar algo (los comodines topean en 6) y se apaga al entrar a Logros hasta que haya un regalo nuevo.
- Barra de abajo: menos espacio vacío debajo en iPhone.
- Arriba: "TU RACHA · grupo" pasa a un renglón finito (🔥 Team Fitness).

## 3.12.2 — Diciembre 2026

- Calendario: las dos tarjetas de explicación del final se reemplazan por una línea arriba, bajo el mes ("Tocá un día para ver el detalle"), con una ⓘ que explica que varias actividades en un día cuentan una vez.
- Peso: la fecha queda centrada en su caja en iPhone.
- Ranking: "Esta semana" y "Rachas personales" son desplegables (la primera abierta, la segunda cerrada; se recuerda cómo los dejaste). Cerrados muestran un resumen: "Vas 1° de 4" y "Tu récord: 21 días".

## 3.12.1 — Diciembre 2026

**Arreglos de lo que se veía en el celu:**
- Perfil › Yo: el propósito ya no queda pegado a los comodines; "Editar" pasa a un lápiz y la tarjeta de comodines es más chica.
- Grupo › Desafíos: la tarjeta del desafío es mucho más compacta (emoji, nombre, fechas y descripción) y la tabla de puntos también.
- Grupo › Ranking: filas más chicas y "Rachas personales" compacto.
- Peso: la fecha ya no se sale de la pantalla en iPhone.
- Fotos de perfil: se achican al subirlas (400 px) y se muestran recién cuando cargaron enteras.
- Pestaña Logros: un puntito en vez del número.

## 3.12.0 — Diciembre 2026

**Más prolija (sin funciones nuevas):**
- Inicio: las caras del grupo ya no se pisan; quien llegó a su meta lleva un tilde verde (antes era un anillo que se cortaba).
- Inicio: "Esta semana" más compacto; "Empujar 👊" es un botoncito al lado de cada persona.
- Inicio: tu meta se pone verde cuando la cumplís.
- Mascota: el dibujo se ve más grande y "Cambiar" pasa a un lápiz.
- Perfil › Cuenta: mucho menos scroll. Grupo en una tarjeta chica (código, "Invitar" con el menú de compartir del celu, "Otro grupo", engranaje para administrar); Tema, Avisos (plegados), sugerencias, novedades y cerrar sesión como renglones.
- Perfil: la pestaña "Perfil" ahora se llama "Yo", y el lápiz solo aparece ahí.
- Barra de abajo: un puntito en vez de números.
- Tarjetas con menos relleno y títulos más chicos y parejos.
- Botones secundarios con un solo estilo.
- Deslizar con el dedo cambia de pestaña (Inicio, Grupo, Progreso y Perfil).
- Arriba de todo (iPhone): fondo sólido detrás de la hora y la batería, sin contenido borroso por debajo.
- Cargar un día que no es hoy también vibra (Android).
- Si el celu tiene "Reducir movimiento", no hay animaciones ni festejos animados.

## 3.11.0 — Diciembre 2026

**Más fácil de usar (sin funciones nuevas):**
- Cargar: "Hoy · Ayer" arriba (sin ir al calendario; si ayer gasta comodín, lo avisa ahí).
- Cargar: "Lo mismo que la última vez" guarda en un toque.
- Cargar: buscador en "Más deportes".
- Movimientos: en tus actividades, "Editar o borrar" directo.
- Avisos: se ofrecen justo después de cargar tu actividad (una sola vez), en vez de esconderlos en Perfil.
- Instalar la app: se ofrece recién desde el segundo día que entrás.
- La app recuerda en qué pestaña estabas (Inicio, Grupo, Progreso y Perfil).
- Abre más rápido: si la sesión guardada sigue vigente, entra al toque y la renueva por detrás.

## 3.10.0 — Diciembre 2026

**Pulido de usabilidad (sin funciones nuevas):**
- Errores claros al cargar: dicen el motivo (comodines, día pasado, grupo) y, si es algo raro, botón "Avisarnos" que manda el detalle por el buzón de sugerencias.
- Inicio: la tarjeta "Esta semana" ya no repite tu fila (está en "Tu meta") y dice "Nadie llegó a su meta todavía" / "¡Todos llegaron!".
- Recién llegados: "Ya podés cargar. Tu racha arranca el lunes" (antes parecía que no se podía cargar).
- Mascota: "Faltan N entrenamientos del grupo para que crezca".
- Cargar actividad: el botón queda fijo abajo aunque abras los detalles.
- El botón "atrás" del celu cierra la ventana abierta (carga, perfil, día, galería, etc.) en vez de salir de la app.
- Pantallas vacías con acción: "Todavía nadie cargó nada · ¿Arrancás vos?" con botón para cargar.
- Mejor contraste en textos chiquitos (claro y oscuro).
- Un solo verbo: "cargar" en vez de sumar/registrar.

## 3.9.0 — Diciembre 2026

Requiere correr `supabase/migrations/20261227180000_mas_logros.sql`.

- 🏅 **29 logros nuevos** (de 36 a 65), cada uno con su regalo según la dificultad:
  - Deportes: Picadito y Crack del barrio (fútbol), Al agua y Pez (natación), Respirá y Zen total (yoga/pilates), Revés y Match point (pádel/tenis), Puro core y Peso pluma (funcional/calistenia), Guantes puestos (boxeo), Pista abierta (baile), Hasta la cima (escalada).
  - Variedad: Todoterreno (3 deportes), Explorador (5), Mil caras (8).
  - Horarios y días: Madrugador (10 antes de las 8), Búho (10 después de las 21), Ni el domingo (10 domingos), Semana completa (7 de 7).
  - Duración: Maratónico (2 h) y Ultra (3 h).
  - Con el grupo: Buena onda (25 reacciones dadas), Comentarista (10 comentarios), Inspirador (50 reacciones recibidas), Fotógrafo (10 fotos).
  - Fechas: Año nuevo, vida nueva (1/1), Navidad activa (25/12), Arranque con todo (12 días en enero).

## 3.8.0 — Diciembre 2026

Requiere correr `supabase/migrations/20261227120000_mascota_pausa_proposito.sql` y actualizar la función `send-scheduled-notifications`.

- 🦭 **Mascota del grupo:** cada grupo elige entre Saturnino (elefante marino), Carpi (carpincho), Yagua (yaguareté) o Pingo (pingüino de Magallanes) y le pone nombre. Vive en Inicio › Semana, crece (cría → joven → adulto) con cada día que alguien se mueve, cambia de ánimo según cómo viene el grupo (dormido, triste, contento, eufórico) y te habla si la tocás. Festejo cuando crece. Ilustraciones propias en SVG.
- 🏖️ **Modo pausa:** vacaciones o lesión, hasta 14 días seguidos y 30 por año (Perfil › Meta). La racha no se corta, no hay aviso de racha en peligro ni recordatorios, y en el ranking aparecés al final con tu cartelito.
- ✍️ **Propósito 2027:** una frase en Perfil; el grupo la ve en tu perfil y te alienta con 💪 (te llega un aviso). En enero, si no lo escribiste, aparece una tira en Inicio.

## 3.7.0 — Diciembre 2026

- 👥 **Cargar en varios grupos:** al sumar la actividad de hoy aparece "También cargar en" con tus otros grupos (y "Todos"). Recuerda la última elección. Solo para hoy (un día pasado gastaría un comodín por grupo).
- La foto se comparte entre los grupos: si borrás la actividad en uno, la foto sigue en los demás.
- Opcional: `supabase/migrations/20261226120000_aviso_sin_duplicados.sql` para que quien está en varios de esos grupos reciba un solo aviso.

## 3.6.0 — Diciembre 2026

**Menos estímulo, más claro:**
- Progreso › Números: un bloque por vez (Resumen · Gráfico · Año · Grupo). Racha Wrapped como tira finita, solo en diciembre y enero (también en Inicio).
- Grupo › Desafíos: arriba solo el desafío y cómo va cada uno; reglas y premio en "Ver reglas y premio". "Armá un desafío" es un botón chico, el historial de torneos queda plegado (y no aparece si está vacío) y se sacó "¿Qué se sortea?".
- Movimientos: cada actividad en una línea (quién, qué, cuánto, 📷/reacciones/comentarios); al tocarla se ve la foto, la nota, las reacciones y para comentar.
- Inicio › Semana: primero tu meta (más compacta), después el grupo plegado; se sacó el mensaje final.
- Peso: historial plegado.
- Festejo al cargar: fueguito grande con "¡Día sumado!" y chispas, más corto (menos de 1 segundo).

## 3.5.0 — Diciembre 2026

**Avisos del grupo** (requiere correr `supabase/migrations/20261219120000_avisos_del_grupo.sql` y actualizar la función `send-scheduled-notifications`):
- 🔔 Push cuando alguien del grupo se mueve (máximo 2 por día, juntos en uno solo si son varios, nunca de noche).
- 🔔 Push cuando te reaccionan, te comentan o te mandan un empujoncito.
- 🔔 Push cuando alguien se suma a tu grupo.
- Cada uno los apaga en Perfil › Cuenta › Avisarme.
- Un solo recordatorio del día; el de la noche ahora es solo "tu racha está en peligro" (si ya cargaste, no llega).

**Más simple:**
- Inicio: 2 pestañas (Semana y Movimientos). Novedades pasa a una campanita arriba.
- Grupo: Torneo y "Armá un desafío" juntos en la pestaña Desafíos; Ranking queda limpio.
- Perfil: 3 pestañas (Perfil, Meta, Cuenta). Comodines va en Perfil y Grupos en Cuenta.
- Comodines aparecen recién después de tu primera semana.
- Logros sin páginas: regalos y conseguidos arriba, los que faltan plegados.
- "Qué hay de nuevo" ya no tapa la pantalla: puntito en Perfil y botón en Cuenta.
- Menos textos explicativos.

## 3.4.0 — Diciembre 2026

- 🌙 **Modo oscuro:** en Perfil › Cuenta › Tema elegís Claro, Oscuro o Automático (sigue al celu). Se recuerda en cada dispositivo y no hay parpadeo blanco al abrir.

- Sumar actividad: el número de minutos queda alineado con "min" (en el celu se veía chico y más abajo).
- Grupo: "Armá un desafío" ya no queda pegado al ranking y tiene el mismo ancho.
- Pestañas con más de 3 opciones: el numerito (por ejemplo en Logros) ya no sale cortado.

## 3.3.0 — Noviembre 2026

- ⚖️ **Peso privado:** nueva pestaña Peso en Progreso. Cargás tu peso con la fecha, ves el último, la diferencia con hace un mes y desde el inicio, un gráfico de 90 días y el historial (se puede borrar).
- Es 100% privado: la base solo deja ver y cambiar tus propios registros. No aparece en el grupo, ranking ni feed.
- Requiere correr `supabase/migrations/20261130120000_peso_privado.sql`.

## 3.2.0 — Noviembre 2026

- 🗂️ **Inicio con pestañas:** Semana · Hoy · Movimientos · Novedades. Cada sección se ve sola y abierta.
- 🗂️ **Perfil con pestañas:** Perfil · Meta · Comodines · Grupos · Cuenta.
- "Últimos movimientos" muestra 1 y "Ver más" despliega el resto.
- El menú de pestañas se desliza de costado cuando son más de 3.

## 3.1.0 — Noviembre 2026

- 🚫 **Sin racha del grupo:** se saca el objetivo en común ("Semana en juego", semanas salvadas/cortadas). Cada uno tiene su meta y su racha.
- 📋 **Inicio más corto, todo plegable:**
  - "Esta semana": cuántos llegaron a su meta y sus avatares; se abre para ver a cada uno (y mandar empujones).
  - "Hoy": quién se movió; se abre para ver el detalle.
  - "Últimos movimientos": se ven 3 y "Ver más".
- Grupo queda con Ranking y Torneo (se saca el historial de semanas salvadas).

No hay que correr nada en la base.

## 3.0.0 — Noviembre 2026

Rediseño a partir del feedback de un usuario: menos información a la vista, más simple.

- 🧭 **Navegación nueva:** Inicio · Grupo · ➕ · Progreso · Perfil.
  - **Grupo:** ranking (con los desafíos), torneo e historial del grupo.
  - **Progreso:** calendario, logros y números (tus estadísticas, gráfico, mapa del año, resumen).
  - **Perfil:** vos, tu meta, comodines, grupos y cuenta.
  - Los comodines se ven siempre arriba (🃏 3).
- ➕ **Cargar en 2 toques:** viene elegido lo de la última vez; 6 deportes a mano y "Más deportes"; duración en atajos; foto, ánimo y nota en "Agregar detalles".
- 🔠 **Escala de texto:** 5 tamaños (12/14/16/20/32), nada por debajo de 12 px, negrita fuerte solo en títulos y números, grises con más contraste.
- ✂️ **Menos explicaciones:** las reglas quedan detrás de una ⓘ; textos de ayuda fijos eliminados o acortados.
- 🔔 **Un aviso a la vez en Inicio:** racha en peligro > Wrapped > instalar la app.

No hay que correr nada en la base.

## 2.10.0 — Noviembre 2026

### Sugerir o reportar algo

- 💬 En el perfil, cualquiera puede mandar una idea o avisar de un problema. Le llega al admin en su panel, con nombre y versión de la app. Hasta 10 por persona por día.

### Panel de admin (solo para el admin)

- 📊 En el perfil, botón "Panel de admin", visible solo para las cuentas en `app_admins`.
- Quién la usa: personas que abrieron la app hoy, en 7 y en 30 días (y cuántas entrenaron), usuarios totales y nuevos, grupos activos y actividades.
- Gráfico de los últimos 30 días: abrieron, entrenaron o registros nuevos.
- ¿Vuelven?: de los que se registraron cada semana, cuántos volvieron 1, 2 y 4 semanas después.
- Sugerencias: las sin leer primero, con "Marcar leída".
- Usuarios: buscador, filtros "Activos" y "Dormidos", última vez que abrieron la app y que entrenaron.
- La app anota una vez cada 15 minutos que la abriste (una fila por persona y por día). Se empieza a contar con esta versión.

### Base de datos

Correr en Supabase → SQL Editor:

1. `supabase/migrations/20261126120000_panel_admin.sql`
2. Sumarse como admin (ver el final de ese archivo).

## 2.9.0 — Noviembre 2026

### Deportes propios

- ⚡ Al elegir "Otra" podés crear tu deporte con nombre y emoji (Crossfit, Surf, Remo…). Queda guardado y aparece en la lista la próxima vez.
- Se ve con su nombre en todos lados: inicio, día, perfil, Wrapped, resumen semanal y estadísticas.
- En la base se guarda como "Otra" + nombre y emoji, así no se toca la lista de deportes ni los logros.
- Si escribís a mano uno que ya existe ("gym"), se usa el de la lista.

### Racha en peligro

- 🔥 Desde las 18, si todavía no cargaste nada hoy y venías con racha (o si sin entrenar hoy ya no llegás a tu meta semanal), aparece un cartel en Inicio con cuenta regresiva hasta la medianoche y un botón para cargar al toque.
- "Más tarde" lo esconde hasta el día siguiente. Todo dentro de la app.

### Tu progreso

- 📈 En el perfil, barras por semana de los últimos 3 meses en minutos o en días, con promedio, tu meta y la tendencia contra el mes anterior. Tocás una barra para ver esa semana.

### Base de datos

Correr en Supabase → SQL Editor:

1. `supabase/migrations/20261125220000_deportes_propios.sql`

Si no se corre, la app anda igual y "Otra" funciona como antes.

## 2.8.0 — Noviembre 2026

### Tu semana en 10 segundos

- ⚡ Una vez por semana, al abrir la app, un resumen en historias de la semana que pasó: días (y si cumpliste la meta), minutos, comparación con la semana anterior, tu mejor día, cómo te sentiste, cuántos del grupo cumplieron y quién más se movió.
- Al final, botón para compartir la imagen en historias.
- Sale si alguien del grupo entrenó la semana pasada. No sale a quien recién se sumó y no entrenó.

### ¿Cómo te sentiste?

- 😫 😐 💪 🔥 Al cargar una actividad podés elegir cómo te sentiste y sumar una nota corta (hasta 140 caracteres). Las dos cosas son opcionales.
- Se ven en el inicio y en el detalle del día. También funciona sin señal.

### Invitar con QR

- 📷 En la gestión del grupo, "Mostrar QR": tu amigo lo escanea con la cámara y entra directo. El comodín por invitar también vale.

### Por dentro

- El marco de historias (barras, tocar para avanzar) ahora es un componente común del Wrapped y del resumen semanal.
- Nueva dependencia: `qrcode` (se baja solo al abrir el QR). Localmente: `npm install`.

### Base de datos

Correr en Supabase → SQL Editor:

1. `supabase/migrations/20261125200000_como_te_sentiste.sql`

Si no se corre, la app anda igual y no muestra "¿Cómo te sentiste?".

## 2.7.0 — Noviembre 2026

### Logros con regalos

- 🎁 Los logros (Rachas → Logros) ahora dan regalos, según la dificultad:
  - **Fáciles** (primera actividad, 3 días, etc.): sin regalo.
  - **Medianos** (21 logros): 1 comodín.
  - **Difíciles** (racha de 30/60/100, 100/180/365 días, 365 actividades, 100/200 horas): 1 comodín + 👑 corona en el grupo por 7 días.
- El regalo se reclama con un botón. Si hay varios, "Todos" los reclama de una.
- Los logros que ya estaban cumplidos también se pueden reclamar.
- Con 6 comodines (el máximo) no se puede reclamar hasta usar alguno: el regalo queda esperando.
- Un numerito naranja en Rachas (barra de abajo) y en la pestaña Logros avisa cuántos hay para reclamar.
- La base verifica cada logro antes de dar el regalo, y cada uno se reclama una sola vez.

### Base de datos

Correr en Supabase → SQL Editor:

1. `supabase/migrations/20261125180000_logros_con_regalos.sql`

Si no se corre, los logros se ven como antes (sin regalos).

## 2.6.1 — Noviembre 2026

- 🔄 **Tirar hacia abajo para actualizar** en Inicio. Sin señal, avisa y se queda con lo guardado.
- ➕ El botón **+** es más chico y flota un poco más arriba: ya no tapa Rachas. La barra respeta la rayita de gestos del iPhone.
- 🔠 Textos de la barra de abajo más grandes (de 9 a 11 px).
- 📱 Recordatorios: el segundo horario ya no se sale de la pantalla en iPhone.

No hay que correr nada en la base.

## 2.6.0 — Noviembre 2026

### Más rápida y liviana

- ⚡ **Abre al toque:** la app guarda en el celu lo último que viste (perfil, grupos, actividades) y lo muestra apenas abrís, mientras trae lo nuevo de fondo.
- 🐛 **Arreglo importante:** Supabase devuelve como máximo 1000 filas por consulta. Cuando un grupo pasaba las 1000 actividades, las **más nuevas** dejaban de aparecer. Ahora se piden de a páginas.
- 📉 El historial de más de 4 meses se trae sin comentarios (lo que más pesa). Los comentarios de un día viejo se cargan cuando lo abrís. Las rachas se siguen calculando con todo el historial.
- 🖼️ Íconos e imágenes optimizados (de ~750 KB a ~300 KB).

### Sin señal

- 📶 **La app abre aunque no haya internet**, con lo último guardado. Con señal débil, entra a los 4 segundos en vez de quedarse "Cargando...".
- Junto con lo de la 2.5.0 (cargar actividades sin señal), ya se puede usar Racha en un subsuelo.

### Diseño

- 👇 **Cerrar ventanas deslizando hacia abajo**, como en Instagram o WhatsApp.
- 🟪 **Mapa de calor del año** en el perfil: un cuadradito por día, más oscuro cuanto más entrenaste. Tocá un día para ver qué hiciste; con las flechas ves años anteriores.

### Base de datos

No hay que correr nada.

## 2.5.0 — Noviembre 2026

### Sin señal

- 📶 Si guardás la actividad del día sin internet (por ejemplo, en un subsuelo), queda guardada en el celu con la marca "Sin señal · se envía sola" y se manda sola cuando vuelve la conexión.
- Recuperar días pasados con comodín sigue necesitando internet.

### Más ágil

- ↩️ **Deshacer:** borrar una actividad o un comentario ya no pregunta "¿Estás seguro?". Se borra al toque y aparece "Deshacer" por 5 segundos.
- 🔥 **Festejo** con fueguitos al cargar la actividad del día, y vibración en Android (también al reaccionar).
- 💀 **Pantallas de carga** con la forma de la app en gris, en vez del cartel "Cargando...".

### Publicaciones

- ✨ **Aviso de versión nueva:** al volver a la app, si hay una publicación nueva aparece un cartel con "Actualizar".
- 🔁 Si alguien tenía la app abierta durante una publicación y entra a una pantalla que cambió, la app se recarga sola en vez de mostrar un error.

### Base de datos

No hay que correr nada.

## 2.4.0 — Noviembre 2026

### Racha Wrapped

- 🎁 **Tu año en Racha**, en formato historias: días entrenados, horas, deporte del año, racha más larga, mejor mes, día favorito, compañero de racha, puesto en el grupo, torneos ganados, fotos y días salvados con comodín. Cierra con una frase que te define.
- 📲 Botón para compartir una imagen en historias de Instagram/WhatsApp.
- En Inicio aparece un banner del 1 de diciembre al 31 de enero. En el perfil está siempre ("hasta ahora").
- Se calcula con los datos del grupo activo: no necesita nada en la base de datos.

### Comodines por constancia

- 🃏 Cada **4 semanas seguidas cumpliendo tu meta semanal** ganás 1 comodín (hasta 6).
- Cuenta si cumplís la meta en cualquiera de tus grupos. Los días recuperados con comodín no suman.
- Al abrir la app el lunes se revisa la semana anterior; si ganaste, aparece un festejo.
- En el perfil, dentro de Comodines, se ve el progreso (x/4 semanas) y cómo vas esta semana.

### Arreglos

- 📱 En el celu la app ya no se agranda al tocar un campo de texto (por ejemplo, al comentar).

### Base de datos

Correr en Supabase → SQL Editor:

1. `supabase/migrations/20261125120000_comodines_por_constancia.sql`

## 2.3.0 — Noviembre 2026

### Torneos

- ⏳ **Arranque automático:** si quien tiene que elegir carta (o preparar el próximo torneo) no lo hace en 48 h, se elige una carta al azar. La rueda de turnos sigue igual.
- 🎴 **Aviso de turno:** al abrir la app, si te toca elegir, aparece una ventana con el tiempo que queda. Una sola vez por torneo.
- 🏆 **Premios reales**, que se reclaman con un botón:
  - 🃏 Un comodín por ganador (hasta 6) — 45%
  - 👑 Corona en el avatar por 7 días — 30%
  - 🏷️ Apodo para alguien del grupo por 7 días (de una lista) — 15%
  - 🎴 Elegís el próximo torneo — 7%
  - 📣 Megáfono: mensaje fijo en el inicio de todos por 24 h (de una lista) — 3%
- Los premios simbólicos de antes quedan desactivados.
- En equipos, cada integrante reclama su premio. "Elegís el próximo" lo usa el primero que reclama, y el otro se lleva un comodín.
- Con 0 puntos no se gana.
- 🗄️ **Vitrina de trofeos** en el perfil de cada integrante, con todos los torneos ganados (también los de antes).
- 🎨 **Pantallas de torneo rediseñadas** con la paleta de la app: campeones, premio, podio y equipos.

### Base de datos

Correr en Supabase → SQL Editor:

1. `supabase/migrations/20261121200000_torneos_premios.sql`

## 2.2.0 — Noviembre 2026

### Nuevo

- 🃏 **Premio por invitar**: el link de invitación lleva tu id. Si alguien nuevo se suma con él y registra su primera actividad, ganás 1 comodín (hasta 6) y te llega una notificación.
- La invitación ya no se pierde si el invitado tiene que confirmar el mail antes de entrar.

### Cambiado

- La recarga mensual de comodines ya no recorta el saldo a 3: si tenés más por premios, los conservás. Con 3 o menos funciona igual que antes.

### Base de datos

Correr en Supabase → SQL Editor:

1. `supabase/migrations/20261121160000_premio_por_invitar.sql`

## 2.1.0 — Noviembre 2026

### Nuevo

- 🏁 **Desafíos con fecha** para todo el grupo ("20 días en diciembre"), con progreso y ranking.
- 🔥 **Festejo de hitos**: al llegar a 7, 14, 30, 50, 100, 150, 200 y 365 días seguidos.
- 📲 **Compartir en historias**: el resumen del mes o del año y los hitos como imagen 1080×1920.
- 📱 **Cartel para instalar la app** (Android) y guía paso a paso para iPhone.
- 🔗 **Vista previa** con imagen y texto al compartir el link por WhatsApp e Instagram.
- Ícono adaptable para Android.

### Base de datos

Correr en Supabase → SQL Editor:

1. `supabase/migrations/20261121120000_desafios.sql`

## 2.0.0 — Noviembre 2026

### Nuevo

- 📸 **Fotos en las actividades.** Opcionales, se comprimen antes de subir. Se ven en el inicio, en el detalle del día y en la galería.
- 💬 **Comentarios** en las actividades, en tiempo real. El dueño de la actividad recibe una notificación.
- 👤 **Perfil de cada integrante**: tocás su avatar y ves racha, récord, semana, mes, actividad favorita, fotos y últimas actividades.
- 🖼️ **Galería del grupo**, con todas las fotos ordenadas por mes.
- 📈 **Resumen mensual y anual** (Rachas → Resumen): días activos, minutos, favorita, mejor racha y ranking del período.
- 🔁 **"Lo mismo que la última vez"**: repetir la última actividad con un toque.
- 🎉 Pantalla de **novedades** que aparece una vez al actualizar.
- La versión de la app se ve al pie de Perfil.

### Mejorado

- Avisos y confirmaciones propios en lugar de los cuadros del navegador (`alert`, `confirm`, `prompt`).
- **Más rápida:** la carga inicial baja de ~604 KB a ~490 KB, porque las pantallas secundarias se descargan cuando hacen falta.
- **Tiempo real más liviano:** una reacción, un comentario o una actividad nueva descargan solo esa actividad, no todo el historial del grupo.

### Para desarrollo

- `RachaApp.tsx` dividido en hooks y componentes (de ~3.200 a ~640 líneas).
- Chequeo automático en GitHub: compila y corre el lint en cada pull request.
- Aviso de errores con Sentry (opcional, con `VITE_SENTRY_DSN`).
- Cambios de base de datos versionados en `supabase/migrations/`.
- README actualizado.

### Base de datos

Correr en orden en Supabase → SQL Editor:

1. `supabase/migrations/20261115120000_fotos_y_comentarios.sql`
2. `supabase/migrations/20261115180000_notificar_comentarios.sql`
