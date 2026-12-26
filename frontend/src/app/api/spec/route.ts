export async function POST(request: Request) {
  const base = process.env.BACKEND_URL ?? "http://127.0.0.1:3001";
  const timeout = AbortSignal.timeout(65000);
  try {
    const response = await fetch(new URL("/api/spec", base), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
      signal: AbortSignal.any([request.signal, timeout]),
      redirect: "error",
    });
    return Response.json(await response.json(), { status: response.status });
  } catch {
    return Response.json({
      message: timeout.aborted ? "La generación tardó demasiado. Inténtalo de nuevo."
        : "No pudimos conectar con el servidor. Comprueba que el backend esté activo.",
    }, { status: timeout.aborted ? 504 : 503 });
  }
}
