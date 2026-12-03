# Contexto del producto

## Visión

El proyecto es un dashboard financiero de demostración para visualizar movimientos, ingresos, egresos y métricas calculadas. El README lo describe como un dashboard de métricas financieras con frontend React + TypeScript y backend FastAPI.

## Funcionalidad comprobada

- La interfaz muestra cuatro KPI: ingreso total, egreso total, beneficio y margen de beneficio. Se presentan desde [frontend/src/components/dashboard/kpi-row.tsx](../frontend/src/components/dashboard/kpi-row.tsx).
- Incluye un gráfico mensual de ingresos frente a egresos en [frontend/src/components/dashboard/income-outcome-chart.tsx](../frontend/src/components/dashboard/income-outcome-chart.tsx) y otro de margen porcentual en [frontend/src/components/dashboard/profit-percent-chart.tsx](../frontend/src/components/dashboard/profit-percent-chart.tsx).
- Los KPI y series mensuales se calculan en [frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts).
- La pantalla solicita movimientos a `GET /api/metrics` desde [frontend/src/App.tsx](../frontend/src/App.tsx) y muestra skeletons mientras carga y un mensaje si falla la petición.
- El backend genera movimientos simulados con fecha, monto, tipo de operación, categoría y tipo de cliente. La generación está en [backend/app/routes.py](../backend/app/routes.py).
- Los datos simulados contienen 360 movimientos, según `generate_mock_movements` y su prueba en [backend/tests/test_routes.py](../backend/tests/test_routes.py).
- La API también expone facets, resúmenes por día/semana/mes, categorías principales, comparaciones entre periodos, alertas y conjuntos filtrados B2B/B2C. Las rutas están en [backend/app/routes.py](../backend/app/routes.py).

## Límites conocidos

- No hay base de datos configurada ni persistencia en [backend/requirements.txt](../backend/requirements.txt) o [docker-compose.yml](../docker-compose.yml); las rutas generan datos en memoria.
- [frontend/src/lib/mock-data.ts](../frontend/src/lib/mock-data.ts) contiene otra colección mock de 2024, pero [frontend/src/App.tsx](../frontend/src/App.tsx) obtiene los movimientos de la API y no importa esa colección.
- El encabezado se fija como `2024 - Full Year` en [frontend/src/App.tsx](../frontend/src/App.tsx), mientras la fecha de generación del backend depende de la fecha actual. Por tanto, el encabezado no demuestra el periodo de los datos mostrados.
- No se encontró funcionalidad implementada de login, roles o gestión de usuarios en la aplicación FastAPI.
