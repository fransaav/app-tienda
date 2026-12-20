// Revisa todas las tiendas de public/tiendas/ antes de publicar.
// Uso: npm run validar [directorio-de-tiendas]
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { SLUG_RE, RESERVADOS, PLANTILLAS_PEDIDO, MODOS, opcionesPedido } from '../src/lib/config.js'

const RAIZ = process.argv[2] || join(import.meta.dirname, '..', 'public', 'tiendas')
const MAX_IMG_KB = 400
let errores = 0
let avisos = 0

const error = (slug, msg) => (errores++, console.error(`  ✗ [${slug}] ${msg}`))
const aviso = (slug, msg) => (avisos++, console.warn(`  ! [${slug}] ${msg}`))
const esObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const esTexto = (v) => typeof v === 'string' && v.trim().length > 0
const esIcono = (v) => esTexto(v) && !/[\r\n]/.test(v) && [...v].length <= 16
const mensajeBase = opcionesPedido({})

function revisarMensaje(slug, mensaje) {
  if (mensaje === undefined) return
  if (!esObjeto(mensaje)) return error(slug, '"mensajePedido" debe ser un objeto')
  for (const [campo, valor] of Object.entries(mensaje)) {
    const ref = `"mensajePedido.${campo}"`
    if (!Object.hasOwn(mensajeBase, campo)) error(slug, `${ref} es una opción desconocida`)
    else if (campo === 'plantilla' && !PLANTILLAS_PEDIDO.includes(valor)) {
      error(slug, `${ref} debe ser una de estas opciones: ${PLANTILLAS_PEDIDO.join(', ')}`)
    } else if (campo === 'emoji' && !esIcono(valor)) {
      error(slug, `${ref} debe ser un texto de 1 a 16 caracteres en una línea`)
    } else if (typeof valor !== typeof mensajeBase[campo]) {
      const tipo = typeof mensajeBase[campo] === 'boolean' ? 'true o false sin comillas' : 'un texto'
      error(slug, `${ref} debe ser ${tipo}`)
    }
  }
}

const slugs = readdirSync(RAIZ).filter((d) => statSync(join(RAIZ, d)).isDirectory())
console.log(`Validando ${slugs.length} tienda(s)…`)

