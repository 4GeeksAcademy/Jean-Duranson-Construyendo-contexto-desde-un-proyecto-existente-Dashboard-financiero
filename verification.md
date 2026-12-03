# Verification

## Instrucciones de Ejecución

### Levantar los servicios

Desde la raíz del proyecto:

```bash
docker compose up --build
```

La configuración real expone:

- Frontend Vite: http://localhost:5173
- Backend FastAPI: http://localhost:8000
- Documentación OpenAPI/Swagger: http://localhost:8000/docs
- Puerta de depuración de Python: 5678/TCP

Estos puertos están definidos en [docker-compose.yml](./docker-compose.yml) y publicados por los Dockerfiles de [frontend/Dockerfile](./frontend/Dockerfile) y [backend/Dockerfile](./backend/Dockerfile).

El frontend usa el proxy `/api` hacia `http://backend:8000` en [frontend/vite.config.ts](./frontend/vite.config.ts). Por ello, en Docker no es necesario definir `VITE_API_BASE_URL`; la variable opcional está documentada en [frontend/.env.example](./frontend/.env.example). Si se ejecuta fuera de Docker, la URL por defecto puede quedar relativa y el proxy no existirá fuera de Vite.

Comandos locales alternativos, cuando las dependencias ya están instaladas:

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Frontend
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```

Los scripts disponibles están registrados en [frontend/package.json](./frontend/package.json).

### Verificación

Comprobar que ambos servicios responden:

```bash
curl http://localhost:8000/health
# {"status":"ok"}

curl http://localhost:5173/
curl http://localhost:5173/api/metrics/facets

