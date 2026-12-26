# Laboratorio de ingeniería de software con agentes

El [plan de estudio](../plan-estudio.md) define la metodología. El [PDF](../Especificacion_de_producto_MVP.pdf) define el alcance del producto. El usuario aprobó el roadmap tras la fase 0.

## Roadmap

| Etapa | Objetivo y evidencia de cierre | Estado |
| --- | --- | --- |
| 0 | Diagnosticar la aplicación y acordar tres ejercicios | Aprobada |
| 1 | Preparar Git, GitHub y AGENTS.md. Verificar el primer commit y el remoto autorizado | En curso |
| 2 | Aprender SDD con OpenSpec. Documentar requisitos y criterios de aceptación | Pendiente |
| 3 | Descargar Markdown. Vincular issue, rama, especificación, pruebas, revisión, PR y archivado | Pendiente |
| 4 | Extraer tareas repetibles en skills y comprobar su utilidad con ejemplos | Pendiente |
| 5 | Incorporar MCP y GitHub Actions. Verificar permisos y controles de PR | Pendiente |
| 6 | Gestionar proyectos e historial con Prisma, PostgreSQL y Supabase Auth. Probar aislamiento y recuperación | Pendiente |
| 7 | Diseñar el entorno de trabajo del agente (harness). Probar límites, detección de fallos y recuperación | Pendiente |
| 8 | Ensayar trabajo con ramas y worktrees. Comprobar compatibilidad de Orca con Codex antes de incorporarlo | Pendiente |
| 9 | Generar y regenerar secciones con BullMQ, Redis y progreso visible. Probar reintentos y protección de contenido aprobado | Pendiente |
| 10 | Reproducir el flujo completo y defender las decisiones en una entrevista | Pendiente |

## Ejercicios y criterios de éxito

1. **Exportar Markdown.** Reutilizar el formato de la copia, generar un nombre seguro y descargar las seis secciones sin llamar de nuevo a Groq.
2. **Proyectos e historial.** Crear, consultar, editar y eliminar proyectos. Recuperar versiones y demostrar que otro usuario no puede acceder a ellas.
3. **Generación asíncrona.** Coordinar cambios independientes en API, worker e interfaz mediante contratos acordados. Revisar la integración de forma independiente y demostrar que un fallo parcial conserva las secciones aprobadas.

La orquestación multiagente se aplica al desarrollo. El producto mantiene el flujo secuencial del MVP.

## Bitácora

### Fase 0 · Diagnóstico

- El formulario de Next.js consume NestJS y Groq. Hay pruebas con node:test. PostgreSQL y Redis aún no intervienen en la generación.
- Un contenedor desactualizado siguió usando Gemini. Se incorporó GET /api/health para identificar el proveedor cargado. Esta comprobación no valida la clave.

### Etapa 1 · Git local y contexto

- Herramientas incorporadas hasta aquí: Codex, Git local y AGENTS.md. Rama inicial elegida: main.
- Concepto: el directorio de trabajo contiene los archivos, el índice prepara la selección y el commit registra una versión local. Publicarla requiere un paso independiente.
- Se corrigieron las referencias de AGENTS.md al proveedor y las pruebas. Git confirma que backend/.env y backend/dist están excluidos. Las plantillas .env.example se conservan.
- El agente y el propietario de la carpeta usan cuentas de Windows distintas. Para las comprobaciones se indicó la ruta exacta del repositorio solo durante cada comando, sin modificar la configuración global.
- El entorno del agente impidió crear .git/index.lock al ejecutar git add. El índice sigue vacío.

### Etapa 1 · Estrategia de ramas

- Adoptamos [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow). Una rama corta aísla un cambio y permite revisarlo antes de integrarlo en `main`. El MVP tiene una sola línea de entrega, por lo que omitimos una rama permanente `develop`.
- Convención propia del laboratorio: prefijo por tipo y número del issue cuando exista. Las reglas para agentes están en [AGENTS.md](../AGENTS.md#estrategia-de-ramas).
- Ejemplo para exportar Markdown si el issue fuese el 42: desde `main` actualizada, `git switch -c feat/42-export-markdown` crea la rama y cambia a ella. Verifica con `git status -sb`. El número es ilustrativo.
- El agente prepara el cambio y aporta pruebas. El responsable humano revisa los criterios de aceptación y autoriza la integración.
- Estado comprobado: `main` sin commits y sin remoto. La estrategia está documentada. Aún no hay protección de ramas en GitHub.
- Próximos pasos: revisar la selección, registrar el primer commit, acordar el repositorio de GitHub y verificar el remoto. Solicitar aprobación antes de comenzar la etapa 2.

En cada sesión registra el objetivo, las decisiones humanas, las acciones del agente, la evidencia de validación, los fallos y el siguiente paso.
