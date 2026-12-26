import { schema, SpecError, validateSpec, type Spec } from "./spec";
import { specSystemPrompt } from "./prompts/spec-system-prompt";

export const provider = "groq";

async function badRequestError(response: Response, strict: boolean): Promise<SpecError | null> {
  const data = await response.json().catch(() => null);
  const error = data?.error;
  const code = typeof error?.code === "string" ? error.code : "";
  const reason = [code, error?.param, error?.message].join(" ");
  if (/model_decommissioned|model_not_found|model.*(decommissioned|does not exist)/i.test(reason)) {
    return new SpecError(502, "Modelo de Groq no disponible. Configura GROQ_MODEL con un modelo activo.");
  }
  if (/organization_restricted|permissions?|access denied|not allowed|model_blocked/i.test(reason)) {
    return new SpecError(503, "Groq restringió el acceso. Revisa los permisos de la organización y del modelo.");
  }
  if (/context_length|too many tokens|reduce the length/i.test(reason)) {
    return new SpecError(400, "La solicitud supera el contexto del modelo. Reduce la descripción.");
  }
  if (/response_format|json[_ ]schema|structured outputs?|json_validate_failed|invalid_schema/i.test(reason)) {
    return strict ? null : new SpecError(502, "Groq rechaz? ambos formatos JSON. Verifica que GROQ_MODEL admita JSON.");
  }
  const id = response.headers.get("x-request-id");
  const ref = id && /^req_[a-z0-9_-]{5,80}$/i.test(id) ? ` Referencia: ${id}.` : "";
  return new SpecError(502, "Groq rechazó la solicitud (HTTP 400)." + ref);
}

function providerError(status: number): SpecError {
  switch (status) {
    case 401: return new SpecError(503, "Groq rechazó la clave del servidor.");
    case 403: return new SpecError(503, "Groq denegó el acceso. Revisa los permisos del proyecto.");
    case 404: return new SpecError(502, "Groq no encontró el modelo. Revisa GROQ_MODEL.");
    case 422: return new SpecError(422, "Groq no pudo procesar la descripción.");
    case 429: return new SpecError(429, "Límite de Groq alcanzado. Inténtalo más tarde.");
    default: return status >= 500
      ? new SpecError(503, "Groq no está disponible. Reintenta más tarde.")
      : new SpecError(502, `Groq rechazó la solicitud (HTTP ${status}). Revisa el modelo y el esquema.`);
  }
}

export async function generateSpec(description: string, env: NodeJS.ProcessEnv): Promise<Spec> {
  const key = env["GROQ-API-KEY"]?.trim() || env.GROQ_API_KEY?.trim();
  if (!key) throw new SpecError(503, "Falta configurar GROQ-API-KEY en el backend.");
  const signal = AbortSignal.timeout(60000);
  try {
    const request = (strict: boolean) => fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", signal, redirect: "error",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: strict ? specSystemPrompt :
            specSystemPrompt + "\nDevuelve solo un objeto JSON que cumpla este esquema: " + JSON.stringify(schema) },
          { role: "user", content: description },
        ],
        response_format: strict ? {
          type: "json_schema",
          json_schema: { name: "spec", strict: true, schema },
        } : { type: "json_object" },
      }),
    });
    let response = await request(true);
    if (response.status === 400) {
      const failure = await badRequestError(response, true);
      if (failure) throw failure;
      response = await request(false);
      if (response.status === 400) throw await badRequestError(response, false);
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw providerError(response.status);
    }
    const choice = (await response.json())?.choices?.[0];
    if (choice?.finish_reason === "content_filter" || choice?.message?.refusal) {
      throw new SpecError(422, "Groq bloqueó el contenido. Reformula la descripción.");
    }
    if (choice?.finish_reason !== "stop" || typeof choice.message?.content !== "string") {
      throw new SpecError(502, "Groq no completó la especificación.");
    }
    return validateSpec(JSON.parse(choice.message.content));
  } catch (error) {
    if (error instanceof SpecError) throw error;
    if (signal.aborted) throw new SpecError(504, "Groq tardó demasiado. Vuelve a intentarlo.");
    if (error instanceof SyntaxError) throw new SpecError(502, "Groq devolvió JSON inválido.");
    throw new SpecError(503, "No fue posible conectar con Groq.");
  }
}
