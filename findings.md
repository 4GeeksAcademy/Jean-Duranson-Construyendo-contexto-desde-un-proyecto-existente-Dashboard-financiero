# Hallazgos de Arquitectura y Convenciones

Este documento clasifica patrones observables y riesgos del repositorio actual. Cada hallazgo incluye una regla accionable.

## Arquitectura

- **Servicios aislados, pero acoplados por un contrato HTTP frágil.** El frontend solicita `/api/metrics` directamente desde [frontend/src/App.tsx](./frontend/src/App.tsx), mientras la ruta se define en [backend/app/routes.py](./backend/app/routes.py). Vite redirige `/api` al nombre Docker `backend` en [frontend/vite.config.ts](./frontend/vite.config.ts).
  - **Riesgo:** el contrato no está compartido ni versionado; cambios de nombres o tipos pueden romper el dashboard aunque backend y frontend compilen por separado.
  - **Regla:** mantener modelos compartidos o, como mínimo, un contrato OpenAPI generado y pruebas de contrato sobre `/api/metrics` y sus filtros.

- **El backend contiene lógica de dominio dentro de un módulo de rutas.** Generación, filtrado, agregación, comparación y alertas conviven con los endpoints en [backend/app/routes.py](./backend/app/routes.py).
  - **Riesgo:** más endpoints aumentarían el acoplamiento y dificultarían reutilizar la lógica fuera de FastAPI.
  - **Regla:** conservar controladores HTTP pequeños y extraer generación, filtros y cálculos a módulos de servicio/dominio con el mismo patrón probado que ya se usa para funciones puras.

- **La separación frontend de cálculo es positiva, pero solo cubre una parte del flujo.** [frontend/src/lib/financial-utils.ts](./frontend/src/lib/financial-utils.ts) contiene cálculos puros para KPI y datos mensuales; [frontend/src/App.tsx](./frontend/src/App.tsx) concentra carga, estado y presentación.
  - **Riesgo:** `App` puede convertirse en un contenedor monolítico si incorpora filtros o acciones adicionales.
  - **Regla:** mantener cálculos puros fuera de componentes React y mover acceso HTTP a un módulo de datos independiente cuando el frontend tenga más de una fuente o varias operaciones.

- **La fuente de datos es simulada y no persistente.** [backend/app/routes.py](./backend/app/routes.py) genera 360 movimientos con `random.seed(42)` y no usa una base de datos. [docker-compose.yml](./docker-compose.yml) no declara ningún servicio de almacenamiento.
  - **Riesgo:** el dashboard aparenta datos históricos, pero reinicios y cambios de semilla podrían producir conjuntos distintos y no existe persistencia real.
  - **Regla:** encapsular la generación mock detrás de una interfaz de repositorio o configuración explícita de demo, y no mezclar un repositorio real con datos aleatorios sin una bandera de entorno documentada.

- **Hay datos mock duplicados en dos fuentes diferentes.** El frontend conserva un conjunto histórico completo en [frontend/src/lib/mock-data.ts](./frontend/src/lib/mock-data.ts), pero `App` usa el endpoint del backend en [frontend/src/App.tsx](./frontend/src/App.tsx).
  - **Riesgo:** datos obsoletos o divergentes pueden confundirse con la fuente activa.
  - **Regla:** eliminar datos mock no usados o etiquetarlos claramente como fixtures de prueba; el único uso de datos de demo debe estar definido por un proveedor único.

- **El rango temporal visible puede no coincidir con los datos.** [frontend/src/App.tsx](./frontend/src/App.tsx) fija el período como `2024 - Full Year`, mientras [backend/app/routes.py](./backend/app/routes.py) genera meses relativos a `date.today()`.
  - **Riesgo:** la interfaz presenta una afirmación histórica incorrecta.
  - **Regla:** derivar el período desde las facetas del backend o desde los movimientos recibidos; nunca mantener el período como una constante desacoplada de los datos.

## Naming

- **Convenciones multilenguaje son consistentes internamente, no hay un idioma único.** El backend usa `snake_case` en campos como `create_date` y `operation_type`, mientras el frontend mantiene `camelCase` en `totalIncome` y `profitPercent`, por ejemplo en [backend/app/routes.py](./backend/app/routes.py) y [frontend/src/lib/financial-types.ts](./frontend/src/lib/financial-types.ts).
  - **Riesgo:** la traducción de nombres entre Pydantic y TypeScript es manual y propensa a divergencia.
  - **Regla:** mantener `snake_case` en la API/Python y `camelCase` en TypeScript solo mediante una transformación de contrato explícita y documentada; no renombrar campos ad hoc en componentes.