# Documentación interactiva
curl -I http://localhost:8000/docs
```

El health check `/health` está implementado en [backend/app/routes.py](./backend/app/routes.py). El HTML del frontend y el proxy Vite hacia `/api/metrics/facets` fueron comprobados al levantar `docker compose up --build -d`.

Ejecutar las suites dentro de los contenedores:

```bash
docker compose exec backend pytest -q
docker compose exec frontend npm test -- --run
docker compose exec frontend npm run build
docker compose exec frontend npm run lint
```

Detener los servicios:

```bash
docker compose down
```

## Resumen del Proyecto

Es un dashboard financiero de demostración compuesto por un frontend React/TypeScript y una API FastAPI.

- [frontend/src/main.tsx](./frontend/src/main.tsx) monta la aplicación React.
- [frontend/src/App.tsx](./frontend/src/App.tsx) solicita `GET /api/metrics`, muestra estados de carga/error y envía los movimientos recibidos a los cálculos financieros.
- [frontend/src/lib/financial-utils.ts](./frontend/src/lib/financial-utils.ts) calcula ingresos totales, egresos totales, beneficio y margen, además de agrupar los datos por mes.
- [frontend/src/lib/financial-types.ts](./frontend/src/lib/financial-types.ts) define los tipos compartidos del modelo financiero usado por el frontend.
- [frontend/src/components/dashboard/kpi-row.tsx](./frontend/src/components/dashboard/kpi-row.tsx) muestra los cuatro indicadores principales.
- [frontend/src/components/dashboard/income-outcome-chart.tsx](./frontend/src/components/dashboard/income-outcome-chart.tsx) muestra ingresos y egresos mensuales.
- [frontend/src/components/dashboard/profit-percent-chart.tsx](./frontend/src/components/dashboard/profit-percent-chart.tsx) muestra el margen mensual.
- [backend/app/main.py](./backend/app/main.py) crea la aplicación FastAPI, configura CORS permisivo y registra el router.
- [backend/app/routes.py](./backend/app/routes.py) genera 360 movimientos simulados, los filtra y expone endpoints de métricas, resúmenes, categorías, comparaciones y alertas.
- [docker-compose.yml](./docker-compose.yml) conecta ambos servicios con volúmenes de desarrollo, puertos y `depends_on`.

El flujo real es: Vite recibe la página del navegador; `App` llama a `/api/metrics`; Vite reenvía esa ruta al contenedor `backend` usando la configuración de [frontend/vite.config.ts](./frontend/vite.config.ts); FastAPI responde con movimientos generados por [backend/app/routes.py](./backend/app/routes.py); finalmente el frontend calcula y presenta los resultados.

## Tabla/Rastro de Verificación

| Estado | Afirmación | Evidencia / Corrección |
|---|---|---|
| ✅ Verificado | El proyecto contiene un frontend React 19 con Vite y Tailwind. | [frontend/package.json](./frontend/package.json), [frontend/vite.config.ts](./frontend/vite.config.ts), [frontend/src/main.tsx](./frontend/src/main.tsx). |
| ✅ Verificado | El backend usa FastAPI y Uvicorn con hot reload. | [backend/app/main.py](./backend/app/main.py), [backend/Dockerfile](./backend/Dockerfile), [backend/requirements.txt](./backend/requirements.txt). |
| ✅ Verificado | Docker Compose levanta `frontend` en 5173 y `backend` en 8000. | Publicaciones y contexto confirmados por [docker-compose.yml](./docker-compose.yml) y `docker compose config`. |
| ✅ Verificado | El backend expone Swagger en `/docs` y health en `/health`. | [backend/app/main.py](./backend/app/main.py), [backend/app/routes.py](./backend/app/routes.py); respuestas HTTP verificadas. |
| ✅ Verificado | El backend genera datos mock deterministas por semilla. | `generate_mock_movements(seed=42)` en [backend/app/routes.py](./backend/app/routes.py). |
| ✅ Verificado | Los datos reales mostrados por el backend no son una base de datos persistente. | La generación ocurre en memoria con `random` y no hay dependencia ni configuración de base de datos en [backend/requirements.txt](./backend/requirements.txt), [docker-compose.yml](./docker-compose.yml) ni [backend/app/routes.py](./backend/app/routes.py). |
| ✅ Verificado | El frontend obtiene datos del backend, no de [frontend/src/lib/mock-data.ts](./frontend/src/lib/mock-data.ts). | [frontend/src/App.tsx](./frontend/src/App.tsx) realiza `fetch(`${API_BASE_URL}/api/metrics`)`; no se encontró una importación de `mock-data.ts`. |
| ✅ Verificado | El rango mostrado por el backend cambia con la fecha actual. | `generate_mock_movements` usa `_year_for_month` y `date.today()` en [backend/app/routes.py](./backend/app/routes.py). En la ejecución realizada el rango fue 2025-12-02 a 2026-11-27. |
| ❌ Incorrecto / Corregido | El supuesto “periodo fijo 2024” no corresponde a los datos live del backend. | El encabezado está fijado como `"2024 - Full Year"` en [frontend/src/App.tsx](./frontend/src/App.tsx), pero el backend genera doce meses relativos a la fecha actual. [frontend/src/lib/mock-data.ts](./frontend/src/lib/mock-data.ts) sí contiene datos de 2024, pero no es la fuente usada por `App`. |
| ❌ Incorrecto / Corregido | No es necesario configurar el backend manualmente con Docker Compose. | [frontend/vite.config.ts](./frontend/vite.config.ts) ya apunta `/api` a `http://backend:8000`; [frontend/.env.example](./frontend/.env.example) describe el ajuste solo como override opcional. |
| ✅ Verificado | Las suites de backend pasan. | Ejecución en el contenedor: `15 passed` usando [backend/tests/test_routes.py](./backend/tests/test_routes.py). |
| ✅ Verificado | Las pruebas frontend pasan. | Ejecución en el contenedor: `5` pruebas superadas en [frontend/src/lib/financial-utils.test.ts](./frontend/src/lib/financial-utils.test.ts). |
| ✅ Verificado | El build y lint frontend pasan. | `npm run build` creó `dist/` y `npm run lint` terminó sin errores. El build informó una advertencia de tamaño de chunk superior a 500 KB. |
| ✅ Verificado | El puerto 5678 existe como puerto de debugpy. | Está publicado y el comando de inicio lo escucha en [backend/Dockerfile](./backend/Dockerfile) y [docker-compose.yml](./docker-compose.yml); no es un endpoint HTTP documentado. |
| ❓ Sin verificar | Persistencia de datos reales en producción. | No existe una base de datos ni repositorio de persistencia en el código inspectado; no puede afirmarse soporte para datos reales permanentes. |
| ❓ Sin verificar | Autenticación, autorización o multiusuario. | No se encontraron middleware de autenticación ni modelos de usuario en [backend/app/main.py](./backend/app/main.py) o [backend/app/routes.py](./backend/app/routes.py). |
| ❓ Sin verificar | Comportamiento fuera de Docker local. | Las instrucciones README son Docker-first; no se realizaron pruebas extensas contra instalaciones locales sin contenedores. |
| ❓ Sin verificar | Preparación para producción. | No se encontró una configuración separada de producción, estrategia de migraciones ni almacenamiento externo. |
| ❓ Sin verificar | End-to-end visual completo del navegador. | Se verificaron el HTML, el proxy HTTP y los builds, pero no se realizó una automatización de navegador. |
| ❓ Sin verificar | Estado de `.agents/rules` y `.agents/skills`. | [AGENTS.md](./AGENTS.md) exige revisar esas ubicaciones y un memory bank, pero el directorio `.agents` y el directorio `memory-bank` no existen en el estado actual inspeccionado. |
