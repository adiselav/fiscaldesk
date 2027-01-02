import console from "node:console"
import express from "express"

const errors = {
  400: { code: "INVALID_JSON", message: "Corpul cererii conține JSON invalid." },
  413: { code: "PAYLOAD_TOO_LARGE", message: "Corpul cererii este prea mare." },
  404: { code: "NOT_FOUND", message: "Resursa nu a fost găsită." },
  500: { code: "INTERNAL_ERROR", message: "A apărut o eroare internă." }
}

const unsupportedCharset = {
  code: "UNSUPPORTED_CHARSET",
  message: "Setul de caractere al cererii nu este acceptat."
}
const unsupportedContentEncoding = {
  code: "UNSUPPORTED_CONTENT_ENCODING",
  message: "Codificarea conținutului cererii nu este acceptată."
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
  // eslint-disable-next-line no-unused-vars -- Express requires four parameters for error middleware.
  app.use((error, req, res, next) => {
    if (res.headersSent) {
      if (!res.writableEnded) res.destroy()
      return
    }
    if (error.type === "entity.parse.failed" && error.status === 400) {
      return sendError(res, 400)
    }
    if (error.type === "entity.too.large" && error.status === 413) {
      return sendError(res, 413)
    }
    if (error.status === 415 && error.type === "charset.unsupported") {
      return res.status(415).json(unsupportedCharset)
    }
    if (error.status === 415 && error.type === "encoding.unsupported") {
      return res.status(415).json(unsupportedContentEncoding)
    }
    return sendError(res, 500)
  })

  return app
}
