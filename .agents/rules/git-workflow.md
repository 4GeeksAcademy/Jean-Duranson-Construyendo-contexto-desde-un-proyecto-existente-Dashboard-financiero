# git-workflow

## Nombre

Convenciones de cambios y revisión Git.

## Alcance

Aplica a cambios de código, documentación y configuración en el repositorio completo.

## Justificación

El proyecto no contiene actualmente workflows CI ni reglas visibles de ramas y revisiones. Para evitar perder validaciones, las tareas deben seguir un flujo mínimo reproducible basado en Docker Compose y en los scripts reales del frontend.

## Guia especifica del proyecto

- Trabajar sobre una rama de feature o fix separada del estado base.
  - Usar nombres cortos y descriptivos basados en el cambio, por ejemplo `fix/api-period`, `feat/export-metrics` o `test/backend-alerts`.
  - No mezclar cambios de infraestructura, documentación y funcionalidad sin relación en una sola confirmación.

- Revisar el estado antes de editar.

  ```bash
  git --no-pager status --short
  git --no-pager diff --stat
  ```

- Mantener commits pequeños y centrados.
  - Ejemplos adecuados:
    - `fix: derive dashboard period from API facets`
    - `test: cover empty outcome metrics`
    - `docs: document Docker verification`

- Incluir contexto automático en commits de Copilot.
  - Cuando se cree un commit con Copilot, añadir al final:

    ```text
    Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
    ```

- Ejecutar validación mínima antes de confirmar.

  ```bash
  docker compose up --build -d
  docker compose exec backend pytest -q
  docker compose exec frontend npm test -- --run
  docker compose exec frontend npm run lint
  docker compose exec frontend npm run build
  docker compose down
  ```

  Si una prueba no corresponde al cambio, documentar explícitamente por qué no se ejecutó.

- Añadir CI antes de exigir estas comprobaciones como gate obligatorio.
  - No declarar un flujo automatizado si no existe un archivo bajo `.github/workflows/`.
  - Al implementarlo, conservar los mismos comandos validados arriba.

- Revisar el diff final sin artefactos.

  ```bash
  git --no-pager diff --stat
  git --no-pager diff --check
  git --no-pager status --short
  ```

- No confirmar archivos excluidos por [.gitignore](../../.gitignore).
  - Ejemplos reales: `frontend/node_modules/`, `frontend/dist/`, `frontend/coverage/`, `backend/.pytest_cache/`, `.env` y archivos locales.

- Mantener [findings.md](../../findings.md) como entrada de diagnóstico y las reglas como instrucciones persistentes.
  - Si se corrige un hallazgo, actualizar la regla relacionada y añadir una prueba o comprobación reproducible.
