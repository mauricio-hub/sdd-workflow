export class SpecError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export function readDescription(body: unknown): string {
  const value = body && typeof body === "object" && "descripcion" in body
    ? body.descripcion : undefined;
  if (typeof value !== "string" || !value.trim() || value.trim().length > 5000) {
    throw new SpecError(400, "Envía una descripción de entre 1 y 5000 caracteres en el campo descripcion.");
  }
  return value.trim();
}

const text = { type: "string" };
const list = { type: "array", items: text };
const properties = {
  vision: text,
  usuarios: list,
  funcionalidades: list,
  flujos: list,
  arquitectura: list,
  requisitos: list,
};

export const schema = {
  type: "object", properties, required: Object.keys(properties), additionalProperties: false,
};

export type Spec = { vision: string } & Record<Exclude<keyof typeof properties, "vision">, string[]>;

function nonEmpty(value: unknown) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateSpec(value: unknown): Spec {
  if (value && typeof value === "object" && Object.keys(value).length === schema.required.length &&
      Object.entries(properties).every(([key, rule]) => {
        const field = (value as Record<string, unknown>)[key];
        return rule.type === "string" ? nonEmpty(field)
          : Array.isArray(field) && field.length > 0 && field.every(nonEmpty);
      })) return value as Spec;
  throw new SpecError(502, "La especificación generada está incompleta o es inválida.");
}