for (const slug of slugs) {
  const erroresAntes = errores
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
  if (!esObjeto(t)) {
    error(slug, 'data.json debe contener un objeto')
    continue
  }

  const revisarArchivo = (ruta, que) => {
    if (ruta == null) return
    if (!esTexto(ruta) || ruta.includes('\0')) return error(slug, `${que}: se esperaba una ruta de imagen`)
    const p = join(dir, ruta)
    const archivo = statSync(p, { throwIfNoEntry: false })
    if (!archivo?.isFile()) return error(slug, `${que}: no existe el archivo ${ruta}`)
    const kb = archivo.size / 1024
    if (kb > MAX_IMG_KB) aviso(slug, `${que}: ${ruta} pesa ${kb.toFixed(0)} KB (ideal < ${MAX_IMG_KB} KB, usa WebP ~800px)`)
  }

  if (!esTexto(t.nombre)) error(slug, '"nombre" debe ser un texto no vacío')
  if (!/^\d{10,15}$/.test(String(t.whatsapp || ''))) {
    error(slug, '"whatsapp" debe ser el número internacional solo con dígitos, ej. 59171234567')
  }
  if (!t.moneda) aviso(slug, 'falta "moneda" (ej. "Bs")')
  revisarMensaje(slug, t.mensajePedido)
  const hex = /^#[0-9a-f]{6}$/i
  if (t.colorPrimario && !hex.test(t.colorPrimario)) error(slug, '"colorPrimario" debe ser #rrggbb')
  for (const [k, v] of Object.entries(t.colores || {})) {
    if (!['primario', 'secundario', 'acento'].includes(k)) aviso(slug, `"colores.${k}" no se usa`)
    else if (!hex.test(v)) error(slug, `"colores.${k}" debe ser #rrggbb`)
  }
  if (t.vista && !['filas', 'grilla', 'menu'].includes(t.vista)) error(slug, '"vista" debe ser "filas", "grilla" o "menu"')
  if (t.tema && !['afiche', 'dulce'].includes(t.tema)) error(slug, '"tema" debe ser "afiche" o "dulce"')
  if (t.modo != null && !MODOS.includes(t.modo)) error(slug, `"modo" debe ser uno de estos: ${MODOS.join(', ')}`)
  if (t.pedirFecha != null && typeof t.pedirFecha !== 'boolean') error(slug, '"pedirFecha" debe ser true o false')
  if (t.anticipacionDias != null && !(Number.isInteger(t.anticipacionDias) && t.anticipacionDias >= 0)) {
    error(slug, '"anticipacionDias" debe ser un número entero (0, 1, 2…)')
  }
  if (t.portada?.imagen) revisarArchivo(t.portada.imagen, 'portada.imagen')
  for (const [red, v] of Object.entries(t.redes || {})) {
    if (!['instagram', 'facebook', 'tiktok'].includes(red)) aviso(slug, `"redes.${red}" no se muestra (usa instagram, facebook o tiktok)`)
    else if (typeof v !== 'string' || !v.trim()) error(slug, `"redes.${red}" debe ser el usuario o la URL`)
  }
  if (t.mapa && !/^https?:\/\//.test(t.mapa)) error(slug, '"mapa" debe ser una URL (ej. enlace de Google Maps)')
  if (Array.isArray(t.entrega)) {
    const opciones = new Set()
    t.entrega.forEach((opcion, i) => {
      if (!esTexto(opcion)) return error(slug, `"entrega" #${i + 1} debe ser un texto no vacío`)
      const clave = opcion.trim().toLowerCase()
      if (opciones.has(clave)) error(slug, `opción de "entrega" repetida: ${opcion}`)
      opciones.add(clave)
    })
  } else if (t.entrega !== undefined) {
    error(slug, '"entrega" debe ser una lista')
  }
  revisarArchivo(t.logo, 'logo')
  revisarArchivo(t.imagenCompartir, 'imagenCompartir')
  const imagenCompartir = t.imagenCompartir || t.logo
  if (esTexto(imagenCompartir) && /\.svg$/i.test(imagenCompartir)) {
    aviso(slug, 'WhatsApp no muestra SVG en la vista previa: agrega "imagenCompartir" en JPG/PNG/WebP')
  }

  if (!Array.isArray(t.productos) || !t.productos.length) {
    error(slug, '"productos" debe ser una lista con al menos un producto')
    continue
  }

  const ids = new Set()
  t.productos.forEach((p, i) => {
    if (!esObjeto(p)) return error(slug, `producto #${i + 1}: debe ser un objeto`)
    const ref = `producto #${i + 1}${esTexto(p.nombre) ? ` (${p.nombre})` : ''}`
    if (typeof p.id !== 'string' || !SLUG_RE.test(p.id)) {
      error(slug, `${ref}: "id" debe ser texto con minúsculas, números y guiones, ej. "taza-1" o "123"`)
    } else if (ids.has(p.id)) error(slug, `${ref}: "id" repetido: ${p.id}`)
    else ids.add(p.id)
    if (!esTexto(p.nombre)) error(slug, `${ref}: "nombre" debe ser un texto no vacío`)
    if (p.emoji !== undefined && !esIcono(p.emoji)) {
      error(slug, `${ref}: "emoji" debe ser un texto de 1 a 16 caracteres en una línea`)
    }
    if (p.disponible !== undefined && typeof p.disponible !== 'boolean') {
      error(slug, `${ref}: "disponible" debe ser true o false sin comillas`)
    }
    if (p.categoria != null && !esTexto(p.categoria)) error(slug, `${ref}: "categoria" debe ser un texto no vacío`)
    if (p.precio !== null && !(Number.isFinite(p.precio) && p.precio >= 0)) {
      error(slug, `${ref}: "precio" debe ser un número (o null para "Consultar")`)
    }
    if (p.precioAntes != null && !(Number.isFinite(p.precioAntes) && p.precioAntes > (p.precio ?? 0))) {
      error(slug, `${ref}: "precioAntes" debe ser un número mayor que "precio"`)
    }
    if (p.detalles != null && !esObjeto(p.detalles)) {
      error(slug, `${ref}: "detalles" debe ser un objeto, ej. { "Material": "Cerámica" }`)
    }
    if (p.foto == null) error(slug, `${ref}: falta "foto"`)
    else revisarArchivo(p.foto, `${ref}: "foto"`)
  })

  if (errores === erroresAntes) console.log(`  ✓ ${slug}: ${t.productos.length} productos`)
}

console.log(errores ? `\n${errores} error(es), ${avisos} aviso(s).` : `\nTodo bien (${avisos} aviso(s)).`)
process.exit(errores ? 1 : 0)
