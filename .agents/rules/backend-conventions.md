# backend-conventions

## Nombre

Convenciones del backend FastAPI y del modelo financiero.

## Alcance

Aplica a archivos bajo `backend/`, especialmente a `backend/app/main.py`, `backend/app/routes.py` y `backend/tests/`.

## Justificación

El backend centraliza generación de datos, filtros, agregaciones, comparaciones y alertas en [backend/app/routes.py](../../backend/app/routes.py). Mantener convenciones específicas evita que las rutas crezcan sin control y protege el contrato HTTP usado por [frontend/src/App.tsx](../../frontend/src/App.tsx).

## Guia especifica del proyecto

- Mantener el router con FastAPI y usar Pydantic para los modelos públicos.
  - Ejemplo real:

    ```python
    class FinancialMovement(BaseModel):
        create_date: date
        amount: float
        operation_type: OperationType
        category: Category
        business_type: BusinessType
    ```

  - Agregar nuevos campos a [backend/app/routes.py](../../backend/app/routes.py) mediante `Literal` o `BaseModel`, no con diccionarios sin esquema.

- Mantener rutas HTTP delgadas y extraer lógica reutilizable a funciones puras.
  - Ejemplo real:

    ```python
    @router.get("/api/metrics/summary")
    def get_metrics_summary(...):
        movements = generate_mock_movements(seed=42)
        filtered = filter_movements(...)
        return summarize_movements(filtered, group_by)
    ```

  - Cuando crezca el número de rutas, separar funciones como `summarize_movements`, `calculate_net_value` y `detect_outcome_alerts` en módulos de dominio o servicio.

- Mantener `snake_case` en la API Python y documentar la traducción al contrato TypeScript.
  - Campos reales: `create_date`, `operation_type`, `business_type` y `top_categories`.
  - El frontend debe conservar el contrato recibido en [frontend/src/lib/financial-types.ts](../../frontend/src/lib/financial-types.ts) y transformar nombres solo si existe una capa explícita de adaptación.

- Mantener `outcome` como nombre de contrato cuando represente egresos.
  - Definido como `Literal["income", "outcome"]` en [backend/app/routes.py](../../backend/app/routes.py).
  - En documentación, UI y comentarios, describirlo como “egreso/outcome”. No mezclarlo con “resultado” o con nuevos sinónimos como `expense` dentro del mismo modelo.

- Mantener datos demo detrás de una interfaz o configuración explícita.
  - [backend/app/routes.py](../../backend/app/routes.py) usa actualmente `random.seed(42)` y genera 360 movimientos.
  - Si se añade persistencia real, no mezclarla silenciosamente con datos aleatorios. Separar el repositorio demo del repositorio persistente y hacer visible la fuente usada.

- Configurar CORS según el entorno.
  - [backend/app/main.py](../../backend/app/main.py) permite actualmente cualquier origen para la demo.
  - En desarrollo local, mantener solo los orígenes necesarios. En producción, reemplazar `allow_origins=["*"]` por una lista explícita y habilitar credenciales únicamente si son necesarias.

- Conservar códigos y respuestas FastAPI consistentes.
  - Usar modelos `response_model` para endpoints públicos como `/api/metrics` y `/api/metrics/facets`.
  - Agregar validación con Pydantic y handlers explícitos solo para categorías de error que el cliente necesita distinguir.
  - No ocultar excepciones internas detrás de mensajes HTTP ambiguos.

- Congelar el tiempo en pruebas cuando la generación depende de `date.today()`.
  - [backend/app/routes.py](../../backend/app/routes.py) calcula meses relativos a la fecha actual.
  - Las pruebas deben inyectar o fijar una fecha conocida en lugar de asumir que hoy es enero 2024 o diciembre 2026.
