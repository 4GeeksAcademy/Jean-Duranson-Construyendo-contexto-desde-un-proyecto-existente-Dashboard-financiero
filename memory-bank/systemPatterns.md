# Patrones del sistema

## Arquitectura actual

El sistema tiene dos servicios de desarrollo:

1. React/Vite sirve el dashboard.
2. FastAPI sirve endpoints para movimientos y métricas derivadas.

La conexión y publicación de puertos está declarada en [docker-compose.yml](../docker-compose.yml). No hay una capa de base de datos configurada.

## Flujo de datos del dashboard

1. [frontend/src/main.tsx](../frontend/src/main.tsx) crea el root React y renderiza `App`.
2. [frontend/src/App.tsx](../frontend/src/App.tsx) realiza `fetch` a `${VITE_API_BASE_URL}/api/metrics` (base vacía por defecto).
3. En el entorno Vite, [frontend/vite.config.ts](../frontend/vite.config.ts) redirige `/api` a `http://backend:8000`.
4. [backend/app/main.py](../backend/app/main.py) crea FastAPI, registra middleware CORS y monta el router de [backend/app/routes.py](../backend/app/routes.py).
5. `GET /api/metrics` genera movimientos simulados con semilla `42`, aplica filtros y los devuelve ordenados cronológicamente.
6. El frontend procesa los movimientos con `computeKPIs` y `computeMonthlyData` en [frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts).
7. El dashboard muestra los resultados mediante `KPIRow` y los componentes de gráficos de [frontend/src/components/dashboard](../frontend/src/components/dashboard).

## Patrones existentes

- **API tipada:** los modelos de respuesta usan Pydantic en [backend/app/routes.py](../backend/app/routes.py); el endpoint `/health` responde mediante `HealthStatus`.
- **Lógica pura de presentación:** el cálculo de KPI y agrupación mensual está separado de los componentes React en [frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts).
- **Componentes de presentación especializados:** KPI, header y gráficos viven en módulos separados bajo [frontend/src/components/dashboard](../frontend/src/components/dashboard).
- **Estados de carga y error:** `App` mantiene estados `loading` y `error`, y los componentes ofrecen placeholders skeleton.
- **Proxy de desarrollo:** el navegador usa `/api` y Vite conoce el nombre del servicio backend; el frontend no necesita conocer la URL interna de Docker.

## Contrato de API observado

- `GET /health` devuelve `{"status":"ok"}`.
- `GET /api/metrics` devuelve movimientos y acepta filtros de fechas, categoría y tipo de operación.
- Rutas adicionales de métricas: `/api/metrics/facets`, `/api/metrics/summary`, `/api/metrics/categories/top`, `/api/metrics/comparison`, `/api/metrics/alerts`, `/api/metrics/b2b` y `/api/metrics/b2c`.
- Las definiciones y parámetros exactos están en [backend/app/routes.py](../backend/app/routes.py); FastAPI publica documentación OpenAPI en `/docs` por su configuración predeterminada.

## Acoplamientos y límites

- La API y el frontend mantienen tipos en archivos separados: Pydantic en backend y TypeScript en [frontend/src/lib/financial-types.ts](../frontend/src/lib/financial-types.ts). No se encontró generación automática de tipos desde OpenAPI.
- La carga de red y estado inicial están en `App`; las transformaciones están en `financial-utils`.
- El backend concentra generación mock, operaciones de dominio y rutas en un solo módulo.
- La aplicación presenta un periodo fijo `2024 - Full Year` aunque el generador del backend calcula años respecto de la fecha actual.
