# Cambios de la web

Lo más reciente, primero. Los de la API están en el [registro de Gestor-Personal-Back](https://github.com/diegoesp10/Gestor-Personal-Back/blob/main/CHANGELOG.md).

## 2027-01-01

### Añadido

- Entrada con Face ID, la huella o el código del dispositivo, sin escribir la contraseña. Se propone al entrar.
- «Tu cuenta», al pulsar las iniciales del usuario: los dispositivos que entran sin contraseña y el cierre de la sesión.
- App instalable en el iPhone, Android y el ordenador, con su icono, su pantalla de arranque y una página propia cuando no hay conexión o el servidor está apagado.
- En la app del iPhone, los tickets y el CSV se abren con la hoja de compartir, para verlos, guardarlos o enviarlos.
- Los datos se actualizan al volver a la web o a la app después de un rato.
- Espacio de entrenamientos: gimnasio, fútbol, carrera con importación de GPX, y peso y medidas.
- Tarjetas de débito o crédito. Lo pagado con crédito se cobra junto, y en cada tarjeta se elige hasta qué día se acumula y qué día se cobra.
- Tipos de ingreso que crea, cambia y elimina el usuario.
- Panel de filtros por fechas, franja de importes, categoría o tipo y cuenta.
- Calendario en los filtros de fecha: se abre al pulsar en cualquier parte del campo, y también se puede escribir la fecha.
- Menús para las categorías de serie que no tienen sección.
- Icono de la web.

### Cambiado

- Los gastos llevan − y los ingresos + en todas las áreas.
- Los últimos movimientos son los más recientes por fecha, sean del tipo que sean, y al pulsarlos llevan a su fila.
- La ventana de una sesión mide lo mismo en gimnasio, fútbol y carrera.
- En el móvil, cerrar la sesión está en «Tu cuenta».
- La API recibe el dominio de cada petición, que tiene que estar en su `AllowedHosts`.
- En pantallas táctiles, los campos ya no amplían la página al tocarlos.
- El código y las fuentes se guardan en el navegador, así que la web abre antes.

### Corregido

- La entrada pedía los datos antes de haber sesión y llenaba la consola de errores 401. Ahora solo pregunta si la hay.
- El fondo de la entrada dejaba huecos claros junto a la muesca, en la barra de desplazamiento y mientras se abría la web. Ocupa toda la ventana.
- «Entrar con Face ID» salía sin haberlo activado, y el iPhone acababa pidiendo un QR. Hasta entonces, la entrada explica cómo activarlo.
- Activar Face ID en un dispositivo que ya tenía la llave, como al pasar de Safari a la app, daba un error.
- En los móviles más estrechos, la cabecera se salía de la pantalla.
- La política de seguridad bloqueaba el script que añade Cloudflare.

## 2026-12-14

### Añadido

- Áreas de cuentas, ingresos y comparador, adaptadas al móvil.
- Sección de gasolina, con el ahorro y el saldo de Waylet.
- Menús propios en gastos e ingresos.
- Tablas con búsqueda, fechas, orden por cabecera y páginas.
- Dominio público configurable con `APP_DOMAIN`.

### Cambiado

- Las gráficas muestran solo el periodo elegido.
- Los formularios enseñan el motivo cuando la API rechaza un dato.

## 2026-12-12

### Añadido

- Web de gastos personales, con alta y edición en la misma tabla.
- Página `/crearusuario`, protegida por una pregunta.
- Tarjetas, secciones Comida y Otros gastos, y agrupación por día, mes o año.
- Gastos propios y compartidos, y total por tarjeta o cuenta.
