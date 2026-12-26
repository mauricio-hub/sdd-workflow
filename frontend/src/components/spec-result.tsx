import { Check, Copy, Layers, ListChecks, Target, Users, Workflow, Boxes } from "lucide-react";
import { useState } from "react";
import type { Spec } from "@/lib/spec";

const sections = [
  ["vision", "Visión", Target],
  ["usuarios", "Usuarios", Users],
  ["funcionalidades", "Funcionalidades", Boxes],
  ["flujos", "Flujos", Workflow],
  ["arquitectura", "Arquitectura", Layers],
  ["requisitos", "Requisitos", ListChecks],
] as const;

export function SpecResult({ spec, name }: { spec: Spec; name: string }) {
  const [copy, setCopy] = useState("Copiar");
  async function copyResult() {
    const content = sections.map(([key, title]) => {
      const value = spec[key];
      return "## " + title + "\n" + (Array.isArray(value) ? value.map(x => "- " + x).join("\n") : value);
    });
    try {
      await navigator.clipboard.writeText(["# " + name, ...content].join("\n\n"));
      setCopy("Copiado");
    } catch {
      setCopy("Copia manualmente");
    }
    setTimeout(() => setCopy("Copiar"), 2500);
  }
  return (
    <article className="panel result" aria-label="Especificación generada">
      <div className="result-heading">
        <div>
          <span className="ready"><Check size={15} aria-hidden /> Especificación generada</span>
          <h2>{name}</h2>
        </div>
        <button type="button" className="secondary" onClick={copyResult} aria-live="polite">
          <Copy size={16} aria-hidden /> {copy}
        </button>
      </div>
      {sections.map(([key, title, Icon]) => {
        const value = spec[key];
        return (
          <section key={key} className={key}>
            <h3><Icon size={19} aria-hidden /> {title}</h3>
            {Array.isArray(value)
              ? <ul>{value.map((item, i) => <li key={i}>{item}</li>)}</ul>
              : <p>{value}</p>}
          </section>
        );
      })}
    </article>
  );
}
