import { reactive } from 'vue'
import { DOMINIO, esSlugValido, slugEnRuta, subdominioDe } from './config.js'

// Decide qué tienda mostrar a partir de la URL.
//   regalos-maria.tienda.saavedra.ia.bo/...   → modo "subdominio" (datos en /data.json, /img/*)
//   tienda.saavedra.ia.bo/c/regalos-maria/... → modo "ruta"       (datos en /tiendas/<slug>/...)
//   tienda.saavedra.ia.bo                     → sin tienda: landing
export function resolverTienda(loc = window.location) {
  const sub = subdominioDe(loc.hostname, import.meta.env?.VITE_DOMINIO || DOMINIO)
  const porSubdominio = sub && sub !== 'www'
  const slug = porSubdominio ? sub : slugEnRuta(loc.pathname)
  if (slug === null) return { slug: null, base: '/' }
  if (!esSlugValido(slug)) return { slug: null, invalido: true, base: '/' }
  if (porSubdominio) return { slug, modo: 'subdominio', base: '/', archivos: '' }
  return { slug, modo: 'ruta', base: `/c/${slug}/`, archivos: `/tiendas/${slug}` }
}

export const ubicacion = resolverTienda()

export const estado = reactive({
  cargando: !!ubicacion.slug,
  error: ubicacion.invalido ? 'no-encontrada' : null,
  tienda: null,
})

// URL de un archivo de la tienda (data.json, img/...)
export const archivo = (ruta) => `${ubicacion.archivos}/${ruta.replace(/^\//, '')}`

// URL pública del catálogo (para compartir y para el QR)
export const urlCatalogo = () => window.location.origin + ubicacion.base

export async function cargarTienda() {
  if (!ubicacion.slug) return
  try {
    const res = await fetch(archivo('data.json'), { cache: 'no-cache' })
    const tipo = res.headers.get('content-type') || ''
    if (!res.ok || !tipo.includes('json')) throw new Error('no-encontrada')
    const data = await res.json()
    data.productos = (data.productos || []).map((p) => ({ disponible: true, ...p }))
    estado.tienda = data
    document.title = data.nombre
    aplicarColores(data)
  } catch (e) {
    estado.error = e.message === 'no-encontrada' ? 'no-encontrada' : 'red'
  } finally {
    estado.cargando = false
  }
}

// Paleta: "colores": { "primario", "secundario", "acento" }.
// "colorPrimario" (formato anterior) se sigue aceptando.
function aplicarColores(data) {
  // Tema visual: "afiche" (por defecto) o "dulce". Los estilos de cada tema cuelgan de html[data-tema].
  document.documentElement.dataset.tema = data.tema || 'afiche'
  const c = { primario: data.colorPrimario, ...data.colores }
  const raiz = document.documentElement.style
  if (c.primario) raiz.setProperty('--color', c.primario)
  if (c.secundario) raiz.setProperty('--color2', c.secundario)
  if (c.acento) raiz.setProperty('--acento', c.acento)
  if (c.primario) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.primario)
}

const formatos = {}
// sinCosto: texto para el precio 0 (en modo citas, "Sin costo").
export function precio(valor, moneda, sinCosto = null) {
  if (valor == null) return 'Consultar'
  if (valor === 0 && sinCosto) return sinCosto
  formatos[moneda] ??= new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 })
  return `${moneda || ''} ${formatos[moneda].format(valor)}`.trim()
}
