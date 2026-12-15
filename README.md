# 🦸 Runki

Juego para que los niños cumplan sus rutinas diarias (bañarse, comer, lavarse los dientes, tarea…) como misiones.

**Jugar:** https://leonardopablo1992.github.io/rutine-kids-game/

## Qué incluye
- **Avatar por bloques** creado desde cero (piel, cara, pelo, ropa, accesorios). Piezas nuevas se desbloquean al subir de nivel.
- **7 mundos:** Jurásico, Carreras, Monstruos, Zombies, Princesas, Unicornios y Sirenas.
- **Estilos listos** de avatar (Princesa, Unicornio, Sirena, Deportista, Exploradora, Dino, Piloto, Héroe) con coletas, trenzas, chongo, moño, tiara, falda, vestido, bolsita y varita mágica.
- **Cronómetro por misión:** los papás definen los minutos. Si el tiempo se acaba, el monstruo crece, gana y quita la mitad de los puntos de la misión. Si el niño termina a tiempo, pelea contra el monstruo.
- **100 puntos por día**, repartidos según la importancia (★ a ★★★) de cada misión.
- **Aprobación de papá o mamá:** los puntos solo cuentan cuando un adulto aprueba la misión (PIN, al inicio `1234`).
- **7 niveles:** Novato, Aprendiz, Explorador, Valiente, Campeón, Súper héroe y Leyenda.
- **Semana de 7 días con fecha:** racha diaria, cofre semanal (máx. 700 ⭐) y premio que deciden los papás. A partir del día 7 se puede reiniciar la semana (los niveles se conservan).
- **Los papás ajustan el tiempo** en el panel (−5 / −1 / +1 / +5 min) o durante una misión en curso ("🔒 Papás: ajustar tiempo").
- **Guardado en Supabase** para usar el mismo juego en varios celulares (el del niño y el de los papás).

## Ponerlo en la pantalla de inicio del iPhone
1. Abre el enlace en **Safari** (en iPhone tiene que ser Safari).
2. Toca el botón **Compartir** (cuadrito con flecha hacia arriba).
3. Elige **Agregar a pantalla de inicio** → **Agregar**.
4. Ábrelo desde el ícono: se ve como una app a pantalla completa y funciona sin internet.

## Conectar Supabase (una sola vez)
1. Crea un proyecto gratis en https://supabase.com.
2. En el proyecto: **SQL Editor → New query**, pega el contenido de [`supabase.sql`](supabase.sql) y presiona **Run**.
3. En **Project Settings → API** copia la **Project URL** y la **anon public key**.
4. En el juego: **🔒 Papás → ☁️ Nube**, pega la URL y la key, elige un **código de familia** (ej. `torres`) y una **contraseña de familia** (mín. 6), y toca **Conectar**.
5. En cada celular de la familia usa el mismo código y contraseña.

Opcional: pon la URL y la anon key en [`config.js`](config.js) para que ya vengan llenas en todos los celulares (la anon key es pública por diseño; los datos se protegen con el código y la contraseña de la familia).

## Estructura
| Archivo | Qué hace |
|---|---|
| `index.html` | Página principal y ajustes de app para iPhone |
| `app.js` | Toda la lógica del juego |
| `styles.css` | Estilos |
| `config.js` | URL y anon key de Supabase (opcional) |
| `supabase.sql` | Tabla y funciones de la base de datos |
| `manifest.webmanifest`, `sw.js`, `icons/` | App instalable y funcionamiento sin internet |

## Hacer cambios gastando pocos créditos
- Las misiones, tiempos, premios y PIN se cambian desde el panel de papás, sin tocar código.
- Para cambios de código, pide solo la parte que cambia (por ejemplo "en `app.js`, agrega un tema Espacio a `THEMES`").
- Después de cambiar archivos, sube la versión en `sw.js` (`VERSION`) para que los celulares se actualicen.
