import console from "node:console"
import express from "express"

const errors = {
  404: { code: "NOT_FOUND", message: "Resursa nu a fost găsită." },
  500: { code: "INTERNAL_ERROR", message: "A apărut o eroare internă." }
}

function sendError(res, status) {
  return res.status(status).json(errors[status])
}

export function createApp({ log = console.log, router = express.Router() } = {}) {
  const app = express()

  app.use((req, res, next) => {
    res.once("finish", () => log(req.method, res.statusCode))
    next()
  })
  app.use(express.json())
  app.get("/health", (req, res) => res.json({ status: "ok" }))
  app.use(router)
  app.use((req, res) => sendError(res, 404))
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    return sendError(res, 500)
  })

  return app
}
