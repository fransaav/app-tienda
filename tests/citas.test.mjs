import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'

globalThis.window = { location: new URL('https://tienda.saavedra.ia.bo/') }
const { estado, precio } = await import('../src/lib/tienda.js')
const { cantidad, cambiar, lineas, resumen, vaciar } = await import('../src/lib/carrito.js')
const { mensajePedido } = await import('../src/lib/whatsapp.js')
delete globalThis.window
const { prepararEntrega } = await import('../src/lib/entrega.js')
const { opcionesPedido } = await import('../src/lib/config.js')

const referencia = { codigo: 'ABCD2345', fechaHora: '20 de diciembre de 2026, 10:30' }

beforeEach(() => {
  vaciar()
  estado.tienda = {
    nombre: 'Sonríe',
    moneda: 'Bs',
    modo: 'citas',
    entrega: ['Primera consulta', 'Ya soy paciente'],
    pedirFecha: true,
    productos: [
      { id: 'evaluacion', nombre: 'Evaluación', precio: 0, disponible: true },
      { id: 'limpieza', nombre: 'Limpieza', precio: 200, disponible: true },
      { id: 'brackets', nombre: 'Brackets', precio: null, disponible: true },
    ],
  }
})

const mensaje = (cliente = { nombre: 'Ana', entrega: 'Primera consulta', fecha: '2026-12-22' }) =>
  mensajePedido({ tienda: estado.tienda, lineas: lineas.value, resumen: resumen.value, cliente, referencia })

test('en modo citas cada servicio se elige una sola vez, incluso con cantidades guardadas', () => {
  cambiar('limpieza', 1)
  cambiar('limpieza', 1)
  assert.equal(cantidad('limpieza'), 1)
  estado.tienda.modo = undefined
  cambiar('limpieza', 3)
  estado.tienda.modo = 'citas'
  assert.equal(lineas.value[0].cant, 1)
  assert.equal(resumen.value.importe, 'Bs 200')
})

test('el precio cero dice "Sin costo" solo en modo citas', () => {
  assert.equal(precio(0, 'Bs'), 'Bs 0')
  assert.equal(precio(0, 'Bs', 'Sin costo'), 'Sin costo')
  cambiar('evaluacion', 1)
  assert.equal(resumen.value.importe, 'Sin costo')
})

test('el mensaje habla de una cita, sin cantidades, con el tipo de consulta y la fecha preferida', () => {
  cambiar('evaluacion', 1)
  cambiar('brackets', 1)
  const texto = mensaje()
  assert.match(texto, /^📅 \*SOLICITUD DE CITA\* #ABCD2345/)
  assert.match(texto, /📦 \*SERVICIOS\*/)
  assert.match(texto, /\*Evaluación\*\n   Sin costo/)
  assert.match(texto, /\*Brackets\*\n   Se cotiza en la consulta/)
  assert.match(texto, /Algunos servicios se cotizan en la consulta\./)
  assert.match(texto, /👤 \*DATOS DEL PACIENTE\*\nNombre: Ana\n🩺 Tipo de consulta: Primera consulta\n📅 Fecha:/)
  assert.match(texto, /_Solicitud desde tienda\.saavedra\.ia\.bo_$/)
  assert.doesNotMatch(texto, /×|PEDIDO|Entrega:/)
})

test('las pistas del formulario y los valores por defecto del mensaje usan el vocabulario de citas', () => {
  const sinTipo = prepararEntrega(estado.tienda, { nombre: 'Ana', entrega: '', fecha: '' })
  assert.equal(sinTipo.pista, 'Elige el tipo de consulta.')
  const sinFecha = prepararEntrega(estado.tienda, { nombre: 'Ana', entrega: 'Ya soy paciente', fecha: '' })
  assert.equal(sinFecha.pista, 'Elige una fecha válida para tu cita.')
  assert.equal(opcionesPedido(estado.tienda).firma, 'Solicitud desde tienda.saavedra.ia.bo')
  assert.equal(opcionesPedido({ modo: 'citas', mensajePedido: { firma: 'Mía' } }).firma, 'Mía')
})
