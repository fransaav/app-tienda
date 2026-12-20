import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../worker/index.js'

globalThis.window = { location: new URL('https://tienda.saavedra.ia.bo/c/admin/') }
const { resolverTienda, estado } = await import('../src/lib/tienda.js')
delete globalThis.window

// Como en Cloudflare con el fallback de SPA, un archivo ausente devuelve HTML con estado 200.
const ASSETS = {
  fetch(request) {
    const { pathname } = new URL(request.url ?? request)
    if (pathname === '/tiendas/reposteria/data.json') return Response.json({ nombre: 'Repostería' })
    if (pathname === '/assets/app.js') return new Response('', { headers: { 'content-type': 'text/javascript' } })
    if (pathname === '/assets/app.css') return new Response('', { headers: { 'content-type': 'text/css' } })
    return new Response('<div id="app"></div>', { headers: { 'content-type': 'text/html' } })
  },
}
const pedir = (url) => worker.fetch(new Request(url), { ASSETS })

test('un subdominio reservado devuelve 404 y permite cargar los recursos de la pantalla de error', async () => {
  const origen = 'https://admin.tienda.saavedra.ia.bo'
  assert.equal(resolverTienda(new URL(origen)).invalido, true)
  assert.equal((await pedir(origen)).status, 404)
  assert.equal((await pedir(origen + '/data.json')).status, 404)
  for (const [ruta, tipo] of [['/assets/app.js', 'text/javascript'], ['/assets/app.css', 'text/css']]) {
    const res = await pedir(origen + ruta)
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('content-type'), tipo)
  }
})

test('el cliente y el Worker rechazan los slugs reservados, vacíos o inválidos por ruta', async () => {
  assert.equal(estado.error, 'no-encontrada')
  for (const ruta of ['/c/admin/', '/c/demo/carrito', '/c/www', '/c', '/c/', '/c//qr', '/c/-mal/']) {
    const url = new URL(ruta, 'https://tienda.saavedra.ia.bo')
    assert.equal(resolverTienda(url).invalido, true, ruta)
    assert.equal((await pedir(url)).status, 404, ruta)
  }
})

test('la portada y las dos formas de acceder a una tienda conservan sus rutas', async () => {
  assert.deepEqual(resolverTienda(new URL('https://tienda.saavedra.ia.bo/')), { slug: null, base: '/' })
  assert.equal((await pedir('https://tienda.saavedra.ia.bo/')).status, 200)
  for (const direccion of ['http://reposteria.localhost:8787/carrito', 'https://tienda.saavedra.ia.bo/c/reposteria/qr']) {
    const url = new URL(direccion)
    const { slug, archivos, base } = resolverTienda(url)
    assert.equal(slug, 'reposteria')
    assert.equal(base, url.pathname.startsWith('/c/') ? '/c/reposteria/' : '/')
    const datos = await pedir(url.origin + archivos + '/data.json')
    assert.equal((await datos.json()).nombre, 'Repostería')
  }
})

test('una tienda inexistente conserva el estado 404 pese al fallback de SPA', async () => {
  for (const url of ['https://ausente.tienda.saavedra.ia.bo/', 'https://tienda.saavedra.ia.bo/c/ausente/']) {
    assert.equal((await pedir(url)).status, 404)
  }
})

test('las redirecciones de www y de la barra final conservan el filtro', async () => {
  const destino = 'https://tienda.saavedra.ia.bo/c/reposteria/?cat=Tortas'
  for (const url of ['https://www.tienda.saavedra.ia.bo/c/reposteria/?cat=Tortas', 'https://tienda.saavedra.ia.bo/c/reposteria?cat=Tortas']) {
    const res = await pedir(url)
    assert.equal(res.status, 301)
    assert.equal(res.headers.get('location'), destino)
  }
})
