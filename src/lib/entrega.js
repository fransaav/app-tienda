function fechaLocal(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function fechaValida(fecha, minima) {
  // Comprueba también las fechas guardadas que el navegador no mostraría, como el 31 de febrero.
  return fecha >= minima && fechaLocal(new Date(`${fecha}T12:00:00`)) === fecha
}

import { textosModo } from './modos.js'

export const requiereDireccion = (entrega) => /env[ií]o|domicilio|delivery/i.test(entrega)

// Tanto el formulario como el mensaje usan las opciones vigentes de la tienda.
export function prepararEntrega(tienda, cliente, hoy = new Date()) {
  const opciones = tienda.entrega || []
  const entrega = opciones.includes(cliente.entrega) ? cliente.entrega : ''
  const pideDireccion = requiereDireccion(entrega)
  const direccion = pideDireccion ? (cliente.direccion || '').trim() : ''
  const fecha = tienda.pedirFecha ? cliente.fecha : ''
  const minima = new Date(hoy)
  minima.setDate(minima.getDate() + (tienda.anticipacionDias || 0))
  const fechaMinima = fechaLocal(minima)

  const textos = textosModo(tienda)
  let pista = ''
  if (opciones.length && !entrega) pista = textos.elegirEntrega
  else if (pideDireccion && !direccion) pista = 'Escribe tu dirección o zona.'
  else if (tienda.pedirFecha && !fechaValida(fecha, fechaMinima)) pista = textos.fechaInvalida

  return { opciones, pideDireccion, fechaMinima, pista, cliente: { ...cliente, entrega, direccion, fecha } }
}
