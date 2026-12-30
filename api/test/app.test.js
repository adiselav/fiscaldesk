import assert from "node:assert/strict"
import { Buffer } from "node:buffer"
import console from "node:console"
import { once } from "node:events"
import { test } from "node:test"
import express from "express"
import { createApp } from "../src/app.js"

async function fixture(t, router) {
  const logs = []
  const app = createApp({ router, log: (...args) => logs.push(args) })
  const server = app.listen(0, "127.0.0.1")
  t.after(() => server[Symbol.asyncDispose]())
  await once(server, "listening")
  const base = `http://127.0.0.1:${server.address().port}`

  return async (path, status, expected, body) => {
    const method = body === undefined ? "GET" : "POST"
    const headers = body === undefined ? {} : {
      "Content-Type": "application/json",
      Authorization: "Bearer header-marker"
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
