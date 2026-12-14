# GestorPersonal · Web

Web de gastos personales con React 19, Vite 8, Tailwind CSS 4 y Radix UI. Necesita la API de [Gestor-Personal-Back](https://github.com/diegoesp10/Gestor-Personal-Back).

## Desarrollo

Necesitas Node 24 y pnpm. Con la API en marcha en http://localhost:5190:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Abre http://localhost:5173. Vite redirige `/api` al backend.

Los usuarios se crean en `/crearusuario`, tras responder a una pregunta. En Docker solo funciona desde `localhost`: Caddy lo bloquea por el dominio. La respuesta se configura en la API.

Los movimientos y la gráfica se pueden agrupar por día, mes o año. Las gráficas enseñan solo el año y el mes elegidos. Un gasto se puede marcar como compartido para filtrarlo o buscarlo con `#compartidos`; siempre cuenta entero.

Todo el dinero pasa por una cuenta: un banco, el efectivo o un monedero. En el área Cuentas se crean, se les pone saldo y se les asocian tarjetas, de las que solo se guardan un nombre y las cuatro últimas cifras. Los gastos e ingresos se pueden filtrar por cuenta en todas las áreas. Pasar dinero de una cuenta propia a otra es una transferencia: cambia los saldos, pero no cuenta como ingreso ni gasto.

- `pnpm test`: pruebas de los cálculos.
- `pnpm build`: versión final en `dist`.

## Estructura

- `src/App.jsx`: estado general, filtros y navegación.
- `src/sources.js`: reparto por concepto, común a gastos e ingresos.
- `src/components`: acceso, desplegables y gráficos.
- `src/style.css` y `src/theme.js`: tema visual. El primero tiene los colores de la interfaz; el segundo, los de las gráficas y los iconos.
- `src/series.js`: series por tipo de las gráficas apiladas.
- `src/accounts`: área Cuentas, con los saldos, las tarjetas asociadas y los movimientos de cada una, y las formas de pago que usan las demás áreas.
- `src/income`: área de ingresos, aparte de los gastos, con su menú, sus gráficos y su tabla.
- `src/compare`: comparador de ingresos y gastos, mes a mes y año a año.
- `src/menus`: menús que crea el usuario en gastos e ingresos, con nombre e icono. Cada uno muestra los movimientos de su categoría.
- `src/search`: buscador de las tablas por palabra, importe, fecha o `#tipo`, entre fechas y con orden al pulsar las cabeceras. El servidor filtra y pagina; las gráficas sí cargan todos los datos.
- `src/fuel`: sección Gasolina, con el ahorro y el saldo generado con Waylet. La gasolina se lleva aparte y no suma en los demás totales.
- `src/ledger`: tabla de gastos con alta y edición en línea.
- `src/finance.js`: cálculos, fechas y exportación a CSV.

El `Dockerfile` sirve la web con Caddy. Espera la API en `backend:8080`. Para usar un dominio propio, indícalo en la variable `APP_DOMAIN`.
