import console from "node:console"
import process from "node:process"
import { createApp } from "./app.js"

export function selectPort(value, warn = console.warn) {
  if (value === undefined) return 3000
  const port = Number(value)
  if (/^[0-9]+$/.test(value) && port >= 1 && port <= 65535) return port
  warn("PORT este invalid. Se folosește portul 3000.")
  return 3000
}

export function start(value = process.env.PORT) {
  return createApp().listen(selectPort(value))
}

if (import.meta.main) start()
