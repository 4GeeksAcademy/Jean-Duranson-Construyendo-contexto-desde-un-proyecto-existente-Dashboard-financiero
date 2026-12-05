# Especificaciones frontend

Punto de entrada para continuar estas funcionalidades en una sesión nueva. Lee primero [el brief original](./pm-brief.md), [las decisiones y verificaciones](./verification.md), [los contratos de respuesta](./api-types.ts), [los parámetros](./param-types.ts) y [la especificación de componentes](./components.md). No edites el brief original; registra decisiones nuevas en `verification.md`.

Los endpoints indicados abajo existen en el backend. Las notas marcadas como discrepancia distinguen las decisiones de `verification.md` de la implementación actual, para no tratar como ya implementado un cambio pendiente.

## Funcionalidad 1 — Filtro de rango de fechas

**Requisito:** [Funcionalidad 1 del brief](./pm-brief.md#L4).

**Endpoints**

- `GET /api/metrics/facets` — obtiene el rango disponible en `min_date` y `max_date` y las facetas. Ruta en [routes.py](../../backend/app/routes.py#L266).
- `GET /api/metrics` — obtiene los movimientos y admite los filtros de fechas. Ruta en [routes.py](../../backend/app/routes.py#L252).

**Tipos:** respuestas [FacetsResponse](./api-types.ts#L10); parámetros [DateRangeFilter](./param-types.ts#L3) y [MetricsParams](./param-types.ts#L73).

**Parámetros y restricciones**

- `start_date`, `end_date`: opcionales, formato `YYYY-MM-DD`; límites inclusivos. Se pueden enviar por separado o ambos omitirse. Sin fechas, se muestran todos los datos.
- El rango real del dataset se lee de `FacetsResponse.min_date` y `FacetsResponse.max_date`; no es una restricción de validez para los filtros.
- El endpoint filtra inclusivamente y devuelve una lista vacía si ninguna fecha coincide. La ruta actual no valida que `start_date` sea anterior o igual a `end_date`.

**Casos límite y UI**

- Solo se rellena una fecha: se aplica como límite inclusivo abierto (desde esa fecha o hasta esa fecha); la otra se omite.
- Inicio posterior al fin: mostrar «Revisa el rango de fechas» y no enviar la consulta, según [components.md](./components.md#L25). La ruta backend por sí sola no rechaza este rango.
- Rango válido pero completamente fuera de `min_date`–`max_date`: no ajustar fechas automáticamente; mantener visible el rango disponible como referencia y mostrar «No hay datos para el rango seleccionado».

## Funcionalidad 2 — Alertas de anomalías

**Requisito:** [Funcionalidad 2 del brief](./pm-brief.md#L10).

**Endpoint**

- `GET /api/metrics/alerts` — acepta umbral, agrupación, rango de fechas y línea de negocio. Ruta en [routes.py](../../backend/app/routes.py#L346).

**Tipos:** respuestas [AlertEntry](./api-types.ts#L47) y [AlertsResponse](./api-types.ts#L81); parámetros [AlertsParams](./param-types.ts#L23) y [DateRangeFilter](./param-types.ts#L3).

**Parámetros y restricciones**

- `threshold`: número ratio, predeterminado `0.3`; el rango requerido por brief y decisión es `0.01–1.0`.
- `group_by`: `day`, `week` o `month`; predeterminado `month`.
- `start_date`, `end_date`: opcionales, inclusivos, `YYYY-MM-DD`.
- `business_type`: opcional, `B2B` o `B2C`.
- **Implementación requerida:** la API debe rechazar con `422` todo `threshold` fuera de `0.01–1.0`, sin ajustarlo. La ruta actual solo declara un mínimo de `0` y no declara máximo.

**Casos límite y UI**

- Umbral menor que `0.01` o mayor que `1.0`: para el contrato previsto, mostrar «El umbral debe estar entre 0.01 y 1.0» al recibir `422`; no recortar ni normalizar el valor. La validación backend aún no coincide con este comportamiento.
- Respuesta vacía: mantener la tabla y mostrar «No se detectaron anomalías para el umbral {threshold}».
- Períodos iniciales sin tres períodos previos: no calcular ni mostrar alerta para esos períodos hasta que existan tres períodos anteriores completos. **Implementación requerida:** la implementación actual promedia todos los períodos históricos disponibles y empieza con el primero que tiene historial; debe ajustarse.

## Funcionalidad 3 — Comparativa B2B vs B2C

**Requisito:** [Funcionalidad 3 del brief](./pm-brief.md#L16).

**Endpoints**

- `GET /api/metrics/facets` — proporciona la lista de categorías disponibles y facetas. Ruta en [routes.py](../../backend/app/routes.py#L266).
- `GET /api/metrics/categories/top` — solicitar dos resultados, uno por `business_type`, con `operation_type=income` y `limit=5`; admite rango de fechas. Ruta en [routes.py](../../backend/app/routes.py#L291).

**Tipos:** respuestas [BusinessType](./api-types.ts#L2), [Category](./api-types.ts#L3), [OperationType](./api-types.ts#L1), [FacetsResponse](./api-types.ts#L10), [CategoryEntry](./api-types.ts#L90) y [TopCategoriesResponse](./api-types.ts#L117); parámetros [TopCategoriesParams](./param-types.ts#L46) y [DateRangeFilter](./param-types.ts#L3).

**Parámetros y restricciones**

- `operation_type`: `income` o `outcome`; para esta vista enviar `income` (el endpoint por defecto es `outcome`).
- `limit`: entero de `1` a `20`; predeterminado `5`; enviar `5`.
- `business_type`: `B2B` o `B2C`; hacer una consulta por cada valor.
- `start_date`, `end_date`: opcionales, inclusivos, `YYYY-MM-DD`; aplicar el mismo rango a ambas consultas.
- `FacetsResponse.categories` define las categorías disponibles: `suppliers`, `sales`, `operational`, `administrative`, `others`.
- **Contrato definido:** `/api/metrics/categories/top` devuelve `{ categories: CategoryEntry[], group_income_total: number }`. La ruta actual devuelve únicamente una lista y debe ampliarse antes de considerar cumplida esta funcionalidad.
- Las categorías empatadas se ordenan alfabéticamente por `category`.
- Los porcentajes se muestran con dos decimales y se calculan sobre el total completo del grupo.

**Casos límite y UI**

- Menos de cinco categorías: mostrar solo las filas realmente recibidas, sin inventar ni completar filas; conservar el layout de ambos paneles.
- Un grupo sin ingresos: su panel muestra «No hay categorías de ingreso para {businessType} en el rango seleccionado»; no dividir por un total cero. El punto/barra de ese grupo representa total `0`; el otro grupo se muestra normalmente.
- Rango sin datos en ambos grupos: los dos paneles muestran el mensaje vacío anterior y el gráfico muestra «Sin ingresos para comparar en el rango seleccionado».
