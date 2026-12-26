import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Generador de especificaciones | SDD",
  description: "Describe tu idea de negocio en tus propias palabras.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
