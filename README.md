# SDD

El objetivo del proyecto es convertir una idea de negocio en especificaciones funcionales y técnicas listas para implementar.

Describe una idea en el frontend y pulsa **Generar especificación**. Next.js envía la descripción al backend mediante `POST /api/spec`. Puedes copiar las seis secciones generadas antes de recargar la página. La persistencia de proyectos y las colas siguen pendientes.

## Inicio rápido

Necesitas Docker con Compose v2, el motor en ejecución y los puertos locales 3000 y 3001 libres. La primera compilación requiere Internet. Si falta `backend/.env`, créalo a partir de [la plantilla](backend/.env.example). La clave de Groq solo es necesaria para generar especificaciones.

Desde la raíz del repositorio, ejecuta

```sh
docker compose up --build --wait
```

Compose deja los cuatro servicios en segundo plano y espera a que pasen sus comprobaciones de salud. Abre [el frontend](http://localhost:3000) o [prueba la API](backend/README.md) en el puerto 3001. La [comprobación del backend](http://127.0.0.1:3001/api/health) identifica el proveedor sin consumir cuota de Groq.

| Tarea | Comando desde la raíz |
| --- | --- |
| Ver estado | `docker compose ps` |
| Seguir registros | `docker compose logs -f` |
| Probar el backend | `docker compose run --rm backend npm test` |
| Comprobar tipos del frontend | `docker compose run --rm frontend npm run typecheck` |
| Compilar el frontend | `docker compose run --rm frontend npm run build` |
| Detener y conservar datos | `docker compose down` |

PostgreSQL 17 (`postgres:5432`) y Redis (`redis:6379`) usan volúmenes persistentes y puertos internos. El backend recibe `DATABASE_URL` y `REDIS_URL`. La contraseña predeterminada es solo para desarrollo local. Para cambiarla antes del primer arranque, define `POSTGRES_PASSWORD` en el archivo `.env` de la raíz siguiendo [.env.example](.env.example). Cambiar la variable después no actualiza una base ya inicializada.

## Estructura del monorepo

| Ruta | Contenido |
| --- | --- |
| [frontend/](frontend/README.md) | Aplicación Next.js, Dockerfile y comandos de verificación |
| [backend/](backend/README.md) | API de generación con Groq y pruebas |
| [compose.yaml](compose.yaml) | Servicios locales de Docker Compose |
| [package.json](package.json) | Workspaces de npm y scripts compartidos |
| [.env.example](.env.example) | Configuración local de PostgreSQL y servicios opcionales |

Consulta la [especificación del MVP](Especificacion_de_producto_MVP.pdf) para conocer el alcance y [AGENTS.md](AGENTS.md) para las convenciones de desarrollo.
