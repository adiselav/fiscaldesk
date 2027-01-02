import process from "node:process"

const appName = "fiscaldesk-emulator"
const projectId = "demo-fiscaldesk"
const host = "127.0.0.1:8080"
const proxies = ["grpc_proxy", "https_proxy", "http_proxy"]
let clientPromise
let app

function validateConfiguration() {
  const { env } = process
  if (env.GCLOUD_PROJECT !== projectId || env.FIRESTORE_EMULATOR_HOST !== host ||
      proxies.some(key => env[key] || env[key.toUpperCase()])) {
    throw Object.assign(new Error("Configurarea Firestore este invalidă."), {
      code: "FIRESTORE_CONFIG"
    })
  }
}

function unavailable() {
  return Object.assign(new Error("Serviciul de stocare nu este disponibil."), {
    code: "FIRESTORE_UNAVAILABLE"
  })
}

async function initialize() {
  const [{ getApps, initializeApp }, { getFirestore }] = await Promise.all([
    import("firebase-admin/app"),
    import("firebase-admin/firestore")
  ]).catch(() => { throw unavailable() })

  validateConfiguration()
  try {
    if (!app) {
      // Admin can return a foreign app when the name and options match.
      if (getApps().some(existing => existing.name === appName)) throw unavailable()
      app = initializeApp({ projectId }, appName)
    }
    const db = getFirestore(app)
    db.settings({ host, ssl: false })
    return db
  } catch {
    throw unavailable()
  }
}

export async function withFirestore(operation) {
  validateConfiguration()
  clientPromise ??= initialize().catch(error => {
    clientPromise = undefined
    throw error
  })
  const db = await clientPromise
  validateConfiguration()
  try {
    return await operation(db)
  } catch {
    throw unavailable()
  }
}
