// Tests POST /api/chat against a local mock Groq server. No dependencies.
// Requires a production build first: npm run build && npm run test:route
// The app is started with GROQ_API_BASE_URL pointing at the mock, a fake key,
// and GROQ_TIMEOUT_MS=500 (test-only override of the 30 s upstream timeout).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import http from "node:http";
import net from "node:net";

const FAKE_KEY = "test-key-not-real";
const RAW_BODY = "RAW-UPSTREAM-BODY-DO-NOT-LEAK";
const TIMEOUT_MS = "500";

if (!existsSync(new URL("../.next/BUILD_ID", import.meta.url))) {
  console.error("No production build found. Run `npm run build` first.");
  process.exit(1);
}

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on("error", reject);
  });
}

// ---- mock Groq ----
const received = [];
const mock = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => {
    const body = JSON.parse(raw);
    received.push({ url: req.url, method: req.method, headers: req.headers, body });
    const last = body.messages[body.messages.length - 1].content;
    const json = (status, obj) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(obj));
    };
    const completion = (usage, content = "Hello from mock") => ({
      model: "mock-model-echo",
      choices: [{ message: { role: "assistant", content, reasoning: "SECRET-REASONING" } }],
      usage,
    });
    switch (last) {
      case "scenario:ok":
        return json(200, completion({ prompt_tokens: 10, completion_tokens: 50, total_tokens: 60, completion_time: 0.5 }));
      case "scenario:no-completion-time":
        return json(200, completion({ prompt_tokens: 3, completion_tokens: 20, total_tokens: 23 }));
      case "scenario:zero-completion":
        return json(200, completion({ prompt_tokens: 3, completion_tokens: 0, total_tokens: 3, completion_time: 0 }));
      case "scenario:401":
        return json(401, { error: { message: RAW_BODY } });
      case "scenario:403":
        return json(403, { error: { message: RAW_BODY } });
      case "scenario:429":
        return json(429, { error: { message: RAW_BODY } });
      case "scenario:400":
        return json(400, { error: { message: RAW_BODY } });
      case "scenario:500":
        return json(500, { error: { message: RAW_BODY } });
      case "scenario:no-content":
        return json(200, { model: "m", choices: [{ message: { reasoning: RAW_BODY } }], usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } });
      case "scenario:no-usage":
        return json(200, { model: "m", choices: [{ message: { content: "hi" } }] });
      case "scenario:usage-not-object":
        return json(200, completion("lots"));
      case "scenario:usage-partial":
        return json(200, completion({ prompt_tokens: 1, completion_tokens: 2 }));
      case "scenario:usage-negative":
        return json(200, completion({ prompt_tokens: 1, completion_tokens: -2, total_tokens: 2, completion_time: 1 }));
      case "scenario:usage-string":
        return json(200, completion({ prompt_tokens: "1", completion_tokens: 1, total_tokens: 2, completion_time: 1 }));
      case "scenario:usage-empty":
        return json(200, completion({}));
      case "scenario:no-model":
        return json(200, { choices: [{ message: { content: "hi" } }], usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } });
      case "scenario:no-choices":
        return json(200, { model: "m", choices: [], usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } });
      case "scenario:not-json":
        res.writeHead(200, { "Content-Type": "text/plain" });
        return res.end(RAW_BODY);
      case "scenario:hang":
        return; // never answers
      default:
        return json(200, completion({ prompt_tokens: 1, completion_tokens: 1, total_tokens: 2, completion_time: 1 }));
    }
  });
});

// ---- app under test ----
async function startApp(extraEnv, mockPort) {
  const port = await freePort();
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port), "-H", "127.0.0.1"], {
    env: {
      ...process.env,
      GROQ_API_BASE_URL: `http://127.0.0.1:${mockPort}/openai/v1`,
      GROQ_MODEL: "test-model",
      GROQ_TIMEOUT_MS: TIMEOUT_MS,
      ...extraEnv,
    },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(`${base}/api/chat`, { method: "GET" });
      return { base, child };
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  child.kill();
  throw new Error("App did not start");
}

