import assert from "node:assert/strict"
import { Socket } from "node:net"
import process from "node:process"

const proxyKeys = ["grpc_proxy", "https_proxy", "http_proxy"].flatMap(name => [name, name.toUpperCase()])

export const settings = {
  GCLOUD_PROJECT: "demo-fiscaldesk",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080"
}

export function checkSettings() {
  for (const [key, value] of Object.entries(settings)) assert.ok(process.env[key] === value)
}

export function trapSockets(allowLocal = false) {
  const original = Socket.prototype.connect
  const stats = { attempts: 0, blocked: 0, refused: 0, connected: 0 }
  Socket.prototype.connect = function (...args) {
    stats.attempts++
    const first = Array.isArray(args[0]) ? args[0][0] : args[0]
    const options = typeof first === "object" ? first : { port: first, host: args[1] }
    if (!allowLocal || options?.host !== "127.0.0.1" ||
        ![8080, "8080"].includes(options.port) || options.path || options.socketPath) {
      stats.blocked++
      throw new Error("Blocked connection")
    }
    this.once("connect", () => stats.connected++)
    this.once("error", error => {
      if (error.code === "ECONNREFUSED") stats.refused++
    })
    return original.apply(this, args)
  }
  return {
    stats,
    restore() {
      Socket.prototype.connect = original
      assert.equal(stats.blocked, 0)
    }
  }
}

export async function offline(run) {
  const saved = { ...process.env }
  const trap = trapSockets()
  let writes = 0
  const out = process.stdout.write
  const err = process.stderr.write
  process.stdout.write = process.stderr.write = () => { writes++; return true }
  try {
    for (const key of proxyKeys) delete process.env[key]
    await run()
  } finally {
    process.stdout.write = out
    process.stderr.write = err
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]
    Object.assign(process.env, saved)
    trap.restore()
    assert.equal(writes, 0)
  }
}

export function checkUnavailable(error) {
  assert.ok(error.code === "FIRESTORE_UNAVAILABLE")
  assert.ok(error.message === "Serviciul de stocare nu este disponibil.")
  assert.ok(!("cause" in error) && !error.stack.includes("marker"))
  return true
}

export async function checkInvalid(withFirestore, changes) {
  await offline(async () => {
    for (const key of proxyKeys) assert.ok(!Object.hasOwn(process.env, key))
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
    for (const key of proxyKeys) {
      assert.equal(Object.hasOwn(process.env, key), changes[key] !== undefined)
      assert.ok(process.env[key] === changes[key])
    }
    let entries = 0
    await assert.rejects(withFirestore(() => entries++), error => {
      assert.equal(entries, 0)
      assert.ok(error.code === "FIRESTORE_CONFIG")
      assert.ok(error.message === "Configurarea Firestore este invalidă.")
      assert.ok(!("cause" in error) && !error.stack.includes("marker"))
      return true
    })
  })
}

export async function checkProxies(withFirestore) {
  const names = ["no_proxy", "no_grpc_proxy"]
  const keys = names.flatMap(name => [name, name.toUpperCase()])
  const clean = Object.fromEntries(keys.map(key => [key, undefined]))
  for (const key of proxyKeys) {
    await checkInvalid(withFirestore, {
      ...settings, ...clean, [key]: "http://marker:secret@proxy.invalid:3128"
    })
  }
}

export async function closeAdmin() {
  const { getApps, deleteApp } = await import("firebase-admin/app")
  const app = getApps().find(item => item.name === "fiscaldesk-emulator")
  if (!app) return
  try {
    const { getFirestore } = await import("firebase-admin/firestore")
    await getFirestore(app).terminate()
  } finally {
    await deleteApp(app)
  }
}
