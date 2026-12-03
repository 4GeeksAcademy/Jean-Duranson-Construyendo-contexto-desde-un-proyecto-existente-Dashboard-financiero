# Progreso del proyecto

## Estado actual

El repositorio contiene una implementación funcional de demostración del dashboard con frontend React/Vite y API FastAPI. La documentación de ejecución está en [README.md](../README.md), con su versión en español en [README.es.md](../README.es.md).

## Funcionalidad presente

- Dashboard con cuatro KPI y dos gráficos mensuales.
- API de health-check en `/health` con respuesta Pydantic `HealthStatus`.
- API de movimientos y endpoints de facets, resumen, categorías, comparación, alertas y segmentación B2B/B2C.
- Datos demo generados por el backend en memoria; no hay persistencia.
- Compose levanta frontend en 5173 y backend en 8000, y publica debugpy en 5678.
- El frontend proxy pasa `/api` al backend en desarrollo.

## Verificación más reciente conocida

- Backend: después de tipar el endpoint `/health`, `pytest -q` dentro del contenedor terminó con **15 pruebas pasadas**.
- Frontend: la ejecución documentada en [verification.md](../verification.md) reportó **5 pruebas pasadas**, lint exitoso y build exitoso.
- El build frontend reportó una advertencia de bundle principal superior a 500 kB minificado.
- Se verificaron HTTP `/health`, `/docs` y el proxy a `/api/metrics/facets` durante ejecuciones previas documentadas en [verification.md](../verification.md).

Estos resultados son evidencia de ejecuciones previas, no una afirmación de que los contenedores estén actualmente ejecutándose.

## Deuda técnica identificada

- La etiqueta fija `2024 - Full Year` de [frontend/src/App.tsx](../frontend/src/App.tsx) no se deriva del rango que genera el backend.
- [frontend/src/lib/mock-data.ts](../frontend/src/lib/mock-data.ts) contiene una colección mock no usada por la ruta activa del dashboard.
- La lógica de dominio y las rutas están concentradas en [backend/app/routes.py](../backend/app/routes.py).
- El `catch` de [frontend/src/App.tsx](../frontend/src/App.tsx) descarta el detalle original de errores HTTP.
- El efecto de carga frontend no cancela la solicitud con `AbortController`.
- No se encontraron healthchecks en Compose ni workflows CI bajo `.github`.
- No existe una base de datos ni mecanismo de persistencia configurado.
- CORS acepta cualquier origen y permite credenciales en [backend/app/main.py](../backend/app/main.py); no es una configuración de producción validada.
- El frontend no tiene pruebas de integración de carga/renderizado y el backend no tiene un contrato OpenAPI generado para TypeScript.

## Prioridades inmediatas sugeridas

1. Sincronizar la etiqueta del periodo con las fechas reales de los movimientos o facets.
2. Añadir healthchecks a Compose y hacer que el frontend espere al estado healthy del backend.
3. Añadir pruebas frontend para `fetch`, estados de carga y error; valorar una prueba del proxy.
4. Añadir CI para backend tests, frontend tests, lint y build.
5. Mantener el modo demo explícito; diseñar persistencia solo si el producto requiere datos reales durables.

Estas prioridades derivan de la estructura y riesgos documentados en [findings.md](../findings.md); no implican que ya estén implementadas.
