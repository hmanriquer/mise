// Capture the v2 mocks (2026-12-04) at 1366x768 (PC) and 1280x800 (tablet).
// The 20 locked v1 shots stay in capture.py and are never re-captured here.
//
//   cd mocks/app && npm ci && npx vite --host 127.0.0.1 --port 5173 &
//   PLAYWRIGHT=/path/to/playwright/index.mjs CHROMIUM=/path/to/chromium node mocks/capture.mjs [name-filter]
import path from "node:path"
import { fileURLToPath } from "node:url"

const DIR = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = path.join(DIR, "shots")
const BASE = process.env.MOCK_BASE ?? "http://127.0.0.1:5173"
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright")

const PC = [1366, 768]
const TABLET = [1280, 800]

// [name, path]. Each state is captured as `${name}-pc` and `${name}-tablet` (adds shell=tablet).
export const SHOT_LIST_V2 = [
  ["pedidos", "/pedidos"],
  ["pedidos-detalle", "/pedidos?pedido=A-039"],
  ["pedidos-anular", "/pedidos?pedido=A-039&anular=1"],
  ["pedidos-anulado", "/pedidos?pedido=A-037"],
  ["pedidos-offline", "/pedidos?offline=1"],
  ["exportar", "/pedidos?exportar=1"],
  ["exportar-rango", "/pedidos?exportar=rango"],
  ["exportar-tablero", "/tablero?exportar=1"],
  ["gastos", "/gastos"],
  ["gastos-nuevo", "/gastos?nuevo=1"],
  ["gastos-conflicto", "/gastos?editar=g-4&conflicto=1"],
  ["catalogo", "/catalogo"],
  ["catalogo-editar", "/catalogo?producto=banderilla"],
  ["catalogo-conflicto", "/catalogo?producto=banderilla&conflicto=1"],
  ["catalogo-sugerir", "/catalogo?sugerir=1"],
  ["catalogo-sugerir-insuficiente", "/catalogo?sugerir=insuficiente"],
  ["ajustes", "/ajustes"],
  ["ajustes-impresora", "/ajustes?seccion=impresora"],
  ["ajustes-dispositivos", "/ajustes?seccion=dispositivos"],
  ["ajustes-seguridad", "/ajustes?seccion=seguridad"],
]

function withTablet(route) {
  const url = new URL(route, BASE)
  url.searchParams.set("shell", "tablet")
  return url.pathname + url.search
}

const filter = process.argv[2]
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--no-sandbox"],
})
for (const [name, route] of SHOT_LIST_V2) {
  if (filter && !name.startsWith(filter)) continue
  for (const [suffix, [width, height], target] of [
    ["pc", PC, route],
    ["tablet", TABLET, withTablet(route)],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } })
    await page.goto(BASE + target, { waitUntil: "networkidle" })
    await page.evaluate(() => {
      document.documentElement.dataset.capture = "1"
    })
    await page.waitForFunction(() => document.fonts.status === "loaded")
    // Let Base UI finish mounting portals (overlays open on first render).
    await page.waitForTimeout(400)
    const file = path.join(SHOTS, `${name}-${suffix}.png`)
    await page.screenshot({ path: file })
    console.log("wrote", path.basename(file))
    await page.close()
  }
}
await browser.close()
