import assert from "node:assert/strict"
import { once } from "node:events"
import { createServer } from "node:net"
import process from "node:process"
import { test } from "node:test"
import { selectPort, start } from "../src/server.js"

test("missing and valid decimal ports produce no warning", () => {
  for (const [value, port] of [[undefined, 3000], ["1", 1], ["03001", 3001], ["65535", 65535]]) {
    assert.equal(selectPort(value, assert.fail), port)
  }
})

test("invalid ports fall back to 3000 with one safe warning", () => {
  for (const value of ["", " ", " 1", "abc", "12a", "-1", "+1", "1.5", "0x10", "1e3", "0", "65536"]) {
    const warnings = []
    assert.equal(selectPort(value, (...args) => warnings.push(args)), 3000)
    assert.deepEqual(warnings, [["PORT este invalid. Se folosește portul 3000."]])
  }
})

async function availablePort() {
  const probe = createServer().listen(0, "127.0.0.1")
  try {
    await once(probe, "listening")
    return probe.address().port
  } finally {
    await probe[Symbol.asyncDispose]()
  }
}

test("start reads PORT from the environment and serves health", async t => {
  const original = process.env.PORT
  t.after(() => {
    if (original === undefined) delete process.env.PORT
    else process.env.PORT = original
  })

  for (let attempt = 0; attempt < 3; attempt++) {
    const port = await availablePort()
    if (port === 3000) continue
    process.env.PORT = String(port)
    const server = start()
    t.after(() => server[Symbol.asyncDispose]())
    try {
      await once(server, "listening")
    } catch (error) {
      if (error.code === "EADDRINUSE") continue
      throw error
    }
    assert.equal(server.address().port, port)
    const response = await globalThis.fetch(`http://127.0.0.1:${port}/health`)
    const body = await response.json()
    assert.equal(response.status, 200)
    assert.deepEqual(body, { status: "ok" })
    return
  }
  assert.fail("Could not bind a nondefault port after three attempts")
})