- **Los nombres financieros mezclan dominio y antónimos.** `outcome` representa egresos y existe junto con `income`, como se define en [backend/app/routes.py](./backend/app/routes.py) y [frontend/src/lib/financial-types.ts](./frontend/src/lib/financial-types.ts).
  - **Riesgo:** `outcome` puede interpretarse como “resultado” en lugar de gasto.
  - **Regla:** aceptar `outcome` como el contrato público actual, pero documentarlo como gasto/egreso y no introducir sinopsis como `expense`, `spending` o `cost` con semántica diferente.

- **Hay formato de comillas inconsistente en el frontend.** [frontend/src/App.tsx](./frontend/src/App.tsx) usa comillas dobles, mientras varios componentes usan comillas simples, por ejemplo [frontend/src/components/dashboard/kpi-row.tsx](./frontend/src/components/dashboard/kpi-row.tsx).
  - **Riesgo:** el estilo puede variar sin una herramienta de formato y dificultar revisiones.
  - **Regla:** ejecutar Prettier o aplicar una regla única de comillas en ESLint; los formatos en archivos nuevos deben coincidir con el formateador automático.

- **El proyecto usa nombres abreviados ambiguos en propiedades de gráficos.** Los datos mensuales usan `income`, `outcome` y `profitPercent` en [frontend/src/lib/financial-types.ts](./frontend/src/lib/financial-types.ts).
  - **Riesgo:** confusión cuando se agreguen retorno neto, margen, ingreso bruto o período.
  - **Regla:** conservar nombres específicos y semántica única; usar `profit_margin_percent` o su equivalente de dominio en lugar de mezclar `profitPercent` con otros cálculos sin documentarlos.

## Error Handling

- **El frontend pierde el diagnóstico original del error HTTP.** [frontend/src/App.tsx](./frontend/src/App.tsx) lanza un error con el estado HTTP, pero el bloque `.catch(() => ...)` descarta el objeto y muestra siempre el mismo mensaje.
  - **Riesgo:** operadores no pueden distinguir API caída, 404, 500 o fallo de red.
  - **Regla:** implementar un clasificador de error que preserve `status`, `message` y tipo de red, registrando un detalle técnico y mostrando al usuario una copia segura y específica.

- **No hay cancelación ni protección contra actualizaciones fuera de montaje.** [frontend/src/App.tsx](./frontend/src/App.tsx) ejecuta un `fetch` dentro de `useEffect` sin `AbortController`.
  - **Riesgo:** navegación o desmontaje rápido pueden provocar efectos tardíos y solicitudes innecesarias.
  - **Regla:** usar `AbortController` en el efecto o una utilidad de fetching que anule solicitudes al limpiar el efecto.

- **Las respuestas HTTP muestran un único estado cargando/error sin reintento.** [frontend/src/App.tsx](./frontend/src/App.tsx) controla `loading` y `error`, pero no ofrece reintento ni estado parcial.
  - **Riesgo:** una falla transitoria deja al usuario sin una acción de recuperación.
  - **Regla:** exponer una acción “Reintentar” y diferenciar `loading inicial`, `refresh` y `error con datos anteriores` si se incorporan recargas.

- **CORS está configurado para aceptar cualquier origen con credenciales.** [backend/app/main.py](./backend/app/main.py) usa `allow_origins=["*"]` junto con `allow_credentials=True`.
  - **Riesgo:** es una configuración demasiado permisiva para una API que deje de ser una demo pública y una combinación que puede producir comportamiento inesperado en navegadores.
  - **Regla:** para producción, reemplazar `*` por una lista de orígenes explícita y habilitar credenciales solo si son necesarias y soportadas.

- **No hay manejo de errores de dominio en el backend más allá de validación automática.** [backend/app/routes.py](./backend/app/routes.py) depende de Pydantic/FastAPI para parámetros y no define handlers personalizados.
  - **Riesgo:** evoluciones futuras pueden devolver trazas o respuestas inconsistentes ante fallos internos.
  - **Regla:** mantener handlers explícitos para validación y errores conocidos, con respuestas JSON estructuradas y logging sin información sensible.

## Testing

- **El backend tiene una cobertura amplia de rutas y filtros.** [backend/tests/test_routes.py](./backend/tests/test_routes.py) verifica health, filtros, B2B/B2C, facets, resúmenes, categorías y alertas; la suite pasó con 15 pruebas.
  - **Fortaleza:** protege comportamientos principales mediante `TestClient`.
  - **Regla:** conservar pruebas por endpoint y agregar casos límite nuevos junto a cada filtro o cálculo.