const results = [];
const leaks = [];
async function post(base, body, raw = false) {
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: raw ? body : JSON.stringify(body),
  });
  const text = await res.text();
  for (const secret of [FAKE_KEY, RAW_BODY, "SECRET-REASONING"]) {
    if (text.includes(secret)) leaks.push(`${secret} leaked in response: ${text}`);
  }
  return { status: res.status, text, json: JSON.parse(text) };
}
const user = (content) => [{ role: "user", content }];

async function test(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS ${name}`);
  } catch (err) {
    results.push({ name, ok: false });
    console.log(`FAIL ${name}\n     ${String(err.message).split("\n").join("\n     ")}`);
  }
}

const mockPort = await freePort();
await new Promise((r) => mock.listen(mockPort, "127.0.0.1", r));
const children = [];
let exitCode = 1;
try {
  const app = await startApp({ GROQ_API_KEY: FAKE_KEY }, mockPort);
  children.push(app.child);
  const { base } = app;

  await test("success: request reaches Groq with the right headers and body", async () => {
    received.length = 0;
    const r = await post(base, [
      { id: "client-id-1", role: "user", content: "first" },
      { role: "assistant", content: "answer" },
      { role: "user", content: "scenario:ok", extra: "ignored" },
    ]);
    assert.equal(r.status, 200);
    assert.equal(received.length, 1);
    const req = received[0];
    assert.equal(req.method, "POST");
    assert.equal(req.url, "/openai/v1/chat/completions");
    assert.equal(req.headers.authorization, `Bearer ${FAKE_KEY}`);
    assert.equal(req.headers["content-type"], "application/json");
    assert.deepEqual(req.body, {
      model: "test-model",
      messages: [
        { role: "user", content: "first" },
        { role: "assistant", content: "answer" },
        { role: "user", content: "scenario:ok" },
      ],
      stream: false,
    });
  });

  await test("success: response mapping (content, usage, model, latency, tokens/s from completion_time)", async () => {
    const r = await post(base, user("scenario:ok"));
    assert.equal(r.status, 200);
    assert.deepEqual(Object.keys(r.json).sort(), ["content", "latencyMs", "model", "tokensPerSecond", "usage"]);
    assert.equal(r.json.content, "Hello from mock");
    assert.deepEqual(r.json.usage, { prompt: 10, completion: 50, total: 60 });
    assert.equal(r.json.model, "mock-model-echo");
    assert.equal(typeof r.json.latencyMs, "number");
    assert.ok(r.json.latencyMs >= 0);
    assert.equal(r.json.tokensPerSecond, 100);
  });

  await test("tokens/s falls back to measured time without completion_time", async () => {
    const r = await post(base, user("scenario:no-completion-time"));
    assert.equal(r.status, 200);
    const expected = 20 / (r.json.latencyMs / 1000);
    assert.ok(r.json.tokensPerSecond > 0);
    assert.ok(Math.abs(r.json.tokensPerSecond - expected) / expected < 0.5, `got ${r.json.tokensPerSecond}, ~${expected}`);
  });

  await test("tokens/s is null when completion tokens are 0", async () => {
    const r = await post(base, user("scenario:zero-completion"));
    assert.equal(r.status, 200);
    assert.equal(r.json.tokensPerSecond, null);
  });

  const upstreamCases = [
    ["401", 502, /rejected the server's API key/],
    ["403", 502, /rejected the server's API key/],
    ["429", 429, /rate limit/],
    ["400", 502, /rejected the request/],
    ["500", 502, /unavailable/],
    ["no-content", 502, /unexpected response/],
    ["no-model", 502, /unexpected response/],
    ["no-choices", 502, /unexpected response/],
    ["not-json", 502, /unexpected response/],
  ];
  for (const [name, status, pattern] of upstreamCases) {
    await test(`upstream ${name} -> ${status} friendly error`, async () => {
      const r = await post(base, user(`scenario:${name}`));
      assert.equal(r.status, status);
      assert.deepEqual(Object.keys(r.json), ["error"]);
      assert.match(r.json.error, pattern);
    });
  }

  const noUsageCases = ["no-usage", "usage-not-object", "usage-partial", "usage-negative", "usage-string", "usage-empty"];
  for (const name of noUsageCases) {
    await test(`upstream ${name} -> 200 with usage null and reply intact`, async () => {
      const r = await post(base, user(`scenario:${name}`));
      assert.equal(r.status, 200);
      assert.deepEqual(Object.keys(r.json).sort(), ["content", "latencyMs", "model", "tokensPerSecond", "usage"]);
      assert.equal(r.json.usage, null);
      assert.equal(r.json.tokensPerSecond, null);
      assert.equal(r.json.content, name === "no-usage" ? "hi" : "Hello from mock");
      assert.equal(typeof r.json.model, "string");
      assert.equal(typeof r.json.latencyMs, "number");
    });
  }

  await test("upstream hang -> 504 within the short timeout", async () => {
    const t0 = Date.now();
    const r = await post(base, user("scenario:hang"));
    assert.equal(r.status, 504);
    assert.match(r.json.error, /Could not reach/);
    assert.ok(Date.now() - t0 < 5000, "took too long");
  });

  await test("unreachable upstream -> 504 friendly error", async () => {
    const dead = await startApp({ GROQ_API_KEY: FAKE_KEY }, await freePort());
    children.push(dead.child);
    const r = await post(dead.base, user("hi"));
    assert.equal(r.status, 504);
    assert.match(r.json.error, /Could not reach/);
  });

  await test("client abort ends the request", async () => {
    const ac = new AbortController();
    const p = fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user("scenario:hang")),
      signal: ac.signal,
    });
    setTimeout(() => ac.abort(), 100);
    await assert.rejects(p, /abort/i);
  });

  const long = (n) => "a".repeat(n);
  const invalid = [
    ["non-array object", { messages: [] }],
    ["string", "hello"],
    ["empty array", []],
    ["bad role", [{ role: "system", content: "x" }]],
    ["missing role", [{ content: "x" }]],
    ["empty content", [{ role: "user", content: "" }]],
    ["non-string content", [{ role: "user", content: 5 }]],
    ["non-object item", ["x"]],
    ["4001 chars", user(long(4001))],
    ["last message from assistant", [{ role: "user", content: "x" }, { role: "assistant", content: "y" }]],
    ["41 messages", Array.from({ length: 41 }, (_, i) => ({ role: i % 2 === 0 ? "user" : "assistant", content: "m" }))],
  ];
  for (const [name, body] of invalid) {
    await test(`invalid body: ${name} -> 400`, async () => {
      received.length = 0;
      const r = await post(base, body);
      assert.equal(r.status, 400);
      assert.equal(typeof r.json.error, "string");
      assert.ok(r.json.error.length > 5);
      assert.equal(received.length, 0, "invalid request must not reach Groq");
    });
  }
  await test("invalid body: malformed JSON -> 400", async () => {
    const r = await post(base, "{not json", true);
    assert.equal(r.status, 400);
  });
  await test("boundary: 4000 chars and 40 messages are accepted", async () => {
    const a = await post(base, user(long(4000)));
    assert.equal(a.status, 200);
    const msgs = Array.from({ length: 40 }, (_, i) => ({ role: i % 2 === 0 ? "assistant" : "user", content: "m" }));
    const b = await post(base, msgs);
    assert.equal(b.status, 200);
  });

  await test("missing GROQ_API_KEY -> 500 not configured, nothing reaches Groq", async () => {
    const nokey = await startApp({ GROQ_API_KEY: "" }, mockPort);
    children.push(nokey.child);
    received.length = 0;
    const r = await post(nokey.base, user("scenario:ok"));
    assert.equal(r.status, 500);
    assert.match(r.json.error, /not configured/);
    assert.equal(received.length, 0);
  });

  await test("no response ever contained the fake key, the raw upstream body or reasoning", async () => {
    assert.deepEqual(leaks, []);
  });

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  exitCode = failed === 0 ? 0 : 1;
} catch (err) {
  console.error(err);
} finally {
  for (const c of children) c.kill();
  mock.closeAllConnections();
  mock.close();
  process.exit(exitCode);
}
