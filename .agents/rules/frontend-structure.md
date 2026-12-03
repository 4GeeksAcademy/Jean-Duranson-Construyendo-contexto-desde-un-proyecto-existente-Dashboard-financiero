# frontend-structure

## Nombre

Convenciones de estructura y componentes del frontend React.

## Alcance

Aplica a `frontend/src/`, `frontend/vite.config.ts`, `frontend/package.json`, `frontend/tsconfig.app.json` y `frontend/eslint.config.js`.

## Justificación

El frontend ya separa cálculos puros en [frontend/src/lib/financial-utils.ts](../../frontend/src/lib/financial-utils.ts), tipos en [frontend/src/lib/financial-types.ts](../../frontend/src/lib/financial-types.ts) y presentación en componentes bajo [frontend/src/components/dashboard](../../frontend/src/components/dashboard). Estas responsabilidades deben conservarse para evitar que `App` se convierta en el punto único de red, estado y cálculo.

## Guia especifica del proyecto

- Mantener componentes pequeños y especializados.
  - Ejemplos reales:
    - [frontend/src/components/dashboard/kpi-row.tsx](../../frontend/src/components/dashboard/kpi-row.tsx) muestra KPI.
    - [frontend/src/components/dashboard/income-outcome-chart.tsx](../../frontend/src/components/dashboard/income-outcome-chart.tsx) muestra ingresos y egresos.
    - [frontend/src/components/dashboard/profit-percent-chart.tsx](../../frontend/src/components/dashboard/profit-percent-chart.tsx) muestra el margen.

- Mantener utilidades financieras puras fuera de componentes React.
  - Usar funciones como `computeKPIs`, `computeMonthlyData`, `formatCurrency` y `formatPercent` de [frontend/src/lib/financial-utils.ts](../../frontend/src/lib/financial-utils.ts).
  - Las funciones puras deben recibir datos y devolver datos; no deben conocer componentes, rutas HTTP ni estado de React.

- Mantener los tipos financieros en `src/lib/financial-types.ts`.
  - Extender las interfaces actuales (`FinancialMovement`, `KPIMetrics` y `MonthlyDataPoint`) cuando cambie el dominio.
  - Evitar usar `any` o tipos ad hoc en componentes para representar respuestas del backend.

- Mantener el acceso HTTP fuera de los cálculos.
  - [frontend/src/App.tsx](../../frontend/src/App.tsx) es actualmente el contenedor de carga; usa `fetchFinancialData()` para llamar a `${API_BASE_URL}/api/metrics`.
  - Si se agregan más operaciones, mover el acceso HTTP a `src/lib/api` o un módulo equivalente y conservar el cálculo en utilidades puras.

- Mantener el contrato del período sincronizado con los datos.
  - No conservar etiquetas como `"2024 - Full Year"` si el endpoint activo ya genera otro rango.
  - Derivar el texto desde `MetricsFacets` o desde el conjunto recibido en [frontend/src/App.tsx](../../frontend/src/App.tsx).

- Usar el alias `@/` para imports internos.
  - Está configurado en [frontend/tsconfig.app.json](../../frontend/tsconfig.app.json) y [frontend/vite.config.ts](../../frontend/vite.config.ts).
  - Ejemplo: `import { computeKPIs } from "@/lib/financial-utils";`.

- Usar loading y estado de error explícitos en el nivel de datos.
  - Mantener el patrón observable en [frontend/src/App.tsx](../../frontend/src/App.tsx):

    ```tsx
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    ```

  - No ocultar errores completos o renderizar datos stale sin indicar el estado.

- Cancelar solicitudes al limpiar efectos.
  - El `useEffect` de [frontend/src/App.tsx](../../frontend/src/App.tsx) debe usar `AbortController` o una abstracción equivalente.
  - Ignorar únicamente la cancelación esperada; no descartar otros errores HTTP.

- Mantener consistencia de formato mediante herramientas.
  - El proyecto ya usa comillas dobles en [frontend/src/App.tsx](../../frontend/src/App.tsx) y simples en varios componentes.
  - Agregar Prettier o una regla ESLint específica y ejecutar el formateador antes de confirmar. No mezclar estilos manualmente dentro de un mismo módulo.

- Mantener el sistema de estilos existente.
  - Reutilizar componentes de [frontend/src/components/ui](../../frontend/src/components/ui), Tailwind y variables CSS en [frontend/src/index.css](../../frontend/src/index.css).
  - No duplicar estilos base para tarjetas, skeletons o colores financieros.
