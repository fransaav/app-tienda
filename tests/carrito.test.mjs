import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { computed } from 'vue'

globalThis.window = { location: new URL('https://tienda.saavedra.ia.bo/') }
const { estado } = await import('../src/lib/tienda.js')
const { cantidad, cambiar, lineas, resumen, totalUnidades, vaciar } = await import('../src/lib/carrito.js')
const { enlaceWhatsApp, mensajePedido } = await import('../src/lib/whatsapp.js')
delete globalThis.window

beforeEach(() => {
  vaciar()
  estado.tienda = {
    nombre: 'Prueba',
    moneda: 'Bs',
    productos: [
      { id: '123', nombre: 'Taza', precio: 45, disponible: true },
      { id: 'tarjeta', nombre: 'Tarjeta', precio: null, disponible: true },
      { id: 'muestra', nombre: 'Muestra', precio: 0, disponible: true },
      { id: 'agotado', nombre: 'Agotado', precio: 20, disponible: false },
    ],
  }
})

function mensaje() {
  const texto = mensajePedido({
    tienda: estado.tienda,
    lineas: lineas.value,
    resumen: resumen.value,
    cliente: { nombre: 'Ana María', nota: 'Taza & tarjeta' },
  })
  const enlace = new URL(enlaceWhatsApp('59170000000', texto))
  return enlace.searchParams.get('text')
}

test('un producto sin precio queda por cotizar en el carrito y en WhatsApp', () => {
  cambiar('tarjeta', 1)
  assert.equal(resumen.value.importe, 'Por cotizar')
  assert.match(mensaje(), /Total: Por cotizar/)
  assert.doesNotMatch(mensaje(), /Bs 0/)
})

test('el subtotal mixto solo suma precios conocidos y vuelve a ser total al quitar la consulta', () => {
  cambiar('123', 2)
  cambiar('tarjeta', 1)
  assert.equal(totalUnidades.value, 3)
  assert.equal(resumen.value.importe, 'Bs 90')
  assert.match(mensaje(), /Subtotal: Bs 90/)
  assert.match(mensaje(), /Falta sumar/)
  cambiar('tarjeta', -1)
  assert.match(mensaje(), /Total: Bs 90/)
  assert.doesNotMatch(mensaje(), /Subtotal|Falta sumar/)
  assert.match(mensaje(), /Nombre: Ana María\n\n📝 Nota: Taza & tarjeta/)
})

test('el importe cero sigue siendo válido con productos gratuitos', () => {
  cambiar('muestra', 1)
  assert.match(mensaje(), /Total: Bs 0/)
  cambiar('tarjeta', 1)
  assert.match(mensaje(), /Subtotal: Bs 0/)
})

test('el pedido omite productos agotados o retirados, incluso al calcular el subtotal', () => {
  cambiar('agotado', 1)
  cambiar('retirado', 1)
  cambiar('tarjeta', 1)
  assert.equal(totalUnidades.value, 1)
  assert.equal(resumen.value.importe, 'Por cotizar')
  assert.doesNotMatch(mensaje(), /Agotado|Subtotal/)
})

test('las cantidades son reactivas, de 0 a 99, incluso para un id llamado constructor', () => {
  for (const id of ['123', 'constructor']) {
    const unidades = computed(() => cantidad(id))
    assert.equal(unidades.value, 0)
    cambiar(id, 1)
    assert.equal(unidades.value, 1)
    cambiar(id, 100)
    assert.equal(unidades.value, 99)
    vaciar()
    assert.equal(unidades.value, 0)
  }
})
