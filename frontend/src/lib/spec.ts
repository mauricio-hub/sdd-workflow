const lists = ["usuarios", "funcionalidades", "flujos", "arquitectura", "requisitos"] as const;
export type Spec = { vision: string } & Record<typeof lists[number], string[]>;

function isSpec(data: unknown): data is Spec {
  if (!data || typeof data !== "object") return false;
  const fields = data as Record<string, unknown>;
  return typeof fields.vision === "string" && !!fields.vision.trim() && lists.every(key => {
    const list = fields[key];
    return Array.isArray(list) && list.length > 0 &&
      list.every(item => typeof item === "string" && item.trim());
  });
}

export async function generateSpec(descripcion: string): Promise<Spec> {
  const response = await fetch("/api/spec", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ descripcion }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(typeof data?.message === "string" ? data.message : "No se pudo completar la solicitud.");
  }
  if (!isSpec(data)) throw new Error("La respuesta está incompleta. Vuelve a generar la especificación.");
  return data;
}
