import assert from "node:assert/strict"
import { Server } from "node:net"
import process from "node:process"
import test from "node:test"
import {
  checkInvalid, checkProxies, checkUnavailable, closeAdmin, offline, settings
} from "../integration/support.js"

test("T1 imports need no settings, connections or listeners", async () => {
  await offline(async () => {
    for (const key of Object.keys(settings)) delete process.env[key]
    const original = Server.prototype.listen
    let listeners = 0
    Server.prototype.listen = () => { listeners++; throw new Error("Blocked listener") }
    try {
      await import("../src/firestore.js")
      await import("../src/app.js")
      await import("../src/server.js")
    } finally {
      Server.prototype.listen = original
      assert.equal(listeners, 0)
    }
  })
})

test("T2–T3 ambient configuration never supplies or repairs required values", async () => {
  const { withFirestore } = await import("../src/firestore.js")
  const ambient = {
    GOOGLE_CLOUD_PROJECT: settings.GCLOUD_PROJECT,
    FIREBASE_CONFIG: JSON.stringify({ projectId: settings.GCLOUD_PROJECT }),
    GOOGLE_APPLICATION_CREDENTIALS: "/missing/credential-marker"
  }
  const blanks = [undefined, "", " ", "\t"]
  const invalid = {
    GCLOUD_PROJECT: [...blanks, " demo-fiscaldesk", "demo-fiscaldesk ", "Demo-fiscaldesk",
      "demo-other", "live-project", "demo_fiscaldesk", "demo-fiscaldesk/path"],
    FIRESTORE_EMULATOR_HOST: [...blanks, " 127.0.0.1:8080", "127.0.0.1:8080 ",
      "http://127.0.0.1:8080", "127.0.0.1:8080/", "localhost:8080", "external.invalid:8080",
      "127.0.0.1", "127.0.0.1:8081", "127.0.0.1:08080", "[::1]:8080"]
  }
  for (const extra of [{}, ambient]) {
    await checkInvalid(withFirestore, { ...extra, GCLOUD_PROJECT: undefined, FIRESTORE_EMULATOR_HOST: undefined })
    for (const [key, values] of Object.entries(invalid)) {
      for (const value of values) await checkInvalid(withFirestore, { ...extra, ...settings, [key]: value })
    }
  }
})

test("T3a cold proxy rejection and T3 independent operation failures", async () => {
  const { withFirestore } = await import("../src/firestore.js")
  await checkProxies(withFirestore)
  try {
    for (const asynchronous of [false, true]) {
      await offline(async () => {
        Object.assign(process.env, settings)
        let entries = 0
        await assert.rejects(withFirestore(() => {
          entries++
          const error = new Error("token-marker credential-marker payload-marker")
          if (asynchronous) return Promise.reject(error)
          throw error
        }), error => {
          assert.equal(entries, 1)
          return checkUnavailable(error)
        })
      })
    }
  } finally {
    await closeAdmin()
  }
})

test("F1 rejects a matching foreign Admin app and retries after owner cleanup", async () => {
  await offline(async () => {
    Object.assign(process.env, settings)
    const { withFirestore } = await import("../src/firestore.js?collision")
    const { initializeApp, getApp, deleteApp } = await import("firebase-admin/app")
    const { getFirestore } = await import("firebase-admin/firestore")
    const name = "fiscaldesk-emulator"
    const foreign = initializeApp({ projectId: settings.GCLOUD_PROJECT }, name)
    const client = getFirestore(foreign)
    try {
      let entries = 0
      await assert.rejects(withFirestore(() => entries++), checkUnavailable)
      assert.equal(entries, 0)
      assert.ok(getApp(name) === foreign)
      assert.ok(getFirestore(foreign) === client)
      client.settings({ ignoreUndefinedProperties: true })
    } finally {
      try {
        await client.terminate()
      } finally {
        await deleteApp(foreign)
      }
    }

    try {
      await withFirestore(() => {})
      const owned = getFirestore(getApp(name))
      assert.ok(owned !== client)
      assert.equal(await withFirestore(db => db === owned), true)
    } finally {
      await closeAdmin()
    }
  })
})
