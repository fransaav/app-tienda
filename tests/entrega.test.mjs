import assert from 'node:assert/strict'
import test from 'node:test'
import { prepararEntrega } from '../src/lib/entrega.js'

const cliente = { nombre: 'Ana', entrega: 'Delivery', direccion: '  Calle 21  ', fecha: '2027-01-01' }

test('los envíos exigen una dirección con contenido y eliminan espacios sobrantes', () => {
  const tienda = { entrega: ['Delivery', 'Envío', 'Envio local', 'A domicilio'] }
  for (const entrega of tienda.entrega) {
    const sinDireccion = prepararEntrega(tienda, { ...cliente, entrega, direccion: '   ' })
    assert.equal(sinDireccion.pideDireccion, true)
    assert.match(sinDireccion.pista, /dirección/)
    const pedido = prepararEntrega(tienda, { ...cliente, entrega })
    assert.equal(pedido.pista, '')
    assert.equal(pedido.cliente.direccion, 'Calle 21')
  }
})

test('una entrega retirada obliga a elegir otra opción y no se envía la dirección anterior', () => {
  const tienda = { entrega: ['Retiro'] }
  const obsoleta = prepararEntrega(tienda, cliente)
  assert.match(obsoleta.pista, /Elige/)
  assert.equal(obsoleta.pideDireccion, false)
  assert.equal(obsoleta.cliente.entrega, '')
  assert.equal(obsoleta.cliente.direccion, '')

  const retiro = prepararEntrega(tienda, { ...cliente, entrega: 'Retiro' })
  assert.equal(retiro.pista, '')
  assert.equal(retiro.cliente.entrega, 'Retiro')
  assert.equal(retiro.cliente.direccion, '')
})

test('sin opciones ni fecha obligatoria, el mensaje omite los datos de entrega guardados', () => {
  const pedido = prepararEntrega({}, cliente)
  assert.equal(pedido.pista, '')
  assert.deepEqual(pedido.cliente, { nombre: 'Ana', entrega: '', direccion: '', fecha: '' })
})

test('la fecha mínima se calcula con el día local y vuelve a validarse al cruzar medianoche', () => {
  const tienda = { pedirFecha: true, anticipacionDias: 1 }
  const antes = prepararEntrega(tienda, cliente, new Date(2026, 11, 31, 23, 59, 59))
  assert.equal(antes.fechaMinima, '2027-01-01')
  assert.equal(antes.pista, '')
  assert.equal(antes.cliente.fecha, cliente.fecha)
  const despues = prepararEntrega(tienda, cliente, new Date(2027, 0, 1, 0, 0, 0))
  assert.equal(despues.fechaMinima, '2027-01-02')
  assert.match(despues.pista, /fecha/)
})

test('sin anticipo se acepta hoy y se rechazan las fechas vacías, pasadas o imposibles', () => {
  const hoy = new Date(2027, 0, 1, 20)
  const tienda = { pedirFecha: true }
  assert.equal(prepararEntrega(tienda, cliente, hoy).pista, '')
  for (const fecha of ['', '2026-12-31', '2027-02-31', 'inválida']) {
    assert.match(prepararEntrega(tienda, { ...cliente, fecha }, hoy).pista, /fecha/)
  }
})
