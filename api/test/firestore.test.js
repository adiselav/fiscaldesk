import assert from "node:assert/strict"
import { Server, Socket } from "node:net"
import process from "node:process"
import test from "node:test"
import { setImmediate } from "node:timers/promises"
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

function* invalidCases() {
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
    yield { ...extra, GCLOUD_PROJECT: undefined, FIRESTORE_EMULATOR_HOST: undefined }
    for (const [key, values] of Object.entries(invalid)) {
      for (const value of values) yield { ...extra, ...settings, [key]: value }
    }
  }
}

test("T2–T3 ambient configuration never supplies or repairs required values", async () => {
  const { withFirestore } = await import("../src/firestore.js")
  for (const changes of invalidCases()) await checkInvalid(withFirestore, changes)
})

test("T3a cold proxy rejection and T3 independent operation failures", async () => {
  const { withFirestore } = await import("../src/firestore.js")
  await checkSingleProxies(withFirestore)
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

const proxyKeys = ["grpc_proxy", "GRPC_PROXY", "https_proxy", "HTTPS_PROXY", "http_proxy", "HTTP_PROXY"]
const populated = Object.fromEntries(proxyKeys.map((key, i) => [key, "http://127.0.0.1:" + (i + 1)]))

function proxyState() {
  return Object.fromEntries(proxyKeys.filter(key => Object.hasOwn(process.env, key))
    .map(key => [key, process.env[key]]))
}

function setProxies(values) {
  for (const key of proxyKeys) delete process.env[key]
  Object.assign(process.env, values)
}

async function seeded(values, run) {
  const saved = proxyState()
  try {
    setProxies(values)
    assert.deepEqual(proxyState(), values)
    await run()
  } finally {
    setProxies(saved)
  }
}

async function checkDispatch(withFirestore, extra = {}) {
  await offline(async () => {
    assert.deepEqual(proxyState(), {})
    Object.assign(process.env, extra, settings)
    let entries = 0
    const sentinel = Symbol()
    const result = await withFirestore(() => {
      entries++
      return sentinel
    })
    assert.equal(entries, 1)
    assert.equal(result, sentinel)
  })
}

test("offline dispatch works with all inherited proxies and with none", async () => {
  await setImmediate() // Flush pending test reporter writes before trapping output.
  const { withFirestore } = await import("../src/firestore.js?inherited")
  try {
    for (const values of [populated, {}]) {
      await seeded(values, () => checkDispatch(withFirestore))
    }
  } finally {
    await closeAdmin()
  }
})

test("offline restores proxy presence, values and guards on every exit", async () => {
  await setImmediate() // Flush pending test reporter writes before trapping output.
  const mixed = { http_proxy: "", HTTPS_PROXY: populated.HTTPS_PROXY }
  for (const values of [{}, populated, mixed]) {
    for (const mode of ["success", "throw", "reject"]) {
      await seeded(values, async () => {
        const { stdout, stderr } = process
        const out = stdout.write
        const err = stderr.write
        const connect = Socket.prototype.connect
        const sentinel = new Error("failure-marker")
        function run() {
          assert.deepEqual(proxyState(), {})
          assert.notEqual(stdout.write, out)
          assert.notEqual(stderr.write, err)
          assert.notEqual(Socket.prototype.connect, connect)
          process.env.http_proxy = "changed"
          process.env.GRPC_PROXY = ""
          if (mode === "throw") throw sentinel
          if (mode === "reject") return setImmediate().then(() => { throw sentinel })
        }
        if (mode === "success") await offline(run)
        else await assert.rejects(offline(run), error => error === sentinel)
        assert.deepEqual(proxyState(), values)
        assert.equal(stdout.write, out)
        assert.equal(stderr.write, err)
        assert.equal(Socket.prototype.connect, connect)
      })
    }
  }
})

async function checkSingleProxies(withFirestore) {
  const observed = []
  await checkProxies(operation => {
    for (const [key, value] of Object.entries(settings)) assert.ok(process.env[key] === value)
    const keys = proxyKeys.filter(key => process.env[key])
    assert.equal(keys.length, 1)
    observed.push(keys[0])
    return withFirestore(operation)
  })
  assert.deepEqual(observed, proxyKeys)
}

test("each invalid target rejects without proxies and succeeds when corrected", async () => {
  const { withFirestore } = await import("../src/firestore.js?paired")
  await seeded(populated, async () => {
    try {
      for (const changes of invalidCases()) {
        assert.deepEqual(proxyState(), populated)
        await checkInvalid(operation => {
          assert.deepEqual(proxyState(), {})
          for (const [key, value] of Object.entries(changes)) {
            assert.equal(Object.hasOwn(process.env, key), value !== undefined)
            assert.ok(process.env[key] === value)
          }
          return withFirestore(operation)
        }, changes)
        assert.deepEqual(proxyState(), populated)
        await checkDispatch(withFirestore, changes)
      }
      await checkSingleProxies(withFirestore)
      await checkDispatch(withFirestore)
    } finally {
      await closeAdmin()
    }
  })
})
