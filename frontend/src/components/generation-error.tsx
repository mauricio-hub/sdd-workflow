import { AlertCircle, RotateCcw } from "lucide-react";

export function GenerationError({ message, canRetry }: { message: string; canRetry: boolean }) {
  return (
    <div className="error" role="alert">
      <AlertCircle size={20} aria-hidden />
      <div><strong>No se pudo generar la especificación</strong><p>{message}</p></div>
      {canRetry && <button type="submit"><RotateCcw size={15} aria-hidden /> Reintentar</button>}
    </div>
  );
}
