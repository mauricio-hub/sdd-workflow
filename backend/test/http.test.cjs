const { test } = require("node:test");
const assert = require("node:assert/strict");
process.env["GROQ-API-KEY"] = "test";
const { createApp } = require("../dist/main");

test("POST /api/spec valida la entrada y responde con JSON", async t => {
  const app = await createApp();
  t.after(() => app.close());
  await app.listen(0, "127.0.0.1");
  const url = (await app.getUrl()) + "/api/spec";
  const health = await fetch(new URL("/api/health", url));
  assert.deepEqual(await health.json(), { provider: "groq" });
  const request = fetch;
  const post = body => request(url, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  const spec = {
    vision: "Turnos", usuarios: ["Clientes"], funcionalidades: ["Reservar"],
    flujos: ["Elegir hora"], arquitectura: ["API"], requisitos: ["Validar hora"],
  };
  const mock = t.mock.method(global, "fetch", async () => Response.json({
    choices: [{ finish_reason: "stop", message: { content: JSON.stringify(spec) } }],
  }));
  assert.equal((await post({ descripcion: " " })).status, 400);
  assert.equal(mock.mock.callCount(), 0);
  const response = await post({ descripcion: "Agenda de turnos" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), spec);
});
