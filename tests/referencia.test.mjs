import assert from 'node:assert/strict'
import test from 'node:test'
import { crearReferencia } from '../src/lib/referencia.js'

test('la referencia contiene ocho símbolos legibles, sin prefijo', () => {
  const { codigo, fechaHora } = crearReferencia()
  assert.match(codigo, /^[A-HJ-NP-Z2-9]{8}$/)
  assert.equal(typeof fechaHora, 'string')
})

test('el pedido cambia de año a medianoche en Bolivia y muestra la hora en 24 horas', () => {
  const antes = crearReferencia(new Date('2027-01-01T03:59:59Z'))
  const despues = crearReferencia(new Date('2027-01-01T04:00:00Z'))
  assert.match(antes.fechaHora, /^31 de diciembre de 2026.*23:59$/)
  assert.match(despues.fechaHora, /^1 de enero de 2027.*00:00$/)
})
