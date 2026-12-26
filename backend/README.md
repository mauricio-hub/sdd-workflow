# Backend

Consulta `GET http://127.0.0.1:3001/api/health` para identificar el proveedor cargado. Debe devolver `{"provider":"groq"}`. Esta ruta no valida credenciales ni consume cuota.

## Generar una especificación

`POST /api/spec` recibe JSON con `descripcion` (texto de 1 a 5000 caracteres tras recortar espacios). Devuelve un borrador en español. Espera la respuesta de Groq hasta 60 segundos, sin persistencia ni cola. La ruta es local y no tiene autenticación. Cada generación real puede consumir cuota.

Si aún no tienes `backend/.env`, copia [la plantilla](.env.example) y completa `GROQ-API-KEY`. También se acepta `GROQ_API_KEY`. El modelo predeterminado es `openai/gpt-oss-20b`. Reinicia el servicio después de modificar el archivo.

Desde la raíz ejecuta `docker compose up --build -d backend`. Para probar en PowerShell usa

```powershell
$body = @{ descripcion = "Una agenda de citas para peluquerías" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3001/api/spec -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)) | ConvertTo-Json -Depth 6
```

Ejemplo abreviado de respuesta HTTP 200

```json
{
  "vision": "Facilitar las reservas en peluquerías.",
  "usuarios": ["Clientes y personal de recepción"],
  "funcionalidades": ["Consultar horarios y reservar citas"],
  "flujos": ["Elegir hora, confirmar y recibir comprobante"],
  "arquitectura": ["API de reservas con base de datos relacional"],
  "requisitos": ["Impedir dos reservas para el mismo profesional y horario"]
}
```

Los errores incluyen `statusCode` y `message`. Los códigos son 400 para entrada inválida, 422 para contenido bloqueado, 429 para cuota agotada, 502 para rechazo o respuesta inválida del proveedor, 503 para configuración o servicio no disponible y 504 para tiempo agotado.

Tras construir la imagen, ejecuta `docker compose run --rm backend npm test` para compilar y probar con Groq simulado. Reconstruye la imagen después de cambiar el código.

## Arquitectura prevista

Según la [sección 5 de la especificación del MVP](../Especificacion_de_producto_MVP.pdf#page=3), el backend será un monolito modular con NestJS y TypeScript.

- **NestJS** coordinará autenticación, proyectos, descubrimiento, especificaciones, validación y exportación.
- **PostgreSQL 17 y Prisma** conservarán proyectos, requisitos y decisiones. La base de datos se ejecutará en Docker, sin depender de instalaciones locales.
- **Redis y BullMQ** gestionarán las generaciones en segundo plano, su progreso y los reintentos.
- **Groq** genera el borrador actual y el backend valida las seis secciones.
- **Supabase Auth y Storage** gestionarán la identidad y el almacenamiento de documentos.

