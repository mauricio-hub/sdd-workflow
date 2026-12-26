# Objetivo del proyecto

Crear una plataforma impulsada por inteligencia artificial que permita a emprendedores sin conocimientos técnicos transformar una breve descripción de su idea de negocio en especificaciones de software completas, estructuradas y listas para su implementación.

## Propósito

Democratizar el desarrollo de productos digitales al facilitar el paso de una idea inicial a un plan técnico que puedan ejecutar desarrolladores o agentes de inteligencia artificial.

## Fuente de verdad

Consulta [Especificacion_de_producto_MVP.pdf](Especificacion_de_producto_MVP.pdf) antes de implementar. Si hay contradicciones o decisiones técnicas abiertas, consulta al usuario antes de avanzar con el cambio afectado.

## Monorepo y Docker (decisiones confirmadas)

- Mantén el frontend, el backend, los procesos en segundo plano y la configuración de infraestructura en un único repositorio.
- Dockeriza toda la aplicación desde el inicio. Ejecuta en contenedores todos los componentes propios y las dependencias locales, incluidas las bases de datos y las colas.
- Permite desarrollar, compilar y ejecutar pruebas desde Docker sin instalar los runtimes de la aplicación en el equipo anfitrión.

## Contexto del laboratorio

Antes de iniciar una etapa, revisa [el plan de estudio](plan-estudio.md) y [la bitácora](docs/agentic-engineering-roadmap.md). Explica el concepto y el comando antes de aplicarlos. Consulta la documentación oficial de cada herramienta antes de configurarla. Solicita aprobación para cambiar de etapa o ejecutar acciones destructivas. Registra decisiones, pruebas y pendientes al cerrar cada sesión.

## Estrategia de ramas

- Usa GitHub Flow con `main` como única rama permanente. Tras el commit inicial, trabaja en una rama corta por tarea y vuelve a integrar mediante pull request (PR).
- Antes de editar, revisa `git status -sb` y la rama actual. Conserva los cambios del usuario. Crea la rama desde `main` actualizada o reutiliza la rama de la tarea.
- Nombra las ramas `<tipo>/<número>-<descripción>` en inglés y kebab-case. Usa `feat`, `fix`, `docs`, `refactor`, `test`, `chore` o `ci`. Omite el número si aún no existe un issue. Ejemplo: `feat/42-export-markdown`.
- Mantén juntos los cambios de frontend, backend, pruebas y documentación que resuelvan el mismo requisito. En el PR enlaza el issue, la especificación si existe y las pruebas ejecutadas con sus resultados.
- Espera revisión y aprobación humana antes de integrar. Elimina la rama solo tras verificar la integración y obtener autorización.

## Stack actual y arquitectura prevista (§5)

El PDF define el objetivo del MVP. La versión actual genera un borrador síncrono mediante Next.js → NestJS → Groq. PostgreSQL y Redis se levantan con Compose. La persistencia, las colas, Supabase y el despliegue siguen pendientes. Verifica los scripts en cada package.json antes de proponer comandos.

| Tecnología | Responsabilidad |
| --- | --- |
| Next.js y TypeScript | Interfaz web responsive para usuarios sin conocimientos técnicos |
| Tailwind CSS y shadcn/ui | Estilos y componentes de interfaz |
| NestJS y TypeScript | Lógica de negocio y coordinación del flujo secuencial |
| PostgreSQL y Prisma | Persistencia de proyectos, requisitos, decisiones y especificaciones mediante ORM |
| Groq API | Generación de las seis secciones en POST /api/spec. La clave se mantiene en backend/.env |
| Redis y BullMQ | Colas, progreso y reintentos de tareas asíncronas |
| Supabase Auth y Storage | Autenticación y almacenamiento de documentos, respectivamente |
| Vercel y Railway | Despliegue de la plataforma |
| node:test | Pruebas del backend. Jest y Playwright son propuestas del PDF aún sin instalar |

