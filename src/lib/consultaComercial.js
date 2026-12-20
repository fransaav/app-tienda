export function contactoComercial(numero = '') {
  const digitos = numero.replace(/\D/g, '')
  return /^\d{10,15}$/.test(digitos) ? digitos : ''
}

export function prepararConsulta({ negocio, cantidad, ciudad }) {
  const nombre = negocio.trim().replace(/\s+/g, ' ')
  const lugar = ciudad.trim().replace(/\s+/g, ' ')
  const productos = Number(cantidad)
  const errores = {}

  if (!nombre) errores.negocio = 'Escribe el nombre de tu negocio.'
  if (!/^\d+$/.test(cantidad.trim()) || !Number.isSafeInteger(productos) || productos < 1) {
    errores.cantidad = 'Indica una cantidad entera mayor que cero.'
  }
  if (!lugar) errores.ciudad = 'Escribe tu ciudad.'
  if (Object.keys(errores).length) return { errores, texto: '' }

  const texto = [
    '👋 ¡Hola! Me interesa tener mi propio *catálogo digital*.',
    '',
    `🏪 *Mi negocio:* ${nombre}`,
    `📦 *Cantidad de productos:* ${productos}`,
    `📍 *Ciudad:* ${lugar}`,
    '',
    'Quisiera conocer los precios y los requisitos para empezar.',
    '',
    '🌐 _Consulta desde tienda.saavedra.ia.bo_',
  ].join('\n')

  return { errores, texto }
}
