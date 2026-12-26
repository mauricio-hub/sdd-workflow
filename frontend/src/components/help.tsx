"use client";

import { useRef } from "react";
import { HelpCircle, X } from "lucide-react";

export function Help() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="help" onClick={() => dialog.current?.showModal()}>
        <HelpCircle size={17} aria-hidden /> Cómo funciona
      </button>
      <dialog ref={dialog} aria-labelledby="help-title">
        <button aria-label="Cerrar" onClick={() => dialog.current?.close()}><X size={20} /></button>
        <h2 id="help-title">Cómo funciona</h2>
        <ol>
          <li>Escribe qué problema quieres resolver, para quién y qué acciones podrán realizar los usuarios.</li>
          <li>Al generar, enviaremos la descripción a Groq. Evita incluir datos privados.</li>
          <li>Revisa las seis secciones y copia el resultado antes de salir. El borrador solo se conserva en esta página.</li>
        </ol>
      </dialog>
    </>
  );
}
