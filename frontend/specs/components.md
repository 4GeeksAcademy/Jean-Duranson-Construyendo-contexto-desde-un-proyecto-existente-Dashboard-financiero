# Especificación de componentes

## Funcionalidad 1 — Filtro de rango de fechas del dashboard

### 1. Propósito

Permitir filtrar los datos del dashboard por fechas inclusivas y mostrar junto a los controles el rango disponible informado por la API.

### 2. Componentes

- `DashboardDateRangeFilter`

### 3. Props de cada componente

#### `DashboardDateRangeFilter`

| nombre | tipo | obligatoria sí/no | descripción |
|---|---|---|---|
| `value` | `DateRangeFilter` | sí | Fechas activas; `start_date` y `end_date` son opcionales y usan `YYYY-MM-DD`. |
| `availableRange` | `Pick<FacetsResponse, "min_date" \| "max_date">` | sí | Rango real del dataset para mostrar cerca de los inputs: `min_date` a `max_date`. |
| `onChange` | `(value: DateRangeFilter) => void` | sí | Notifica cambios de fechas para volver a solicitar los datos afectados. |

Un rango con solo una fecha es válido: si solo se rellena `start_date`, se filtra desde esa fecha inclusive y no se envía `end_date`; si solo se rellena `end_date`, se filtra hasta esa fecha inclusive y no se envía `start_date`. Si ambas quedan vacías, se muestran todos los datos disponibles.

### 4. Estados

| estado | qué ve exactamente el usuario |
|---|---|
| cargando | Los dos inputs aparecen deshabilitados mientras se obtiene `FacetsResponse`; el texto del rango indica «Cargando rango disponible…». |
| vacío | Si no hay fechas elegidas, los inputs quedan vacíos, se muestran todos los datos disponibles y aparece «Datos disponibles: {min_date} – {max_date}». |
| error | Se muestra «No se pudo cargar el rango de fechas disponible» junto a una opción para reintentar; no se presenta un rango estimado. |
| dato parcial o inválido | Una sola fecha válida aplica el filtro abierto descrito arriba. Una fecha no válida o un inicio posterior al fin muestra «Revisa el rango de fechas» y no se solicita un rango inválido. |

### 5. Decisiones aplicadas (de verification.md)

- Los límites del rango se leen de `FacetsResponse.min_date` y `FacetsResponse.max_date`, en formato `YYYY-MM-DD`, y se muestran como referencia junto a los inputs.
- No hay una decisión registrada en `verification.md` sobre el envío al cambiar la fecha ni sobre rangos invertidos; esta especificación mantiene filtros inclusivos y evita solicitar un rango invertido.

## Funcionalidad 2 — Tabla de alertas de anomalías

### 1. Propósito

Mostrar los períodos en que el egreso supera la media móvil de los tres períodos anteriores por al menos el umbral elegido, respetando el filtro de fechas activo.

### 2. Componentes

- `AnomalyAlerts`
- `AnomalyAlertTable`

### 3. Props de cada componente

#### `AnomalyAlerts`

| nombre | tipo | obligatoria sí/no | descripción |
|---|---|---|---|
| `alerts` | `AlertsResponse` | sí | Alertas devueltas por `GET /api/metrics/alerts`. |
| `params` | `AlertsParams` | sí | Parámetros de consulta; `threshold` usa por defecto `0.3` y las fechas coinciden con el filtro activo del dashboard. |
| `onParamsChange` | `(params: AlertsParams) => void` | sí | Notifica cambios del umbral o de las fechas para actualizar la consulta. |

#### `AnomalyAlertTable`

| nombre | tipo | obligatoria sí/no | descripción |
|---|---|---|---|
| `alerts` | `AlertsResponse` | sí | Filas tipadas como `AlertEntry`. |
| `threshold` | `NonNullable<AlertsParams["threshold"]>` | sí | Umbral que se muestra en el mensaje vacío y se envía a la consulta. |

La tabla tiene exactamente estas cuatro columnas:

| columna | tipo de dato | formato de visualización |
|---|---|---|
| Período | `AlertEntry["period"]` (`string`) | Texto del período, normalmente `YYYY-MM`. |
| Outcome registrado | `AlertEntry["outcome_total"]` (`number`) | Importe monetario con formato de moneda. |
| Media móvil de los 3 períodos anteriores | `AlertEntry["baseline_average"]` (`number`) | Importe monetario con el mismo formato de moneda. |
| Incremento porcentual | `AlertEntry["increase_ratio"]` (`number`) | Porcentaje: multiplicar el ratio por 100 y mostrarlo con el símbolo `%`. |

### 4. Estados

| estado | qué ve exactamente el usuario |
|---|---|
| cargando | El control de umbral conserva el valor actual y la tabla muestra filas skeleton mientras se consulta la API. |
| vacío | La tabla permanece visible y muestra «No se detectaron anomalías para el umbral {threshold}»; no desaparece. |
| error | Se muestra «No se pudieron cargar las alertas» y una opción para reintentar; no se presentan resultados anteriores como actuales. |
| dato parcial o inválido | Se muestran las filas válidas recibidas; si el umbral está fuera de `0.01–1.0`, la API responde `422` y la interfaz muestra «El umbral debe estar entre 0.01 y 1.0» sin ajustar el valor automáticamente. |

