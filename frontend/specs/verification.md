# Verificación

## Mis dudas antes de mirar la API
- Funcionalidad 1:
  1. ¿Qué pasa si el usuario pone una fecha de inicio mayor que la fecha de fin (por ejemplo, inicio en mayo y fin en enero)?
  2. ¿Los datos del dashboard se actualizan apenas el usuario elige una fecha, o hace falta un botón de "Aplicar filtro"?
- Funcionalidad 2:
  1. ¿Qué pasa si el usuario deja vacío el input del umbral o escribe un número fuera del rango 0.01–1.0 (por ejemplo, 2.5)?
  2. ¿En qué orden se muestran las filas de la tabla: del período más reciente al más antiguo, o por el porcentaje de incremento más alto?
- Funcionalidad 3:
  1. ¿El gráfico inferior muestra solo el total acumulado de B2B frente a B2C (dos barras/columnas), o va desglosado en el tiempo por mes/período?
  2. Si el usuario ya eligió un rango de fechas en el dashboard principal, ¿ese filtro se mantiene al entrar a esta vista o empieza vacío?

## Afirmaciones verificadas
| Endpoint | Nombre | Tipo | Obligatorio | Valores válidos / evidencia | Estado |
|---|---|---|---|---|---|
| `GET /api/metrics/facets` (respuesta) | `operation_types` | Array de strings | Sí | `income`, `outcome` (OpenAPI y respuesta real) | ✅ |
| `GET /api/metrics/facets` (respuesta) | `business_types` | Array de strings | Sí | `B2B`, `B2C` (OpenAPI y respuesta real) | ✅ |
| `GET /api/metrics/facets` (respuesta) | `categories` | Array de strings | Sí | `suppliers`, `sales`, `operational`, `administrative`, `others` (OpenAPI y respuesta real) | ✅ |
| `GET /api/metrics/facets` (respuesta) | `min_date` | String (date) | Sí | Fecha ISO `YYYY-MM-DD`; observada: `2025-12-02` | ✅ |
| `GET /api/metrics/facets` (respuesta) | `max_date` | String (date) | Sí | Fecha ISO `YYYY-MM-DD`; observada: `2026-11-27` | ✅ |
| `GET /api/metrics/alerts` (parámetro) | `threshold` | Number | No; default `0.3` | Mínimo `0`, sin máximo declarado; petición real: `0.3` | ✅ |
| `GET /api/metrics/alerts` (parámetro) | `group_by` | String | No; default `month` | `day`, `week`, `month` | ✅ |
| `GET /api/metrics/alerts` (parámetro) | `start_date` | String (date) o null | No | Fecha ISO `YYYY-MM-DD`, null u omitido | ✅ |
| `GET /api/metrics/alerts` (parámetro) | `end_date` | String (date) o null | No | Fecha ISO `YYYY-MM-DD`, null u omitido | ✅ |
| `GET /api/metrics/alerts` (parámetro) | `business_type` | String o null | No | `B2B`, `B2C`, null u omitido | ✅ |
| `GET /api/metrics/alerts` (respuesta) | `period` | String | Sí | Sin enumeración declarada; observados `2026-03`, `2026-06`, `2026-08` | ✅ |
| `GET /api/metrics/alerts` (respuesta) | `outcome_total` | Number | Sí | Sin rango declarado; valores numéricos observados en respuesta real | ✅ |
| `GET /api/metrics/alerts` (respuesta) | `baseline_average` | Number | Sí | Sin rango declarado; valores numéricos observados en respuesta real | ✅ |
| `GET /api/metrics/alerts` (respuesta) | `increase_ratio` | Number | Sí | Sin rango declarado; valores observados: `0.4685`, `0.335`, `0.3118` | ✅ |
| `GET /api/metrics/categories/top` (parámetro) | `operation_type` | String | No; default `outcome` | `income`, `outcome`; petición real: `income` | ✅ |
| `GET /api/metrics/categories/top` (parámetro) | `limit` | Integer | No; default `5` | De `1` a `20`; petición real: `5` | ✅ |
| `GET /api/metrics/categories/top` (parámetro) | `start_date` | String (date) o null | No | Fecha ISO `YYYY-MM-DD`, null u omitido | ✅ |
| `GET /api/metrics/categories/top` (parámetro) | `end_date` | String (date) o null | No | Fecha ISO `YYYY-MM-DD`, null u omitido | ✅ |
| `GET /api/metrics/categories/top` (parámetro) | `business_type` | String o null | No | `B2B`, `B2C`, null u omitido | ✅ |
| `GET /api/metrics/categories/top` (respuesta) | `category` | String | Sí | `suppliers`, `sales`, `operational`, `administrative`, `others`; observadas `sales`, `others` | ✅ |
| `GET /api/metrics/categories/top` (respuesta) | `operation_type` | String | Sí | `income`, `outcome`; observada `income` | ✅ |
| `GET /api/metrics/categories/top` (respuesta) | `total_amount` | Number | Sí | Sin rango declarado; valores observados: `1132097.38`, `126049.49` | ✅ |

## Decisiones
| Duda | Decisión | Quién la confirma (yo / el PM) |
|---|---|---|
| Total de ingresos B2B/B2C y porcentaje del top 5 | Ampliar `/api/metrics/categories/top` para incluir el total de ingresos del grupo; la interfaz calculará el porcentaje de cada categoría con ese total. | PM |
| Validación del umbral `threshold` | La API validará el rango `0.01–1.0` y rechazará los valores fuera de rango con error `422`; no los ajustará automáticamente. | yo |