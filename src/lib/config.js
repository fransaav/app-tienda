// Configuración compartida por la app, el Worker y el validador.
import { textosModo } from './modos.js'

export { MODOS } from './modos.js'
export const DOMINIO = 'tienda.saavedra.ia.bo'

export const PLANTILLAS_PEDIDO = ['comprobante', 'minimalista', 'personalizado', 'compacto']

// Las tiendas pueden cambiar solo los campos que necesiten en su data.json.
export function opcionesPedido(tienda) {
  return {
    plantilla: 'comprobante',
    saludo: '',
    ...textosModo(tienda).mensaje,
    mostrarMapa: true,
    mostrarAhorro: true,
    ...tienda.mensajePedido,
  }
}

// Subdominios que nunca pueden ser una tienda.
export const RESERVADOS = ['www', 'admin', 'panel', 'api', 'demo', 'app', 'mail', 'c', 'tiendas', 'assets', 'img']

// minúsculas, números y guiones; sin guion al inicio ni al final; máx. 63.
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/

export const esSlugValido = (s) => typeof s === 'string' && SLUG_RE.test(s) && !RESERVADOS.includes(s)

// null indica una página del sitio. En /c y /c/ falta el slug, por eso se valida como cadena vacía.
export function slugEnRuta(pathname) {
  if (pathname !== '/c' && !pathname.startsWith('/c/')) return null
  return pathname.split('/')[2] ?? ''
}

// Devuelve el subdominio de primer nivel de `host` bajo `dominio` (o .localhost), o null.
export function subdominioDe(host, dominio = DOMINIO) {
  for (const base of [dominio, 'localhost']) {
    if (host.endsWith('.' + base)) {
      const sub = host.slice(0, -(base.length + 1))
      return sub.includes('.') ? null : sub
    }
  }
  return null
}
