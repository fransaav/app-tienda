import { precio } from './tienda.js'

// Arma el texto del pedido. Se mantiene simple para que se lea bien en WhatsApp.
export function mensajePedido({ tienda, lineas, resumen, cliente }) {
  const m = tienda.moneda
  const partes = [`Hola ${tienda.nombre} 👋, quiero hacer este pedido:`, '']

  for (const { producto, cant } of lineas) {
    const sub = producto.precio == null ? 'precio a consultar' : precio(producto.precio * cant, m)
    partes.push(`• ${cant} × ${producto.nombre} — ${sub}`)
  }

  partes.push('', `*${resumen.etiqueta}: ${resumen.importe}*`)
  if (resumen.parcial) partes.push('Falta sumar los productos por cotizar.')
  if (cliente.nombre) partes.push(`Nombre: ${cliente.nombre}`)
  if (cliente.entrega) partes.push(`Entrega: ${cliente.entrega}`)
  if (cliente.fecha) partes.push(`Para el: ${fechaLegible(cliente.fecha)}`)
  if (cliente.direccion) partes.push(`Dirección: ${cliente.direccion}`)
  if (cliente.nota) partes.push(`Nota: ${cliente.nota}`)
  return partes.join('\n')
}

// "2026-12-27" → "sábado 27 de diciembre" (se arma en hora local para no correr un día)
function fechaLegible(iso) {
  const [a, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', month: 'long' }).format(
    new Date(a, m - 1, d),
  )
}

export function mensajeConsulta(tienda, producto) {
  return `Hola ${tienda.nombre} 👋, quisiera consultar por: ${producto.nombre}`
}

// El número va en formato internacional, solo dígitos (ej. 591 7xxxxxxx → 5917xxxxxxx).
export function enlaceWhatsApp(numero, texto) {
  const n = String(numero).replace(/\D/g, '')
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`
}
