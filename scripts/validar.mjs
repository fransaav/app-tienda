// Revisa todas las tiendas de public/tiendas/ antes de publicar.
// Uso: npm run validar
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { SLUG_RE, RESERVADOS } from '../src/lib/config.js'

const RAIZ = join(import.meta.dirname, '..', 'public', 'tiendas')
const MAX_IMG_KB = 400
let errores = 0
let avisos = 0

const error = (slug, msg) => (errores++, console.error(`  ✗ [${slug}] ${msg}`))
const aviso = (slug, msg) => (avisos++, console.warn(`  ! [${slug}] ${msg}`))

const slugs = readdirSync(RAIZ).filter((d) => statSync(join(RAIZ, d)).isDirectory())
console.log(`Validando ${slugs.length} tienda(s)…`)

for (const slug of slugs) {
  const dir = join(RAIZ, slug)
  if (!SLUG_RE.test(slug)) error(slug, 'nombre de carpeta inválido: usa minúsculas, números y guiones')
  if (RESERVADOS.includes(slug)) error(slug, 'el nombre está reservado')

  let t
  try {
    t = JSON.parse(readFileSync(join(dir, 'data.json'), 'utf8'))
  } catch (e) {
    error(slug, `data.json no existe o no es JSON válido (${e.message})`)
    continue
  }

  const revisarArchivo = (ruta, que) => {
    if (!ruta) return
    const p = join(dir, ruta)
    if (!existsSync(p)) return error(slug, `${que}: no existe ${ruta}`)
    const kb = statSync(p).size / 1024
    if (kb > MAX_IMG_KB) aviso(slug, `${que}: ${ruta} pesa ${kb.toFixed(0)} KB (ideal < ${MAX_IMG_KB} KB, usa WebP ~800px)`)
  }

  if (!t.nombre) error(slug, 'falta "nombre"')
  if (!/^\d{10,15}$/.test(String(t.whatsapp || ''))) {
    error(slug, '"whatsapp" debe ser el número internacional solo con dígitos, ej. 59171234567')
  }
  if (!t.moneda) aviso(slug, 'falta "moneda" (ej. "Bs")')
  const hex = /^#[0-9a-f]{6}$/i
  if (t.colorPrimario && !hex.test(t.colorPrimario)) error(slug, '"colorPrimario" debe ser #rrggbb')
  for (const [k, v] of Object.entries(t.colores || {})) {
    if (!['primario', 'secundario', 'acento'].includes(k)) aviso(slug, `"colores.${k}" no se usa`)
    else if (!hex.test(v)) error(slug, `"colores.${k}" debe ser #rrggbb`)
  }
  if (t.vista && !['filas', 'grilla'].includes(t.vista)) error(slug, '"vista" debe ser "filas" o "grilla"')
  if (t.entrega && !Array.isArray(t.entrega)) error(slug, '"entrega" debe ser una lista')
  revisarArchivo(t.logo, 'logo')
  revisarArchivo(t.imagenCompartir, 'imagenCompartir')
  if (!t.imagenCompartir && t.logo?.endsWith('.svg')) {
    aviso(slug, 'WhatsApp no muestra SVG en la vista previa: agrega "imagenCompartir" en JPG/PNG/WebP')
  }

  if (!Array.isArray(t.productos) || !t.productos.length) {
    error(slug, '"productos" debe ser una lista con al menos un producto')
    continue
  }

  const ids = new Set()
  t.productos.forEach((p, i) => {
    const ref = `producto #${i + 1}${p.nombre ? ` (${p.nombre})` : ''}`
    if (!p.id || !SLUG_RE.test(p.id)) error(slug, `${ref}: "id" inválido (minúsculas, números y guiones)`)
    else if (ids.has(p.id)) error(slug, `${ref}: "id" repetido: ${p.id}`)
    ids.add(p.id)
    if (!p.nombre) error(slug, `${ref}: falta "nombre"`)
    if (p.precio !== null && !(typeof p.precio === 'number' && p.precio >= 0)) {
      error(slug, `${ref}: "precio" debe ser un número (o null para "Consultar")`)
    }
    if (p.precioAntes != null && !(typeof p.precioAntes === 'number' && p.precioAntes > (p.precio ?? 0))) {
      error(slug, `${ref}: "precioAntes" debe ser un número mayor que "precio"`)
    }
    if (p.detalles != null && (typeof p.detalles !== 'object' || Array.isArray(p.detalles))) {
      error(slug, `${ref}: "detalles" debe ser un objeto, ej. { "Material": "Cerámica" }`)
    }
    if (!p.foto) error(slug, `${ref}: falta "foto"`)
    else revisarArchivo(p.foto, ref)
  })

  console.log(`  ✓ ${slug}: ${t.productos.length} productos`)
}

console.log(errores ? `\n${errores} error(es), ${avisos} aviso(s).` : `\nTodo bien (${avisos} aviso(s)).`)
process.exit(errores ? 1 : 0)
