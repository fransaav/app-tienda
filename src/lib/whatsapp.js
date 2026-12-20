import { precio } from './tienda.js'

// Arma el texto del pedido. Se mantiene simple para que se lea bien en WhatsApp.
export function mensajePedido({ tienda, lineas, total, cliente, hayPreciosAConsultar }) {
  const m = tienda.moneda
  const partes = [`Hola ${tienda.nombre} 👋, quiero hacer este pedido:`, '']

  for (const { producto, cant } of lineas) {
    const sub = producto.precio == null ? 'precio a consultar' : precio(producto.precio * cant, m)
    partes.push(`• ${cant} × ${producto.nombre} — ${sub}`)
  }

  partes.push('', `*Total: ${precio(total, m)}*${hayPreciosAConsultar ? ' (más productos a consultar)' : ''}`)
  if (cliente.nombre) partes.push(`Nombre: ${cliente.nombre}`)
  if (cliente.entrega) partes.push(`Entrega: ${cliente.entrega}`)
  if (cliente.direccion) partes.push(`Dirección: ${cliente.direccion}`)
  if (cliente.nota) partes.push(`Nota: ${cliente.nota}`)
  return partes.join('\n')
}

export function mensajeConsulta(tienda, producto) {
  return `Hola ${tienda.nombre} 👋, quisiera consultar por: ${producto.nombre}`
}

// El número va en formato internacional, solo dígitos (ej. 591 7xxxxxxx → 5917xxxxxxx).
export function enlaceWhatsApp(numero, texto) {
  const n = String(numero).replace(/\D/g, '')
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`
}
