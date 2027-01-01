# GestorPersonal · Web

Web de gastos personales y entrenamientos con React 19, Vite 8, Tailwind CSS 4, Radix UI y DayPicker. Se puede instalar como app en el móvil y en el ordenador. Necesita la API de [Gestor-Personal-Back](https://github.com/diegoesp10/Gestor-Personal-Back).

Los cambios de cada versión están en [CHANGELOG.md](CHANGELOG.md).

## Desarrollo

Necesitas Node 24 y pnpm. Con la API en marcha en http://localhost:5190:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Abre http://localhost:5173. Vite redirige `/api` al backend.

Los usuarios se crean en `/crearusuario`, tras responder a una pregunta. En Docker solo funciona desde `localhost`: Caddy lo bloquea por el dominio. La respuesta se configura en la API.

Los movimientos y la gráfica se pueden agrupar por día, mes o año. Las gráficas enseñan solo el año y el mes elegidos. Un gasto se puede marcar como compartido para filtrarlo o buscarlo con `#compartidos`; siempre cuenta entero.

Todo el dinero pasa por una cuenta: un banco, el efectivo o un monedero. En el área Cuentas se crean, se les pone saldo y se les asocian tarjetas, de las que solo se guardan un nombre, el tipo y las cuatro últimas cifras. Lo pagado con débito resta del saldo al momento; lo pagado con crédito se acumula y resta junto el día de cobro, como «Cobro de tarjeta». Al editar la tarjeta se elige hasta qué día se acumula y qué día se cobra. Los gastos e ingresos se pueden filtrar por cuenta en todas las áreas. Pasar dinero de una cuenta propia a otra es una transferencia: cambia los saldos, pero no cuenta como ingreso ni gasto.

Los entrenamientos son un espacio aparte, que se elige en la cabecera del menú, con sus propias páginas: resumen, gimnasio, fútbol, correr y cuerpo. Una sesión a medio escribir se conserva en el navegador hasta que se añade o se descarta.

- `pnpm test`: pruebas de los cálculos.
- `pnpm build`: versión final en `dist`.
- `pnpm icons`: vuelve a pintar los iconos de la app.

## Instalarla como app

La web tiene que abrirse por HTTPS, o en `localhost` desde el propio equipo.

- **iPhone**: abre la web en Safari, pulsa Compartir, elige «Añadir a pantalla de inicio», deja activado «Abrir como app web» y pulsa «Añadir». Si Compartir no está a la vista, búscalo en el menú de Safari.
- **Android y ordenador**: en Chrome o Edge, pulsa «Instalar como app» en la pantalla de acceso, o el icono de instalar de la barra de direcciones.

La app del iPhone no comparte la sesión con Safari, así que la primera vez hay que entrar. La sesión dura 8 horas sin uso.

### Entrar con Face ID

Tras entrar con la contraseña, la web propone no volver a escribirla en ese dispositivo. Hasta que se activa, la pantalla de entrada solo explica cómo hacerlo. Desde entonces se entra con Face ID, Touch ID, la huella, Windows Hello o el código del dispositivo. La contraseña sigue valiendo. En «Tu cuenta», que se abre al pulsar las iniciales del usuario, se añaden y se quitan dispositivos.

Usa llaves de acceso (passkeys, WebAuthn): el dispositivo reconoce a la persona y manda una firma, así que la cara y la huella no salen de él. En un iPhone se guardan en el llavero de iCloud, que tiene que estar activado, y sirven también en los demás dispositivos de Apple de la misma persona. Cada llave vale solo para el dominio en el que se creó, y en una dirección IP no se pueden usar.

Cómo está hecha:

- `public/manifest.webmanifest`: nombre, colores e iconos.
- `public/sw.js`: service worker. Solo guarda `offline.html` y su icono, que se ven cuando no hay conexión o el servidor no responde. Los datos siempre se piden a la API y no se guardan en el móvil, así que sin conexión no se pueden consultar.
- `public/icons` y `public/splash`: salen de `src/favicon.svg` con `pnpm icons`, que usa Chrome. iOS solo enseña la imagen de arranque si mide lo mismo que la pantalla: para un iPhone nuevo, añade su tamaño en `build/startupImages.js` y repite el comando.
- `src/pwa`: registro del service worker, aviso de instalar, actualización al volver a la app y archivos. En la app del iPhone, los tickets y el CSV se abren con la hoja de compartir: abiertos como en el navegador taparían la app, sin botón para volver.
- `src/style.css`: márgenes `env(safe-area-inset-*)`, para no quedar bajo la hora, la muesca o la barra de inicio.

El service worker no se registra con `pnpm dev`. Para probarlo, usa la imagen de Docker.

## Estructura

- `src/App.jsx`: estado general, filtros y navegación.
- `src/sources.js`: reparto por concepto, común a gastos e ingresos.
- `src/components`: acceso, desplegables y gráficos.
- `src/pwa`: lo propio de la app instalada.
- `src/passkeys`: entrar con Face ID o la huella. `webauthn.js` habla con el navegador; `passkeys.js`, con la API, y recuerda si este navegador ya entra así.
- `src/style.css` y `src/theme.js`: tema visual. El primero tiene los colores de la interfaz; el segundo, los de las gráficas y los iconos.
- `src/series.js`: series por tipo de las gráficas apiladas.
- `src/accounts`: área Cuentas, con los saldos, las tarjetas asociadas y los movimientos de cada una, y las formas de pago que usan las demás áreas.
- `src/income`: área de ingresos, aparte de los gastos, con su menú, sus gráficos, su tabla y los tipos que crea el usuario. Un tipo se crea desde «Tipos» o al elegirlo en un ingreso, no puede repetir otro y, al eliminarlo, sus ingresos pasan al que se elija.
- `src/compare`: comparador de ingresos y gastos, mes a mes y año a año.
- `src/latest`: últimos ingresos y últimos gastos por fecha, común a todas las áreas.
- `src/search/useFocus.js`: ir a un movimiento pulsado en cualquier área. `App.jsx` abre su sección (`sectionOf`), quita los filtros que lo esconderían y la tabla lo localiza, lo deja a la vista y lo marca. Pulsarlo ahí lo edita. Un concepto con varios movimientos los busca en la tabla.
- `src/menus`: menús que crea el usuario en gastos e ingresos, con nombre e icono. Cada uno muestra los movimientos de su categoría, que puede ser una nueva o una que ya existe sin sección propia, como Ropa. En ingresos, el menú y el tipo con el mismo nombre van juntos.
- `src/search`: buscador de las tablas por palabra, importe, fecha o `#tipo`, con orden al pulsar las cabeceras y un panel de filtros por fechas, franja de importes, categoría o tipo y cuenta. Las fechas se eligen en un calendario (`src/components/Calendar.jsx`, con [DayPicker](https://daypicker.dev)) o se escriben. Cada tabla dice qué filtros ofrece (`filterFields` y `movementFields`). El servidor filtra y pagina; las gráficas sí cargan todos los datos.
- `src/fuel`: sección Gasolina, con el ahorro y el saldo generado con Waylet. La gasolina se lleva aparte y no suma en los demás totales.
- `src/ledger`: tabla de gastos con alta y edición en línea.
- `src/training`: espacio de entrenamientos. `TrainingApp.jsx` carga los datos y `pages.jsx` tiene sus páginas; `form.js` pasa una sesión al formulario y del formulario a la API, y `training.js` y `units.js` hacen los cálculos.
  - `gym`: catálogo de ejercicios, series y progreso. Un mismo ejercicio con barra y con mancuernas lleva progresos distintos.
  - `run`: carreras y lectura de archivos GPX en el navegador.
  - `body`: peso y medidas.
- `src/finance.js`: cálculos, fechas, importes y exportación a CSV. Los gastos se guardan en positivo: `spent` los escribe con − y `signed`, los ingresos con +.

El `Dockerfile` sirve la web con Caddy. Espera la API en `backend:8080` y le pasa el dominio de la petición. Para usar uno propio, indícalo en la variable `APP_DOMAIN` y añádelo al `AllowedHosts` de la API.
