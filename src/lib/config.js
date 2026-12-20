// Configuración compartida por la app, el Worker y el validador.
export const DOMINIO = 'tienda.ia.bo'

// Subdominios que nunca pueden ser una tienda.
export const RESERVADOS = ['www', 'admin', 'panel', 'api', 'demo', 'app', 'mail', 'c', 'tiendas', 'assets', 'img']

// minúsculas, números y guiones; sin guion al inicio ni al final; máx. 63.
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/

export const esSlugValido = (s) => SLUG_RE.test(s) && !RESERVADOS.includes(s)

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
