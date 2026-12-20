import { precio } from './tienda.js'
import { opcionesPedido } from './config.js'
import { requiereDireccion } from './entrega.js'
import { crearReferencia } from './referencia.js'
import { textosModo } from './modos.js'

const SEPARADOR = '━━━━━━━━━━━━━━━━━━'

function detalleProducto({ producto, cant }, moneda, plantilla, textos) {
  const nombre = textos.cantidades ? `${cant} × ${producto.nombre}` : producto.nombre
  let costo = textos.porCotizar
  if (producto.precio != null && !textos.cantidades) costo = precio(producto.precio, moneda, textos.sinCosto)
  else if (producto.precio != null) {
    costo = `${precio(producto.precio, moneda)} × ${cant} = ${precio(producto.precio * cant, moneda)}`
  }

  switch (plantilla) {
    case 'compacto':
      return `${nombre} · ${costo}`
    case 'minimalista':
      return `• ${nombre} — ${costo}`
    case 'personalizado':
      return `${producto.emoji || '🛒'} *${nombre}*\n${costo}`
    default:
      return `*${nombre}*\n   ${costo}`
  }
}

// El mismo texto se muestra en la vista previa y se codifica para wa.me.
export function mensajePedido({ tienda, lineas, resumen, cliente, referencia = crearReferencia() }) {
  const op = opcionesPedido(tienda)
  const textos = textosModo(tienda)
  const comprobante = op.plantilla === 'comprobante'
  const compacto = op.plantilla === 'compacto'
  const sencillo = op.plantilla === 'minimalista'
  const emoji = (simbolo) => sencillo ? '' : simbolo + ' '
  const bloques = []
  const codigo = '#' + referencia.codigo

  if (op.saludo) bloques.push(op.saludo)
  if (comprobante) {
    bloques.push(`${op.emoji} *${textos.encabezado}* ${codigo}\n🏪 *${tienda.nombre}*\n🕒 ${referencia.fechaHora}`)
    bloques.push(`${SEPARADOR}\n📦 *${textos.seccion}*`)
  } else if (op.plantilla === 'personalizado') {
    if (!op.saludo) bloques.push(`${op.emoji} *¡Hola, ${tienda.nombre}!*`)
    bloques.push(`${textos.introPersonalizado}\n*${tienda.nombre} · ${codigo}*\n${referencia.fechaHora}`)
  } else {
    bloques.push(`${emoji(op.emoji)}*${tienda.nombre} · ${textos.pedido} ${codigo}*\n${referencia.fechaHora}`)
  }

  const productos = lineas.map((l) => detalleProducto(l, tienda.moneda, op.plantilla, textos))
  bloques.push(productos.join(compacto || sencillo ? '\n' : '\n\n'))

  const importes = [`${emoji('💰')}*${resumen.etiqueta}: ${resumen.importe}*`]
  if (resumen.parcial) importes.push(textos.faltaCotizarMensaje)
  if (op.mostrarAhorro && resumen.ahorro) importes.push(`${emoji('🏷️')}Ahorro: ${resumen.ahorro}`)
  if (comprobante) {
    importes.unshift(SEPARADOR)
    importes.push(SEPARADOR)
  }
  bloques.push(importes.join('\n'))

  const datos = []
  if (comprobante) datos.push(`👤 *${textos.datos}*`)
  if (cliente.nombre) datos.push(`Nombre: ${cliente.nombre.trim()}`)
  if (cliente.entrega) datos.push(`${emoji(textos.iconoEntrega)}${textos.entrega}: ${cliente.entrega}`)
  if (cliente.fecha) datos.push(`${emoji('📅')}Fecha: ${fechaLegible(cliente.fecha)}`)
  if (requiereDireccion(cliente.entrega) && cliente.direccion?.trim()) {
    const direccion = cliente.direccion.trim()
    datos.push(`${emoji('📍')}Dirección: ${direccion}`)
    if (op.mostrarMapa) datos.push(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`)
  }
  bloques.push(datos.join('\n'))
  if (cliente.nota?.trim()) bloques.push(`${emoji('📝')}Nota: ${cliente.nota.trim()}`)

  if (op.cierre) bloques.push(op.cierre)
  if (op.firma) bloques.push(`_${op.firma}_`)
  return bloques.filter(Boolean).join(compacto ? '\n' : '\n\n')
}

// Usa hora local para no desplazar un día la fecha elegida.
function fechaLegible(iso) {
  const [a, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('es-BO', { dateStyle: 'full' }).format(new Date(a, m - 1, d))
}

export function mensajeConsulta(tienda, producto) {
  return `Hola ${tienda.nombre} 👋, quisiera consultar por: ${producto.nombre}`
}

// El número va en formato internacional, solo dígitos (ej. 591 7xxxxxxx → 5917xxxxxxx).
export function enlaceWhatsApp(numero, texto) {
  const n = String(numero).replace(/\D/g, '')
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`
}
