import { URL } from "node:url"
import assert from "node:assert/strict"
import { fork } from "node:child_process"
import { randomUUID } from "node:crypto"
import { once } from "node:events"
import process from "node:process"
import test from "node:test"
import { checkSettings, checkUnavailable, closeAdmin, settings, trapSockets } from "./support.js"

const expected = "FIRESTORE_UNAVAILABLE Serviciul de stocare nu este disponibil.\n"

async function probe() {
  checkSettings()
  const trap = trapSockets(true)
  let entries = 0
  let rejected = false
  let refused = false
  try {
    const { withFirestore } = await import("../src/firestore.js")
    await assert.rejects(withFirestore(async db => {
      entries++
      const ref = db.doc("probes/" + randomUUID())
      const before = trap.stats.refused
      try {
        await ref.get()
      } catch (error) {
        rejected = true
        refused = trap.stats.refused > before
        throw error
      }
    }), error => {
      checkUnavailable(error)
      process.stdout.write(error.code + " " + error.message + "\n")
      return true
    })
  } finally {
    try { await closeAdmin() } finally { trap.restore() }
  }
  process.send({ once: entries === 1, rejected, refused, isolated: trap.stats.connected === 0 })
}

if (process.argv[2] === "probe") {
  await probe()
} else {
  test("T6 closed emulator rejects the read without leaking diagnostics", async () => {
    checkSettings()
    // Five stream windows plus jittered outer delays and 120 s for setup and cleanup.
    const child = fork(new URL(import.meta.url), ["probe"], {
      execArgv: [],
      env: {
        ...settings, GOOGLE_APPLICATION_CREDENTIALS: "/missing/credential-marker",
        FIREBASE_CONFIG: '{"projectId":"marker"}', TOKEN: "token-marker", DATA: "payload-marker"
      },
      silent: true,
      timeout: 4_633_000
    })
    let stdout = ""
    let stderr = ""
    const evidence = []
    child.stdout.on("data", chunk => { stdout += chunk })
    child.stderr.on("data", chunk => { stderr += chunk })
    child.on("message", message => evidence.push(message))
    const [code, signal] = await once(child, "close")
    assert.equal(signal, null)
    assert.equal(code, 0)
    assert.ok(stderr === "", "Unexpected stderr")
    assert.ok(stdout === expected, "Unexpected stdout")
    assert.deepEqual(evidence, [{ once: true, rejected: true, refused: true, isolated: true }])
  })
}
