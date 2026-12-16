# 🧩 Runix

Juego para que los niños cumplan sus rutinas diarias (bañarse, comer, lavarse los dientes, tarea…) como misiones.

**Jugar:** https://leonardopablo1992.github.io/rutine-kids-game/

Logo: cubo tipo Rubik (cuadrícula 3×3) con una **X** arriba a la izquierda, un **+** en el centro y un **reloj de manecillas** abajo a la derecha.

Nube: proyecto de Supabase **runix** (`noytllrmdnstmnsoimfs`), tabla `runix_juegos`.

## Qué incluye
- **Avatar por bloques** creado desde cero (piel, cara, pelo, ropa, accesorios). Piezas nuevas se desbloquean al subir de nivel.
- **7 mundos:** Jurásico, Carreras, Monstruos, Zombies, Princesas, Unicornios y Sirenas.
- **Estilos listos** de avatar (Princesa, Unicornio, Sirena, Deportista, Exploradora, Dino, Piloto, Héroe) con coletas, trenzas, chongo, moño, tiara, falda, vestido, bolsita y varita mágica.
- **Cronómetro por misión:** los papás definen los minutos. Si el tiempo se acaba, el monstruo crece, gana y quita la mitad de los puntos de la misión. Si el niño termina a tiempo, pelea contra el monstruo.
- **100 monedas por día**, repartidos según la importancia (★ a ★★★) de cada misión.
- **Aprobación de papá o mamá:** los puntos solo cuentan cuando un adulto aprueba la misión (PIN, al inicio `1234`).
- **4 niveles con medallas:** 🥉 Bronce, 🥈 Plata, 🥇 Oro y 💎 Platino. Se sube un nivel cada semana en la que el niño junta el máximo de monedas (100 por cada día con tareas).
- **Poderes y transformaciones** (gratis, solo se ganan subiendo de nivel):
  - 2 poderes al empezar y 2 más en cada nivel: 🥉 Escudo y Tenis turbo · 🥈 Rayo congelador e Imán · 🥇 Jetpack y Burbuja encogedora · 💎 Súper rayo y Dragoncito.
  - En cada misión se usa cada poder una vez; son para divertirse y no cambian las monedas.
  - Transformaciones: 🥈 Robot · 🥇 Súper héroe · 💎 Guerrero de cristal. Se eligen en "Mis poderes" o en el editor de avatar.
- **Notificaciones push** (iPhone con iOS 16.4+, abriendo Runix desde la pantalla de inicio):
  - Niño: aviso a la hora de cada tarea, "te quedan 2 min" y "se acabó el tiempo", y "misión aprobada".
  - Papás: misión terminada por aprobar, premio cambiado con monedas y fin de semana (día 7, 7 pm). Número en el ícono con lo pendiente.
  - Se activan en 🔒 Papás → 🔔 Avisos en este celular, o con el botón 🔔 Avisos del niño.
  - Servidor: función `supabase/functions/runix-push` + `supabase/notificaciones.sql` (tablas, permisos y tarea programada cada minuto). Las claves VAPID las genera la función y se guardan en la base.