Mantén un monolito modular. Separa interfaz, backend, persistencia e IA. La interfaz se comunica con NestJS. Organiza el backend en proyectos, descubrimiento, especificaciones, validación, exportación y autenticación. Aísla el proveedor de IA para poder sustituirlo.

## Directorios, convenciones y comandos

Mantén una responsabilidad por archivo. Define los prompts del sistema por tarea en `backend/src/prompts/` e impórtalos desde la integración de IA. Envía la descripción del usuario por separado.

Desde la raíz, usa `docker compose up --build --wait` para iniciar frontend, backend, PostgreSQL 17 y Redis. Comprueba el estado con `docker compose ps` y detén el entorno con `docker compose down`. Mantén los comandos comunes en el README de la raíz.

Usa npm workspaces y TypeScript estricto. Mantén Next.js en `frontend/` y reserva `backend/` para NestJS y sus workers. Cada aplicación tendrá su propio Dockerfile. En `frontend/src`, organiza rutas en `app`, componentes en `components` y utilidades en `lib`. Usa nombres en inglés, archivos kebab-case y componentes PascalCase.

Desde la raíz, inicia el frontend con `docker compose up --build frontend` en http://localhost:3000. Después de construir la imagen, ejecuta `docker compose run --rm frontend npm run typecheck` para verificar tipos y `docker compose run --rm frontend npm run build` para compilar. Solo `frontend/src` se monta en desarrollo. Reconstruye la imagen al cambiar dependencias o configuración.

## Flujo y principios de diseño (§§3–6)

1. Permite crear, guardar, retomar, editar y eliminar proyectos. Parte de un nombre y una descripción breve.
2. Analiza la idea, solicita aclaraciones ante vacíos o contradicciones y permite aceptar, modificar o rechazar sugerencias.
3. Genera visión, casos de uso, alcance, funcionalidades priorizadas, reglas, historias y criterios de aceptación. Espera la aprobación funcional antes de generar la parte técnica.
4. Genera arquitectura, tecnologías, datos, APIs, integraciones, requisitos no funcionales y plan por fases y tareas. Propón alternativas ante incompatibilidades.
5. Valida la coherencia. Permite editar o regenerar secciones en lenguaje natural y revisar los cambios. Nunca modifiques contenido aprobado sin autorización.
6. Permite aprobar y exportar el documento completo o secciones individuales en Markdown y PDF.

Usa prompts por etapa, contexto acumulado y especificaciones aprobadas. Valida cada respuesta contra su esquema JSON antes de guardarla como definitiva. Controla el consumo de tokens y evita llamadas redundantes.

## Errores, seguridad y rendimiento (§§4–6)

- Guarda el progreso automáticamente. Conserva los datos introducidos y la última versión válida. Explica el fallo en lenguaje sencillo y permite corregir, descartar o reintentar.
- Haz los reintentos idempotentes. Recupera tareas incompletas sin duplicar datos. Reintenta descargas sin regenerar documentos.
- Protege las credenciales, usa HTTPS y verifica que cada usuario solo acceda a sus proyectos y documentos.
- Apunta a menos de 2 segundos en operaciones habituales. Ejecuta generaciones de IA en segundo plano y muestra su progreso.

## Pruebas (§§4–6)

Automatiza los seis flujos anteriores, incluidos sus fallos. Comprueba el aislamiento entre usuarios, el rechazo de respuestas de IA inválidas, las aprobaciones, la recuperación sin pérdida de datos, los reintentos sin duplicados y ambas modalidades de exportación en los dos formatos.

## Límites del MVP (§§5 y 7)

- Evita microservicios, Kubernetes, bases vectoriales, RAG, sistemas multiagente y agentes autónomos.
- Entrega especificaciones. Excluye generar código o prototipos visuales, diseñar interfaces del producto descrito y ejecutar, desplegar o alojar las aplicaciones especificadas.
- Excluye integraciones directas con agentes de programación o gestores de proyectos, colaboración multiusuario, edición simultánea, aplicaciones móviles nativas, suscripciones, facturación, pagos y entrenamiento de modelos propios.
