// Worker de Cloudflare: un solo despliegue atiende todos los catálogos.
//
//   tienda.saavedra.ia.bo                      → landing (archivos estáticos tal cual)
//   www.tienda.saavedra.ia.bo                  → redirige a tienda.saavedra.ia.bo
//   regalos-maria.tienda.saavedra.ia.bo/       → index.html con los meta tags de Regalos María
//   regalos-maria.tienda.saavedra.ia.bo/data.json, /img/* → /tiendas/regalos-maria/...
//   tienda.saavedra.ia.bo/c/regalos-maria/     → misma tienda por ruta (pruebas, o sin subdominio)
//
// En local, `wrangler dev` también responde en http://regalos-maria.localhost:8787

import { DOMINIO, esSlugValido, slugEnRuta, subdominioDe } from '../src/lib/config.js'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const dominio = env.DOMINIO || DOMINIO
    const sub = subdominioDe(url.hostname, dominio)

    if (sub === 'www') {
      return Response.redirect(`https://${dominio}${url.pathname}${url.search}`, 301)
    }

    if (sub) {
      // La pantalla 404 de Vue también necesita el JS y los estilos de la app.
      if (url.pathname.startsWith('/assets/') || url.pathname === '/favicon.svg') return env.ASSETS.fetch(request)
      if (!esSlugValido(sub)) return noEncontrada(request, env)
      return servirTienda(request, env, sub, url)
    }

    // Dominio raíz
    const slug = slugEnRuta(url.pathname)
    if (slug !== null) {
      if (!esSlugValido(slug)) return noEncontrada(request, env)
      if (url.pathname === `/c/${slug}`) return Response.redirect(`${url.origin}/c/${slug}/${url.search}`, 301)
      if (tieneExtension(url.pathname)) return env.ASSETS.fetch(request)
      return paginaTienda(request, env, slug, url, `${url.origin}/tiendas/${slug}`)
    }

    return env.ASSETS.fetch(request)
  },
}

async function servirTienda(request, env, slug, url) {
  const ruta = url.pathname

  // Datos e imágenes del negocio: se leen de su carpeta.
  if (ruta === '/data.json' || ruta.startsWith('/img/')) {
    const res = await leerArchivo(env, url, `/tiendas/${slug}${ruta}`)
    if (!res) return new Response('No encontrado', { status: 404 })
    return conCache(res, ruta === '/data.json' ? 60 : 86400)
  }

  // Archivos de la app (JS, CSS, favicon...): compartidos por todas las tiendas.
  if (tieneExtension(ruta)) return env.ASSETS.fetch(request)

  // Cualquier otra ruta (/, /carrito, /p/...) es la app.
  return paginaTienda(request, env, slug, url, url.origin)
}

// Devuelve index.html con título, descripción e imagen del negocio,
// para que la vista previa del enlace en WhatsApp/Facebook muestre su marca.
async function paginaTienda(request, env, slug, url, baseArchivos) {
  const tienda = await leerDatos(env, url, slug)
  if (!tienda) return noEncontrada(request, env)

  const titulo = tienda.nombre
  const descripcion =
    tienda.descripcion || `Mira el catálogo de ${tienda.nombre} y haz tu pedido por WhatsApp.`
  const imagen = tienda.imagenCompartir || tienda.logo
  const imagenUrl = imagen ? `${baseArchivos}/${imagen}` : ""
  const urlCanonica = url.origin + url.pathname

  const html = await env.ASSETS.fetch(new URL('/', url))
  const res = new HTMLRewriter()
    .on('title', { element: (e) => e.setInnerContent(titulo) })
    .on('meta[name="description"]', atributo('content', descripcion))
    .on('meta[name="theme-color"]', atributo('content', tienda.colores?.primario || tienda.colorPrimario || '#14c47a'))
    .on('meta[property="og:title"]', atributo('content', titulo))
    .on('meta[property="og:description"]', atributo('content', descripcion))
    .on('meta[property="og:image"]', atributo('content', imagenUrl))
    .on('meta[property="og:url"]', atributo('content', urlCanonica))
    .transform(html)

  const salida = new Response(res.body, res)
  salida.headers.set('content-type', 'text/html; charset=utf-8')
  salida.headers.set('cache-control', 'public, max-age=60')
  return salida
}

async function leerDatos(env, url, slug) {
  const res = await leerArchivo(env, url, `/tiendas/${slug}/data.json`)
  if (!res) return null
  try {
    return await res.json()
  } catch {
    return null
  }
}

// Con not_found_handling = SPA, un archivo inexistente devuelve index.html (200).
// Aquí se distingue para responder 404 de verdad.
async function leerArchivo(env, url, ruta) {
  const res = await env.ASSETS.fetch(new URL(ruta, url))
  if (!res.ok) return null
  const tipo = res.headers.get('content-type') || ''
  if (tipo.includes('text/html') && !ruta.endsWith('.html')) return null
  return res
}

async function noEncontrada(request, env) {
  // La app muestra "Catálogo no encontrado" cuando no logra leer los datos.
  const html = await env.ASSETS.fetch(new URL('/', request.url))
  return new Response(html.body, {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  })
}

const atributo = (nombre, valor) => ({ element: (e) => e.setAttribute(nombre, valor) })
const tieneExtension = (ruta) => /\.[a-z0-9]+$/i.test(ruta)

function conCache(res, segundos) {
  const salida = new Response(res.body, res)
  salida.headers.set('cache-control', `public, max-age=${segundos}`)
  return salida
}