### 5. Decisiones aplicadas (de verification.md)

- La API valida `threshold` en el rango `0.01–1.0` y rechaza valores fuera de él con `422`; no los recorta ni normaliza.
- El umbral predeterminado es `0.3`. Las fechas opcionales se envían a la consulta para que las alertas respeten el rango activo.

## Funcionalidad 3 — Comparativa de ingresos B2B vs B2C

### 1. Propósito

Comparar en una sola vista las cinco categorías de ingreso principales y los ingresos totales de B2B y B2C para el rango de fechas seleccionado.

### 2. Componentes

- `BusinessComparisonView`
- `BusinessCategoryPanel`
- `BusinessIncomeComparisonChart`

### 3. Props de cada componente

#### `BusinessComparisonView`

| nombre | tipo | obligatoria sí/no | descripción |
|---|---|---|---|
| `facets` | `FacetsResponse` | sí | Aporta las categorías disponibles (`categories`) y el rango temporal disponible (`min_date`, `max_date`). |
| `dateRange` | `DateRangeFilter` | sí | Fechas opcionales del filtro comparativo. |
| `onDateRangeChange` | `(range: DateRangeFilter) => void` | sí | Actualiza y consulta de nuevo ambas líneas de negocio con el mismo rango. |
| `b2bCategories` | `TopCategoriesResponse` | sí | Top de categorías de ingreso para `business_type=B2B`, `operation_type=income` y `limit=5`. |
| `b2cCategories` | `TopCategoriesResponse` | sí | Top de categorías de ingreso para `business_type=B2C`, `operation_type=income` y `limit=5`. |
| `b2bTotalIncome` | `number` (total de grupo de la ampliación de API; aún no definido en `api-types.ts`) | sí | Total de ingresos B2B, usado para calcular porcentajes y para el punto B2B del gráfico. |
| `b2cTotalIncome` | `number` (total de grupo de la ampliación de API; aún no definido en `api-types.ts`) | sí | Total de ingresos B2C, usado para calcular porcentajes y para el punto B2C del gráfico. |

#### `BusinessCategoryPanel`

| nombre | tipo | obligatoria sí/no | descripción |
|---|---|---|---|
| `businessType` | `BusinessType` | sí | Identifica el panel como B2B o B2C. |
| `availableCategories` | `FacetsResponse["categories"]` | sí | Categorías conocidas por facets; no reemplaza ni completa artificialmente las filas del top recibido. |
| `categories` | `TopCategoriesResponse` | sí | Filas reales del top 5 de ingresos de la línea correspondiente. |
| `groupIncomeTotal` | `number` (total de grupo de la ampliación de API; aún no definido en `api-types.ts`) | sí | Denominador para el porcentaje de cada categoría: `total_amount / groupIncomeTotal * 100`. |

#### `BusinessIncomeComparisonChart`

| nombre | tipo | obligatoria sí/no | descripción |
|---|---|---|---|
| `b2bTotalIncome` | `number` (total de grupo de la ampliación de API; aún no definido en `api-types.ts`) | sí | Ingreso total de B2B; constituye el punto/barra B2B del gráfico. |
| `b2cTotalIncome` | `number` (total de grupo de la ampliación de API; aún no definido en `api-types.ts`) | sí | Ingreso total de B2C; constituye el punto/barra B2C del gráfico. |

Los dos paneles de categorías se disponen en paralelo. Cada tabla muestra categoría, ingreso total (`CategoryEntry["total_amount"]`, `number`, formato moneda) y porcentaje del total del grupo (valor derivado, formato porcentaje). El gráfico comparativo muestra dos barras para los totales de ingresos en el mismo rango: una representa B2B y la otra B2C; no es una serie temporal.

### 4. Estados

| estado | qué ve exactamente el usuario |
|---|---|
| cargando | Se conserva el layout paralelo con skeletons en ambas tablas y en el gráfico hasta recibir facets, tops y totales para el rango seleccionado. |
| vacío | Cada panel cuya lista top-5 esté vacía conserva su título y muestra «No hay categorías de ingreso para {businessType} en el rango seleccionado». Si ambos totales son cero, el gráfico muestra «Sin ingresos para comparar en el rango seleccionado». |
| error | Se muestra «No se pudo cargar la comparativa B2B vs B2C» con una opción para reintentar; no se mezclan respuestas de rangos distintos. |
| dato parcial o inválido | Si solo una lista top-5 está vacía, el otro panel se renderiza normalmente y el gráfico compara ambos totales recibidos. Si faltan facets o cualquiera de los totales necesarios para calcular porcentajes y gráfico, se indica «No se pudo completar la comparativa: faltan datos de categorías o totales» y no se inventan valores. |

### 5. Decisiones aplicadas (de verification.md)

- La ampliación de `/api/metrics/categories/top` incluirá el total de ingresos del grupo; la interfaz calculará con ese total el porcentaje de cada categoría.
- `api-types.ts` todavía no declara el campo de total de grupo. La ampliación necesita incorporarlo al contrato TypeScript antes de poder tiparlo como parte de `TopCategoriesResponse`.
- Las categorías disponibles proceden de `FacetsResponse`; los valores y orden del top 5 proceden de las respuestas de categorías filtradas por `business_type`, rango de fechas, `operation_type=income` y `limit=5`.
