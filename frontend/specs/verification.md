# Verificación

## Decisiones de producto y comportamiento cerrado

### Funcionalidad 1
1. Los filtros se aplican inmediatamente al cambiar una fecha válida. No habrá botón «Aplicar filtro».
2. Cualquier petición pendiente debe cancelarse o ignorarse al quedar obsoleta. No se deben mezclar datos de rangos distintos.
3. Si `start_date > end_date`, se muestra «Revisa el rango de fechas» y no se envía ninguna consulta.
4. Si una fecha queda vacía, se elimina su parámetro de la consulta y el límite opuesto continúa activo.
5. Si el rango válido queda fuera del dataset, se mantienen visibles los controles y el rango disponible, pero KPI, gráficos y resultados muestran el estado vacío correspondiente.
6. Se incluirá una acción «Limpiar fechas» que restaura `{}` y vuelve a cargar todos los datos disponibles.
7. El encabezado del período se deriva del rango activo; si no hay rango activo, se deriva de `min_date`–`max_date`. Nunca se mostrará una etiqueta fija de año.
8. Con rango válido fuera del dataset, KPI, gráficos y tablas conservarán su layout y mostrarán «No hay datos para el rango seleccionado» una sola vez en el área de resultados.
9. Los valores de fecha inválidos o con formato distinto de `YYYY-MM-DD` se tratan como una fecha no válida: se muestra «Revisa el rango de fechas» y no se envía consulta.

### Funcionalidad 2
1. Si el input queda vacío, el estado controlado vuelve a `0.3` y se realiza la consulta con ese valor.
2. Las filas se ordenan por `period` descendente.
3. La agrupación mostrada es siempre mensual. No se expone un selector `day/week/month` en esta funcionalidad.
4. El umbral se valida localmente y en la API. Fuera de `0.01–1.0` se muestra el error sin recortar ni normalizar el valor.
5. Los importes usan `formatCurrency`, definido como USD con el locale `en-US`, y los porcentajes usan dos decimales.
6. El estado vacío distingue que no existen anomalías: «No se detectaron anomalías para el umbral {threshold}».
7. `increase_ratio = (outcome_total - baseline_average) / baseline_average`. Baseline cero no genera alerta ni divide por cero.
8. Una alerta se detecta cuando `increase_ratio >= threshold`.
9. Para rangos activos, la API calcula el historial contra la serie mensual completa del dataset y luego devuelve solo períodos cuyo mes esté dentro del rango inclusivo.
10. Un período se considera completo si contiene al menos un movimiento `outcome`; no se agregan meses vacíos ni se rellenan huecos temporales.
11. El input usa `step="0.01"`. Los valores introducidos deben ser numéricos finitos; fuera de `0.01–1.0` se muestra el mismo error de 422 sin recortar.
12. Los montos se redondean a dos decimales en la API y se muestran sin decimales mediante `formatCurrency`. El ratio se redondea a cuatro decimales en la API y se presenta multiplicado por 100 con dos decimales.

### Funcionalidad 3
1. El gráfico compara dos totales acumulados del rango: una barra B2B y una barra B2C.
2. La vista se abre en la ruta hash `#comparison` y conserva el rango de fechas compartido con el dashboard principal.
3. Al entrar por primera vez desde un dashboard sin rango activo, la vista inicia con `{}`.
4. Al salir y volver, se conserva el último rango seleccionado.
5. El filtro de fechas de esta vista modifica el mismo estado compartido; al volver al dashboard no se pierde.
6. Las categorías disponibles de `facets` se usan solo como catálogo conocido y no completan artificialmente el top recibido.
7. El contrato de categorías será un objeto con `categories` y `group_income_total`; no será un array con totales repetidos.
8. Los gráficos usan USD mediante `formatCurrency`, muestran tooltips con el importe y tienen una leyenda con B2B/B2C.
9. Si un grupo tiene total cero, su barra se representa como cero y su panel no calcula porcentajes ni divide por cero.
10. Si las categorías empatan por `total_amount`, se desempata alfabéticamente por el valor de `category`.
11. Los porcentajes de categoría se calculan como `total_amount / group_income_total * 100`, se redondean a dos decimales y se muestran con dos decimales y símbolo `%`.
12. Las barras se presentan verticalmente en un `BarChart` de Recharts, con eje Y en USD mediante `formatCurrency`, leyenda B2B/B2C, tooltip con importe y ejes visibles.
13. El rango compartido vive solo en el estado raíz de `App` y el hash actual. Recargar la página inicia sin rango activo (`{}`); navegar entre vistas sin recargar conserva el último rango.
14. Las categorías recibidas pueden estar desordenadas; la UI conserva el orden devuelto por el endpoint.
15. Si falta el contrato `group_income_total` o `categories` en una respuesta, se trata como dato parcial inválido y se muestra «No se pudo completar la comparativa: faltan datos de categorías o totales»; no se usa fallback de array ni se estima un total.

