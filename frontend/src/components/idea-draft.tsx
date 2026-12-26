"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Lightbulb, Loader2, Sparkles, FileText } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { GenerationError } from "./generation-error";
import { SpecResult } from "./spec-result";
import { generateSpec, type Spec } from "@/lib/spec";

export function IdeaDraft() {
  const [name, setName] = useState("");
  const [idea, setIdea] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ spec: Spec; name: string } | null>(null);
  const output = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) {
      output.current?.focus({ preventScroll: true });
      output.current?.scrollIntoView({ block: "start" });
    }
  }, [result]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !idea.trim()) return;
    setError("");
    setBusy(true);
    try {
      const spec = await generateSpec(idea.trim());
      setResult({ spec, name: name.trim() || "Especificación técnica" });
    } catch (cause) {
      setError(cause instanceof Error && !(cause instanceof TypeError)
        ? cause.message : "Revisa tu conexión y vuelve a intentarlo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="panel" onSubmit={submit} aria-busy={busy} onChange={() => setError("")}>
        <div className="fields">
          <label htmlFor="name">Nombre del proyecto <span>(opcional)</span></label>
          <input id="name" placeholder="Ej. Reserva Fácil" value={name} maxLength={100}
            readOnly={busy} onChange={e => setName(e.target.value)} />
          <div className="row">
            <label htmlFor="idea">Descripción de tu idea</label>
            {!idea && <button type="button" className="example" onClick={() => {
              if (!name.trim()) setName("Reserva Fácil");
              setIdea("Quiero que los clientes de una peluquería puedan consultar horarios, reservar una cita y recibir un recordatorio. El equipo debe poder gestionar su agenda y bloquear los días festivos.");
              setError("");
              document.getElementById("idea")?.focus();
            }}><Lightbulb size={16} aria-hidden /> Usar ejemplo</button>}
          </div>
          <div className="editor">
            <Textarea id="idea" required maxLength={5000} readOnly={busy} value={idea}
              className="min-h-36 resize-y border-0 bg-transparent px-4 py-3.5 focus-visible:ring-0"
              placeholder="Quiero crear una plataforma que permita a los usuarios…"
              onChange={e => setIdea(e.target.value)} />
            <span>{idea.length} / 5000</span>
          </div>
          {error && <GenerationError message={error} canRetry={!!idea.trim()} />}
        </div>
        <div className="actions">
          <span role="status"><FileText size={17} aria-hidden />
            {busy ? "Preparando las seis secciones…" : "6 secciones en un documento"}
          </span>
          <button type="submit" className="primary" disabled={busy || !idea.trim()}>
            {busy ? <Loader2 className="spin" size={19} aria-hidden /> : <Sparkles size={19} aria-hidden />}
            {busy ? "Generando…" : "Generar especificación"}
          </button>
        </div>
      </form>
      {result && <div ref={output} tabIndex={-1} className="output">
        {error && <p>Se conserva la última especificación generada.</p>}
        <SpecResult {...result} />
      </div>}
    </>
  );
}