- **Cofre del tesoro:** en Premios se ve un cofre que se llena de monedas según lo que el niño ha juntado.
- **Esquivar al villano:** durante la misión el villano de cada mundo le lanza cosas al avatar (rocas, llantas, manzanas, medusas…) y el avatar salta o se agacha; mientras más crece el villano, más seguido lanza.
- **Celebración al ganar:** fuegos artificiales, contador de monedas ganadas y monedas que vuelan al cofre.
- **Monedas doradas** propias del juego (se ven igual en todos los celulares).
- **Usar monedas:** el niño toca **Usar monedas**, elige uno de los premios que crearon papá o mamá y lo cambia; las monedas se descuentan y los papás marcan **Entregado** (o **Devolver monedas**).
- **Premios y cofre:** los papás crean premios con ícono, nombre y monedas (rueda), y para qué hijo. Las monedas que no se usan se guardan en la cofre para **premios grandes** (más de 700 🪙, varias semanas). El niño marca una **meta**, pide el premio cuando le alcanza y papá o mamá lo entregan; al entregarlo se descuentan las monedas (el nivel no baja).
- **Deslizar para eliminar:** en el panel de papás, desliza una tarea o premio a la izquierda y toca **Eliminar** (con opción de deshacer).
- **Semana de 7 días con fecha:** racha diaria, cofre semanal (máx. 700 🪙) y premio que deciden los papás. A partir del día 7 se puede reiniciar la semana (los niveles se conservan).
- **Los papás ajustan el tiempo** en el panel (−5 / −1 / +1 / +5 min) o durante una misión en curso ("🔒 Papás: ajustar tiempo").
- **Cuenta de papá o mamá** con correo, contraseña y verificación por correo (Supabase Auth). Se puede recuperar la contraseña.
- **Tareas con horario:** los papás crean tareas con hora, días de la semana, tiempo, importancia y para qué hijo.
- **Selector tipo rueda** (se desliza arriba y abajo) para la hora, los minutos y el tiempo de cada misión.
- **Gráficos vectoriales** (nítidos en cualquier resolución): avatar con sombreado 3D, paisajes animados por mundo y tipografía de juego (Fredoka, licencia OFL).

## Ponerlo en la pantalla de inicio del iPhone
1. Abre el enlace en **Safari** (en iPhone tiene que ser Safari).
2. Toca el botón **Compartir** (cuadrito con flecha hacia arriba).
3. Elige **Agregar a pantalla de inicio** → **Agregar**.
4. Ábrelo desde el ícono: se ve como una app a pantalla completa y funciona sin internet.

## Cuentas de papás y nube (Supabase) — una sola vez
1. Crea un proyecto gratis en https://supabase.com.
2. **SQL Editor → New query**: pega el contenido de [`supabase.sql`](supabase.sql) y presiona **Run**.
3. **Authentication → URL Configuration**:
   - **Site URL:** `https://leonardopablo1992.github.io/rutine-kids-game/`
   - **Redirect URLs:** agrega la misma dirección.
4. **Authentication → Sign In / Providers → Email**: deja activado **Confirm email** (así se verifica el correo).
5. **Project Settings → API**: copia la **Project URL** y la **anon public key** y pégalas en [`config.js`](config.js).
6. En el juego: **Crear cuenta nueva** → llega un correo → toca el enlace → regresa e **inicia sesión**. Con la misma cuenta se abre el juego en cualquier celular, tablet o computadora.

> En iPhone, la app instalada en la pantalla de inicio guarda su sesión aparte de Safari: después de confirmar el correo, abre la app e inicia sesión ahí.

Opcional: en **Authentication → Emails** puedes traducir al español los correos de confirmación y de recuperar contraseña.

## Estructura
| Archivo | Qué hace |
|---|---|
| `index.html` | Página principal y ajustes de app para iPhone |
| `app.js` | Toda la lógica del juego |
| `styles.css` | Estilos |
| `config.js` | URL y anon key de Supabase |
| `vendor/supabase.js` | Cliente oficial de Supabase (v2) |
| `fonts/` | Tipografía Fredoka |
| `supabase.sql` | Tabla `runix_juegos` con reglas RLS por cuenta |
| `manifest.webmanifest`, `sw.js`, `icons/` | App instalable y funcionamiento sin internet |

## Hacer cambios gastando pocos créditos
- Las misiones, tiempos, premios y PIN se cambian desde el panel de papás, sin tocar código.
- Para cambios de código, pide solo la parte que cambia (por ejemplo "en `app.js`, agrega un tema Espacio a `THEMES`").
- Después de cambiar archivos, sube la versión en `sw.js` (`VERSION`) para que los celulares se actualicen.
