# GestorPersonal · Web

Web de gastos personales con React 19, Vite 8, Tailwind CSS 4 y Radix UI. Necesita la API de [Gestor-Personal-Back](https://github.com/diegoesp10/Gestor-Personal-Back).

## Desarrollo

Necesitas Node 24 y pnpm. Con la API en marcha en http://localhost:5190:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Abre http://localhost:5173. Vite redirige `/api` al backend.

Los usuarios se crean en `/crearusuario`, tras responder a una pregunta. La respuesta se configura en la API.

Los movimientos y la gráfica se pueden agrupar por día, mes o año. Cada gasto es propio o compartido al 50 % con la pareja, y se puede vincular a una de las tarjetas o cuentas dadas de alta en la sección Tarjetas, de las que solo se guardan un nombre y las cuatro últimas cifras.

- `pnpm test`: pruebas de los cálculos.
- `pnpm build`: versión final en `dist`.

## Estructura

- `src/App.jsx`: estado general, filtros y navegación.
- `src/components`: acceso, desplegables y gráficos.
- `src/ledger`: tabla de gastos con alta y edición en línea.
- `src/finance.js`: cálculos, fechas y exportación a CSV.

El `Dockerfile` sirve la web con Caddy. Espera la API en `backend:8080` y la IP local en la variable `LAN_IP`.
