import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import process from "node:process"
import test from "node:test"
import { checkInvalid, checkProxies, checkSettings, closeAdmin, trapSockets } from "./support.js"

async function roundTrip(admin) {
  const path = "probes/" + randomUUID()
  const data = { value: "synthetic" }
  try {
    await admin(db => db.doc(path).create(data))
    assert.deepEqual(await admin(async db => (await db.doc(path).get()).data()), data)
    await admin(db => db.doc(path).delete())
    assert.equal(await admin(async db => (await db.doc(path).get()).exists), false)
    await checkInvalid(admin, { GCLOUD_PROJECT: "demo-other" })
    await checkInvalid(admin, { FIRESTORE_EMULATOR_HOST: "localhost:8080" })
    await checkProxies(admin)
    assert.equal(await admin(async db => (await db.doc(path).get()).exists), false)
  } finally {
    await admin(db => db.doc(path).delete())
  }
}

async function matrix(t, admin) {
  // CLI discovery would contact the Hub outside the allowed Firestore endpoint.
  const hadHub = Boolean(process.env.FIREBASE_EMULATOR_HUB)
  delete process.env.FIREBASE_EMULATOR_HUB
  t.diagnostic(hadHub ? "Removed CLI Hub in test child" : "No Hub provided")
  const { initializeTestEnvironment } = await import("@firebase/rules-unit-testing")
  const { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, setLogLevel } =
    await import("firebase/firestore")
  setLogLevel("silent")
  const env = await initializeTestEnvironment({
    projectId: "demo-fiscaldesk",
    firestore: { host: "127.0.0.1", port: 8080 }
  })
  try {
    const contexts = {
      anonymous: env.unauthenticatedContext(),
      owner: env.authenticatedContext("owner-a")
    }
    const original = { userId: "owner-a", value: 1 }
    const proposed = { userId: "owner-a", value: 2 }
    for (const [name, context] of Object.entries(contexts)) {
      const client = context.firestore()
      for (const path of ["accounts", "transactions", "accounts/" + randomUUID() + "/notes"]) {
        const group = collection(client, path)
        const operations = {
          get: existing => getDoc(existing),
          list: () => getDocs(group),
          create: (existing, missing) => setDoc(missing, proposed),
          update: existing => updateDoc(existing, proposed),
          delete: existing => deleteDoc(existing)
        }
        for (const [label, attempt] of Object.entries(operations)) {
          await t.test([name, path, label].join(" "), async () => {
            const existing = doc(group, randomUUID())
            const missing = doc(group, randomUUID())
            const reset = seed => admin(db => {
              const batch = db.batch().delete(db.doc(missing.path))
              const target = db.doc(existing.path)
              if (seed) batch.set(target, original)
              else batch.delete(target)
              return batch.commit()
            })
            const verify = async () => {
              const state = await admin(async db => {
                const [a, b] = await db.getAll(db.doc(existing.path), db.doc(missing.path))
                return [a.data(), b.exists]
              })
              assert.deepEqual(state, [original, false])
            }
            try {
              await reset(true)
              await verify()
              await assert.rejects(attempt(existing, missing), { code: "permission-denied" })
              await verify()
            } finally {
              await reset(false)
            }
          })
        }
      }
    }
  } finally {
    await env.cleanup()
  }
}

test("Firestore emulator isolation", async t => {
  checkSettings()
  const trap = trapSockets(true)
  try {
    const { withFirestore } = await import("../src/firestore.js")
    await t.test("T4 Admin round trip and warm guards", () => roundTrip(withFirestore))
    await t.test("T5 client denials and unchanged documents", sub => matrix(sub, withFirestore))
    assert.ok(trap.stats.connected > 0)
  } finally {
    try { await closeAdmin() } finally { trap.restore() }
  }
})
