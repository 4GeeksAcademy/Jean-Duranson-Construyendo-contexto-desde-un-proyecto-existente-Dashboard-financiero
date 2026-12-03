# Contexto tecnológico

## Stack

### Frontend

- React 19 y React DOM, TypeScript y Vite; versiones y scripts en [frontend/package.json](../frontend/package.json).
- Vite usa `@vitejs/plugin-react` y el plugin Tailwind en [frontend/vite.config.ts](../frontend/vite.config.ts).
- Componentes gráficos usan Recharts; iconos usan `lucide-react`.
- Vitest es el runner de pruebas; ESLint se usa para lint.
- Los alias `@/` están configurados en [frontend/vite.config.ts](../frontend/vite.config.ts) y [frontend/tsconfig.app.json](../frontend/tsconfig.app.json).

### Backend

- Python 3.13 en [backend/Dockerfile](../backend/Dockerfile).
- FastAPI, Uvicorn, debugpy, pytest, pytest-cov y httpx están declarados en [backend/requirements.txt](../backend/requirements.txt).
- La aplicación ASGI se crea en [backend/app/main.py](../backend/app/main.py); el comando del contenedor ejecuta Uvicorn con `--reload` y debugpy en el puerto 5678 desde [backend/Dockerfile](../backend/Dockerfile).

## Datos y persistencia

- No hay base de datos declarada en los archivos de dependencias ni como servicio de [docker-compose.yml](../docker-compose.yml).
- Los datos de la API son generados en memoria por `generate_mock_movements(seed=42)` en [backend/app/routes.py](../backend/app/routes.py); no hay persistencia entre solicitudes ni almacenamiento histórico.
- Las fechas se construyen en relación con `date.today()`, mediante `_year_for_month` en [backend/app/routes.py](../backend/app/routes.py).

## Docker y ejecución

- [docker-compose.yml](../docker-compose.yml) define los servicios `frontend` y `backend`.
- Frontend publica el puerto 5173 y backend publica los puertos 8000 y 5678.
- [frontend/Dockerfile](../frontend/Dockerfile) instala dependencias npm y arranca Vite en `0.0.0.0:5173`.
- [backend/Dockerfile](../backend/Dockerfile) instala requisitos Python, arranca Uvicorn en `0.0.0.0:8000` con reload y abre debugpy en `0.0.0.0:5678`.
- Ambos servicios montan el código fuente como volumen; frontend conserva `node_modules` en volumen separado.
- No hay healthcheck configurado en Compose. `depends_on` solo declara la dependencia del frontend respecto del backend.

## Configuración

- Vite envía `/api` a `http://backend:8000`, según [frontend/vite.config.ts](../frontend/vite.config.ts).
- `VITE_API_BASE_URL` es una variable opcional para cambiar el origen de API; está descrita en [frontend/.env.example](../frontend/.env.example) y se lee en [frontend/src/App.tsx](../frontend/src/App.tsx).
- FastAPI configura CORS en [backend/app/main.py](../backend/app/main.py) con origen comodín y credenciales habilitadas; la configuración actual debe tratarse como desarrollo/demo, no como una política de producción validada.