- **Las pruebas frontend cubren cálculos puros, no integración.** [frontend/src/lib/financial-utils.test.ts](./frontend/src/lib/financial-utils.test.ts) contiene cinco pruebas de KPI, agregación y formatos.
  - **Riesgo:** no prueban `fetch`, estados de carga/error, renderizado de componentes ni proxy Vite.
  - **Regla:** mantener tests unitarios para utilidades y agregar pruebas de `App` con API mock, además de pruebas HTTP contra el proxy y al menos un flujo de navegador.

- **No se encontraron workflows CI.** La inspección del directorio `.github` no encontró archivos de CI ni tareas automatizadas.
  - **Riesgo:** lint, test y build pueden quedar fuera de Pull Requests.
  - **Regla:** añadir un workflow CI que ejecute backend `pytest`, frontend `npm test`, `npm run lint` y `npm run build` en cambios relevantes.

- **Los tests dependientes de fecha pueden volverse frágiles.** [backend/app/routes.py](./backend/app/routes.py) usa `date.today()` y [backend/tests/test_routes.py](./backend/tests/test_routes.py) utiliza rangos conocidos sin congelar el reloj.
  - **Riesgo:** la semántica relativa al año actual puede producir expectativas diferentes si cambian calendario o mes.
  - **Regla:** inyectar `today` o una fecha fija en la generación de datos para pruebas y hacer que endpoints generados sean deterministas en un contexto dado.

- **El setup de tests backend modifica `sys.path` manualmente.** [backend/tests/conftest.py](./backend/tests/conftest.py) calcula la raíz e inserta el backend en `sys.path`.
  - **Riesgo:** el hack puede ocultar problemas de empaquetado o depender de dónde se ejecuta pytest.
  - **Regla:** preferir configuración estándar con `pythonpath = ["backend"]` o ejecución instalada mediante empaquetado; eliminar la modificación manual cuando ya esté cubierta por configuración.

## DX

- **Docker Compose ofrece arranque rápido, pero no define readiness.** [docker-compose.yml](./docker-compose.yml) usa `depends_on` sin health check y los Dockerfiles exponen el debug port.
  - **Riesgo:** el frontend puede iniciarse antes de que el backend esté listo y el arranque no garantiza que el usuario pueda usar la API.
  - **Regla:** agregar healthchecks en ambos servicios y usar una condición `service_healthy` para que frontend espere al backend.

- **Las instrucciones de ejecución están duplicadas y deben mantenerse sincronizadas.** [README.md](./README.md) y [README.es.md](./README.es.md) contienen por separado los puertos y comandos.
  - **Riesgo:** una modificación de Compose puede dejar una versión desactualizada.
  - **Regla:** mantener un README principal verificable contra Compose y no declarar comandos o puertos en documentación secundaria sin una prueba o enlace cruzado.

- **El frontend tiene scripts completos, pero el backend carece de scripts de tarea equivalentes.** [frontend/package.json](./frontend/package.json) ofrece test, build y lint; [backend/requirements.txt](./backend/requirements.txt) solo enumera dependencias.
  - **Riesgo:** ejecutores inconsistentes y comandos distintos entre desarrolladores.
  - **Regla:** documentar un único comando backend de test y lint, o añadir una configuración común como `[tool.pytest.ini_options]` y scripts Make/Task.

- **La regla de VS Code de TypeScript es estricta, pero no se ejecuta documentación automática.** [frontend/tsconfig.app.json](./frontend/tsconfig.app.json) activa `noUnusedLocals`, `noUnusedParameters` y `noFallthroughCasesInSwitch`; [frontend/eslint.config.js](./frontend/eslint.config.js) aplica reglas recomendadas de JS/TS y hooks.
  - **Fortaleza:** reduce errores triviales en compilación y lint.
  - **Regla:** exigir build y lint en CI y no desactivar las banderas estrictas localmente sin una justificación registrada.

- **No hay un directorio de reglas ni memory bank presentes.** [AGENTS.md](./AGENTS.md) indica revisar `.agents/rules`, `.agents/skills` y `memory-bank`, pero estos directorios no existen en el estado inspeccionado.
  - **Riesgo:** los agentes no tienen convenciones persistentes ni memoria operativa del proyecto.
  - **Regla:** crear `.agents/rules`, `.agents/skills` y `memory-bank` solo con reglas derivadas de código verificable, no documentos generales; mantener esta lista y `findings.md` sincronizados.
