const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readDescription } = require("../dist/spec");
const { generateSpec } = require("../dist/groq");
const { specSystemPrompt } = require("../dist/prompts/spec-system-prompt");

const env = { "GROQ-API-KEY": "test" };
const spec = {
  vision: "Reservar citas", usuarios: ["Clientes"], funcionalidades: ["Agendar"],
  flujos: ["Elegir fecha y confirmar"], arquitectura: ["API"], requisitos: ["Evitar solapamientos"],
};
const answer = text => Response.json({ choices: [
  { finish_reason: "stop", message: { content: text } },
] });

test("reintenta solo una vez si Groq rechaza el esquema y valida el JSON alternativo", async t => {
  const rejected = () => Response.json({ error: { param: "response_format" } }, { status: 400 });
  const call = t.mock.method(global, "fetch", async () => rejected());
  call.mock.mockImplementationOnce(async () => answer(JSON.stringify(spec)), 1);
  assert.deepEqual(await generateSpec("citas", env), spec);
  const body = JSON.parse(call.mock.calls[1].arguments[1].body);
  assert.equal(body.response_format.type, "json_object");
  assert.match(body.messages[0].content, /"required"/);
  await assert.rejects(generateSpec("citas", env), /ambos formatos/);
  assert.equal(call.mock.callCount(), 4);
  call.mock.mockImplementationOnce(async () => answer("{}"), 5);
  await assert.rejects(generateSpec("citas", env), /incompleta/);
});

test("no reintenta si el modelo fue retirado ni expone el contenido del error", async t => {
  const call = t.mock.method(global, "fetch", async () => Response.json({
    error: { code: "model_decommissioned", message: "private" },
  }, { status: 400 }));
  await assert.rejects(generateSpec("citas", env), e => e.message.includes("GROQ_MODEL") && !e.message.includes("private"));
  assert.equal(call.mock.callCount(), 1);
});

test("valida y limpia la descripción antes de llamar al proveedor", () => {
  for (const body of [null, {}, { descripcion: 1 }, { descripcion: " " }, { descripcion: "x".repeat(5001) }]) {
    assert.throws(() => readDescription(body), { status: 400 });
  }
  assert.equal(readDescription({ descripcion: " citas " }), "citas");
});

test("envía la descripción y devuelve las seis secciones", async t => {
  const call = t.mock.method(global, "fetch", async () => answer(JSON.stringify(spec)));
  assert.deepEqual(await generateSpec("citas", env), spec);
  const options = call.mock.calls[0].arguments[1];
  const body = JSON.parse(options.body);
  assert.ok(specSystemPrompt.trim());
  assert.equal(body.messages[0].content, specSystemPrompt);
  assert.equal(body.messages[1].content, "citas");
  assert.equal(options.headers.Authorization, "Bearer test");
  assert.equal(body.response_format.json_schema.strict, true);
  assert.equal(call.mock.calls[0].arguments[0], "https://api.groq.com/openai/v1/chat/completions");
});

test("descarta JSON roto, secciones vacías, adicionales o ausentes", async t => {
  const call = t.mock.method(global, "fetch");
  for (const text of ["{", "{}", ...[{ usuarios: [] }, { vision: " " }, { flujos: [2] }, { extra: true }]
    .map(change => JSON.stringify({ ...spec, ...change }))]) {
    call.mock.mockImplementation(async () => answer(text));
    await assert.rejects(generateSpec("citas", env), { status: 502 });
  }
});

test("traduce errores sin exponer las respuestas del proveedor", async t => {
  const call = t.mock.method(global, "fetch", async () => Response.json({ choices: [{ finish_reason: "content_filter" }] }));
  await assert.rejects(generateSpec("citas", {}), { status: 503 });
  await assert.rejects(generateSpec("citas", env), { status: 422 });
  for (const [upstream, status] of [[401, 503], [403, 503], [404, 502], [400, 502], [429, 429], [503, 503]]) {
    call.mock.mockImplementation(async () => new Response("private", { status: upstream }));
    await assert.rejects(generateSpec("citas", env), e => e.status === status && !e.message.includes("private"));
  }
  call.mock.mockImplementation(async () => { throw new TypeError(); });
  await assert.rejects(generateSpec("citas", env), { status: 503 });
  t.mock.method(AbortSignal, "timeout", () => AbortSignal.abort());
  await assert.rejects(generateSpec("citas", env), { status: 504 });
});
