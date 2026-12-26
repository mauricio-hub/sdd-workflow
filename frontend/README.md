# Frontend

La pantalla inicial usa Next.js 16 con App Router, React 19, TypeScript estricto y Tailwind CSS 4. La configuración de shadcn/ui está en [components.json](components.json).

## Desarrollo con Docker

Ejecuta los comandos desde la raíz del monorepo. Sigue el [inicio rápido](../README.md#inicio-rápido) para construir la imagen y levantar el servidor.

Compose monta únicamente `frontend/src/` en el contenedor. Los cambios en esa carpeta se reflejan durante el desarrollo. Si modificas dependencias, configuración o el Dockerfile, vuelve a ejecutar `docker compose up --build frontend`.

## Dónde editar

| Archivo | Responsabilidad |
| --- | --- |
| [src/app/page.tsx](src/app/page.tsx) | Pantalla inicial |
| [src/app/layout.tsx](src/app/layout.tsx) | Idioma y metadatos |
| [src/app/globals.css](src/app/globals.css) | Estilos globales y colores |
| [src/components/idea-draft.tsx](src/components/idea-draft.tsx) | Formulario, ejemplo y estado de generación |
| [src/app/api/spec/route.ts](src/app/api/spec/route.ts) | Envío al backend por la red de Compose mediante BACKEND_URL |
| [src/components/generation-error.tsx](src/components/generation-error.tsx) | Error recuperable y botón de reintento |
| [src/components/spec-result.tsx](src/components/spec-result.tsx) | Presentación de las seis secciones y copia en Markdown |
| [src/components/ui/textarea.tsx](src/components/ui/textarea.tsx) | Campo de texto reutilizable |

## Verificación

Con la imagen construida, comprueba los tipos y la compilación de producción en contenedores temporales.

```sh
docker compose run --rm frontend npm run typecheck
docker compose run --rm frontend npm run build
```

Carga el ejemplo y pulsa **Generar especificación**. Solo se envía la descripción. El nombre opcional se usa como título local. Comprueba el indicador de carga, las seis secciones y la copia. Si el servidor falla, el formulario conserva el texto y el último resultado. Recargar la página elimina ambos.
