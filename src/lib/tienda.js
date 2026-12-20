import { reactive } from 'vue'
import { DOMINIO, esSlugValido, subdominioDe } from './config.js'

// Decide qué tienda mostrar a partir de la URL.
//   regalos-maria.tienda.ia.bo/...   → modo "subdominio" (datos en /data.json, /img/*)
//   tienda.ia.bo/c/regalos-maria/... → modo "ruta"       (datos en /tiendas/<slug>/...)
//   tienda.ia.bo                     → sin tienda: landing
export function resolverTienda(loc = window.location) {
  const sub = subdominioDe(loc.hostname, import.meta.env.VITE_DOMINIO || DOMINIO)
  if (sub && esSlugValido(sub)) {
    return { slug: sub, modo: 'subdominio', base: '/', archivos: '' }
  }
  if (sub && sub !== 'www') return { slug: null, invalido: true, base: '/' }

  const m = loc.pathname.match(/^\/c\/([^/]+)/)
  if (m && esSlugValido(m[1])) {
    return { slug: m[1], modo: 'ruta', base: `/c/${m[1]}/`, archivos: `/tiendas/${m[1]}` }
  }
  return { slug: null, base: '/' }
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
    if (data.colorPrimario) {
      document.documentElement.style.setProperty('--color', data.colorPrimario)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', data.colorPrimario)
    }
  } catch (e) {
    estado.error = e.message === 'no-encontrada' ? 'no-encontrada' : 'red'
  } finally {
    estado.cargando = false
  }
}

const formatos = {}
export function precio(valor, moneda) {
  if (valor == null) return 'Consultar'
  formatos[moneda] ??= new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 })
  return `${moneda || ''} ${formatos[moneda].format(valor)}`.trim()
}
