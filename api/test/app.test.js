import assert from "node:assert/strict"
import { Buffer } from "node:buffer"
import console from "node:console"
import { once } from "node:events"
import { test } from "node:test"
import { setImmediate } from "node:timers/promises"
import { gzipSync } from "node:zlib"
import express from "express"
import { createApp } from "../src/app.js"

async function listen(t, router) {
  const logs = []
  const app = createApp({ router, log: (...args) => logs.push(args) })
  app.set("env", "production")
  const server = app.listen(0, "127.0.0.1")
  t.after(() => server[Symbol.asyncDispose]())
  await once(server, "listening")
  const base = `http://127.0.0.1:${server.address().port}`
  return { base, logs }
}

async function fixture(t, router) {
  const { base, logs } = await listen(t, router)

  return async (path, status, expected, body, overrides) => {
    const method = body === undefined ? "GET" : "POST"
    const headers = body === undefined ? {} : {
      "Content-Type": "application/json",
      Authorization: "Bearer header-marker",
      ...overrides
    }
    const response = await globalThis.fetch(base + path, { method, headers, body })
    const data = await response.json()
    assert.equal(response.status, status)
    assert.match(response.headers.get("content-type"), /^application\/json(?:;|$)/)
    assert.deepEqual(data, expected)
    assert.deepEqual(logs.splice(0), [[method, status]])
  }
}

function documentOfSize(bytes) {
  const body = JSON.stringify({ value: "x".repeat(bytes - Buffer.byteLength('{"value":""}')) })
  assert.equal(Buffer.byteLength(body), bytes)
  return body
}

test("public health check returns exact JSON without credentials", async t => {
  const request = await fixture(t)
  await request("/health", 200, { status: "ok" })
})

test("routing receives parsed objects and arrays up to 100 KiB", async t => {
  const router = express.Router()
  router.post("/echo", (req, res) => res.json(req.body))
  const request = await fixture(t, router)
  for (const body of ['{"a":1}', '[true,{"a":2}]', documentOfSize(102400)]) {
    await request("/echo", 200, JSON.parse(body), body)
  }
})

test("unknown routes including the client prefix return safe 404 responses", async t => {
  const request = await fixture(t)
  const missing = { code: "NOT_FOUND", message: "Resursa nu a fost găsită." }
  await request("/api/health", 404, missing)
  await request("/missing", 404, missing)
  await request("/missing", 404, missing, '{"value":"body-marker"}')
})

test("malformed and oversized JSON fail before unknown route handling", async t => {
  const request = await fixture(t)
  await request("/missing", 400, {
    code: "INVALID_JSON",
    message: "Corpul cererii conține JSON invalid."
  }, '{"value":"body-marker"')
  await request("/missing", 413, {
    code: "PAYLOAD_TOO_LARGE",
    message: "Corpul cererii este prea mare."
  }, documentOfSize(102401))
})

test("unexpected errors expose no request or exception details", async t => {
  const errorLog = t.mock.method(console, "error", () => {})
  const router = express.Router()
  router.post("/path-marker", () => {
    throw Object.assign(new Error("exception-marker"), { status: 400 })
  })
  const request = await fixture(t, router)
  await request("/path-marker?q=query-marker", 500, {
    code: "INTERNAL_ERROR",
    message: "A apărut o eroare internă."
  }, '{"value":"body-marker"}')
  assert.equal(errorLog.mock.callCount(), 0)
})

async function flushErrorCallbacks() {
  // The router, application and final handler each defer their callback.
  for (let turn = 0; turn < 3; turn++) await setImmediate()
}

test("late errors preserve completed responses without logging the exception", async t => {
  const errorLog = t.mock.method(console, "error", () => {})
  const router = express.Router()
  router.get("/completed", (req, res) => {
    res.json({ ok: true })
    throw new Error("late-marker")
  })
  const request = await fixture(t, router)
  await request("/completed", 200, { ok: true })
  await flushErrorCallbacks()
  assert.equal(errorLog.mock.callCount(), 0)
})

test("late errors abort partial responses without logging the exception", async t => {
  const errorLog = t.mock.method(console, "error", () => {})
  const router = express.Router()
  const received = Promise.withResolvers()
  router.get("/partial", async (req, res) => {
    res.write("partial")
    await received.promise
    throw new Error("partial-marker")
  })
  const { base, logs } = await listen(t, router)
  const signal = globalThis.AbortSignal.timeout(5000)
  const response = await globalThis.fetch(base + "/partial", { signal })
  const reader = response.body.getReader()
  const chunk = await reader.read()
  received.resolve()
  assert.equal(Buffer.from(chunk.value).toString(), "partial")
  await assert.rejects(reader.read(), { name: "TypeError" })
  await flushErrorCallbacks()
  assert.deepEqual(logs, [])
  assert.equal(errorLog.mock.callCount(), 0)
})

const payload = { value: "body-marker" }
const json = JSON.stringify(payload)

async function postFixture(t) {
  const errorLog = t.mock.method(console, "error", () => {})
  const router = express.Router()
  let entries = 0
  let failure
  router.post("/path-marker", (req, res) => {
    entries++
    if (failure) throw Object.assign(new Error("exception-marker"), failure)
    res.json(req.body)
  })
  const request = await fixture(t, router)
  return async (status, expected, headers, body = json, error) => {
    failure = error
    const before = entries
    await request("/path-marker?q=query-marker", status, expected, body, headers)
    assert.equal(entries - before, status === 415 ? 0 : 1)
    assert.equal(errorLog.mock.callCount(), 0)
  }
}

test("unsupported JSON charset fails before routing", async t => {
  const post = await postFixture(t)
  await post(415, {
    code: "UNSUPPORTED_CHARSET",
    message: "Setul de caractere al cererii nu este acceptat."
  }, { "Content-Type": "application/json; charset=iso-8859-1" })
})

test("unsupported content encoding fails before routing", async t => {
  const post = await postFixture(t)
  await post(415, {
    code: "UNSUPPORTED_CONTENT_ENCODING",
    message: "Codificarea conținutului cererii nu este acceptată."
  }, { "Content-Encoding": "x-marker" })
})

test("partial matches for parser errors remain safe internal failures", async t => {
  const post = await postFixture(t)
  for (const error of [
    { status: 415 },
    { status: 415, type: "unknown-marker" },
    { status: 400, type: "charset.unsupported" },
    { status: 400, type: "encoding.unsupported" }
  ]) {
    await post(500, {
      code: "INTERNAL_ERROR", message: "A apărut o eroare internă."
    }, {}, json, error)
  }
})

test("UTF-8 and gzip JSON reach the route once each", async t => {
  const post = await postFixture(t)
  await post(200, payload, { "Content-Type": "application/json; charset=utf-8" })
  await post(200, payload, { "Content-Encoding": "gzip" }, gzipSync(json))
})
