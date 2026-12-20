// Interpreta el formato básico de WhatsApp (*negrita*, _cursiva_, ~tachado~)
// para mostrar la vista previa sin usar HTML. Los enlaces se dejan intactos.
const ESTILOS = { '*': 'negrita', _: 'cursiva', '~': 'tachado' }
const ENLACE = /https?:\/\/\S+/g
const MARCA = /(?<![\p{L}\p{N}])([*_~])(?=\S)(.*?\S)\1(?![\p{L}\p{N}])/gu

function formatearTexto(texto) {
  const partes = []
  let desde = 0
  for (const m of texto.matchAll(MARCA)) {
    if (m.index > desde) partes.push({ texto: texto.slice(desde, m.index) })
    partes.push({ texto: m[2], estilo: ESTILOS[m[1]] })
    desde = m.index + m[0].length
  }
  if (desde < texto.length) partes.push({ texto: texto.slice(desde) })
  return partes
}

export function formatoWhatsApp(mensaje) {
  return mensaje.split('\n').map((linea) => {
    const partes = []
    let desde = 0
    for (const m of linea.matchAll(ENLACE)) {
      partes.push(...formatearTexto(linea.slice(desde, m.index)))
      partes.push({ texto: m[0], estilo: 'enlace' })
      desde = m.index + m[0].length
    }
    partes.push(...formatearTexto(linea.slice(desde)))
    return partes
  })
}
