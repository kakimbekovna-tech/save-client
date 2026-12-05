import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = Number(process.env.PORT) || 3000

// Локально: раздаём dist/. На VPS: рядом с index.html (скопировали dist/* + server.js)
const distDir = path.join(__dirname, 'dist')
const staticRoot = fs.existsSync(path.join(distDir, 'index.html'))
  ? distDir
  : __dirname

app.use(express.static(staticRoot, { index: false }))

// SPA fallback: любые пути → index.html
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(staticRoot, 'index.html'))
})

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Save Client server running on http://127.0.0.1:${PORT}`)
  console.log(`Static root: ${staticRoot}`)
})
