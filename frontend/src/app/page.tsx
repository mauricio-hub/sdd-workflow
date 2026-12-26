import { Layers } from "lucide-react";
import { IdeaDraft } from "@/components/idea-draft";
import { Blueprint } from "@/components/blueprint";
import { Help } from "@/components/help";

export default function Home() {
  return (
    <>
      <header>
        <div className="bar">
          <span className="brand"><span><Layers size={23} aria-hidden /></span> SDD</span>
          <span className="product">Generador de especificaciones</span>
          <Help />
        </div>
      </header>
      <main>
        <div className="intro">
          <div>
            <h1>Describe tu <em>idea</em></h1>
            <p>Convierte una breve descripción en una especificación técnica con inteligencia artificial.</p>
          </div>
          <Blueprint />
        </div>
        <IdeaDraft />
      </main>
    </>
  );
}
