# testing-and-dx

## Nombre

Prácticas de testing y experiencia de desarrollo.

## Alcance

Aplica a pruebas frontend, pruebas backend, Docker Compose, scripts locales y futura automatización CI.

## Justificación

Las utilidades frontend y los endpoints backend tienen pruebas existentes, pero no hay CI ni pruebas de integración completas. [backend/tests/test_routes.py](../../backend/tests/test_routes.py) cubre 15 casos y [frontend/src/lib/financial-utils.test.ts](../../frontend/src/lib/financial-utils.test.ts) cubre cálculos puros.

## Guia especifica del proyecto

- Ejecutar las comprobaciones existentes antes y después de cambiar código.

  ```bash
  docker compose exec backend pytest -q
  docker compose exec frontend npm test -- --run
  docker compose exec frontend npm run lint
  docker compose exec frontend npm run build
  ```

  Para local sin Docker, usar los scripts definidos en [frontend/package.json](../../frontend/package.json) y `pytest -q` desde `backend/` una vez instaladas las dependencias.

- Agregar pruebas backend por comportamiento, no solo por implementación.
  - Seguir el patrón `TestClient(app)` de [backend/tests/test_routes.py](../../backend/tests/test_routes.py).
  - Cubrir filtros, rangos inclusivos, validación y respuestas vacías al modificar endpoints.

- Agregar pruebas frontend unitarias para utilidades nuevas.
  - Usar Vitest y el estilo existente en [frontend/src/lib/financial-utils.test.ts](../../frontend/src/lib/financial-utils.test.ts).
  - No probar constantes triviales ni duplicar el texto de la implementación.

- Agregar pruebas de integración frontend/back-end.
  - Mockear `fetch` para probar carga, éxito y error en [frontend/src/App.tsx](../../frontend/src/App.tsx).
  - Mantener al menos una prueba de que `/api/metrics` se alcanza correctamente a través del proxy Vite.

- Congelar o inyectar tiempo en pruebas dependientes de fechas.
  - [backend/app/routes.py](../../backend/app/routes.py) usa `date.today()` y [backend/tests/test_routes.py](../../backend/tests/test_routes.py) no congela el reloj.
  - Pasar una fecha fija a funciones de generación o usar una dependencia/clock configurable.

- Evitar modificaciones manuales innecesarias de `sys.path`.
  - [backend/tests/conftest.py](../../backend/tests/conftest.py) agrega la raíz backend a `sys.path`.
  - Antes de mantener ese hack, probar una configuración pytest estándar como `pythonpath = ["backend"]`; eliminarlo si la importación ya funciona con el comando documentado.

- Agregar readiness checks a Docker Compose.
  - [docker-compose.yml](../../docker-compose.yml) usa `depends_on`, pero no health checks.
  - Hacer que el frontend espere al backend mediante un health check basado en `/health` y `service_healthy`.

- Mantener puertos y URLs respaldados por código.
  - Frontend: `5173`.
  - Backend: `8000`.
  - Debug Python: `5678`.
  - Los valores reales están definidos en [docker-compose.yml](../../docker-compose.yml), [frontend/Dockerfile](../../frontend/Dockerfile) y [backend/Dockerfile](../../backend/Dockerfile).
  - Toda modificación de puerto debe actualizar Compose, Dockerfiles y documentación en README.

- Crear CI solo después de confirmar los comandos localmente.
  - El flujo debe ejecutar, como mínimo:
    1. `pytest -q` en backend.
    2. `npm test -- --run`.
    3. `npm run lint`.
    4. `npm run build`.

- Mantener artifacts de build fuera del repositorio.
  - `frontend/dist`, `node_modules`, `.pytest_cache` y otros artefactos están excluidos por [.gitignore](../../.gitignore).
  - No confirmar resultados generados ni dependencias instaladas.