## Afirmaciones verificadas
| Endpoint | Nombre | Tipo | Obligatorio | Valores válidos / evidencia | Estado |
|---|---|---|---|---|---|
| `GET /api/metrics/facets` (respuesta) | `operation_types` | Array de strings | Sí | `income`, `outcome` (OpenAPI y respuesta real) | ✅ |
| `GET /api/metrics/facets` (respuesta) | `business_types` | Array de strings | Sí | `B2B`, `B2C` (OpenAPI y respuesta real) | ✅ |
| `GET /api/metrics/facets` (respuesta) | `categories` | Array de strings | Sí | `suppliers`, `sales`, `operational`, `administrative`, `others` (OpenAPI y respuesta real) | ✅ |
| `GET /api/metrics/facets` (respuesta) | `min_date` | String (date) | Sí | Fecha ISO `YYYY-MM-DD`; observada: `2025-12-02` | ✅ |
| `GET /api/metrics/facets` (respuesta) | `max_date` | String (date) | Sí | Fecha ISO `YYYY-MM-DD`; observada: `2026-11-27` | ✅ |
| `GET /api/metrics/alerts` (parámetro) | `threshold` | Number | No; default `0.3` | Contrato objetivo `0.01–1.0`; implementación actual solo declara mínimo `0` | ⚠️ |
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
| `GET /api/metrics/categories/top` (respuesta objetivo) | `group_income_total` | Number | Sí | Contrato objetivo para el total del grupo; todavía no implementado | ⚠️ |
| `GET /api/metrics/categories/top` (respuesta objetivo) | `categories` | Array | Sí | Contrato objetivo; reemplaza la respuesta array actual por un objeto | ⚠️ |

## Decisiones
| Duda | Decisión | Quién la confirma (yo / el PM) |
|---|---|---|
| Total de ingresos B2B/B2C y porcentaje del top 5 | `/api/metrics/categories/top` devuelve `{ "categories": [...], "group_income_total": number }`; la interfaz calcula `total_amount / group_income_total * 100`. | PM |
| Validación del umbral `threshold` | La API valida `0.01–1.0` con `ge=0.01` y `le=1.0` y responde `422`; no ajusta automáticamente el valor. | yo |
| Media móvil de alertas | Se necesitan exactamente tres períodos anteriores completos; no se rellenan ni muestran períodos iniciales ni huecos temporales sin datos. | PM |
| Actualización del rango de fechas | Es inmediata al elegir una fecha válida, sin botón «Aplicar filtro». | PM |
| Navegación y estado compartido | La página usa `#comparison`, conserva el rango compartido y vuelve al dashboard mediante `#dashboard`. | PM |
| Fórmula de alerta | `increase_ratio = (outcome_total - baseline_average) / baseline_average`; alerta con ratio mayor o igual al umbral; baseline cero no genera alerta. | PM |
| Recálculo con rango activo | Se calcula sobre la serie mensual completa y solo se filtran los períodos resultado dentro de las fechas. | PM |
| Empate de categorías | Las categorías empatadas se ordenan alfabéticamente por `category`. | PM |
| Porcentaje de categorías | Se calcula sobre `group_income_total`, se redondea a dos decimales y se presenta con símbolo `%`. | PM |
| Persistencia del rango | Solo se conserva entre vistas sin recargar. Una recarga reinicia el rango a `{}`. | PM |