import assert from 'node:assert/strict'
import test from 'node:test'

globalThis.window = { location: new URL('https://tienda.saavedra.ia.bo/') }
const { mensajePedido } = await import('../src/lib/whatsapp.js')
const { resumirPedido } = await import('../src/lib/carrito.js')
delete globalThis.window
const { formatoWhatsApp } = await import('../src/lib/formatoWhatsApp.js')
const { contactoComercial, prepararConsulta } = await import('../src/lib/consultaComercial.js')

const referencia = { codigo: 'ABCD2345', fechaHora: '19 de diciembre de 2026, 10:30' }
const lineas = [
  { producto: { id: 'torta', nombre: 'Torta', emoji: '🎂', precio: 180, precioAntes: 200 }, cant: 2 },
  { producto: { id: 'vela', nombre: 'Vela', precio: 5 }, cant: 1 },
]
const cliente = { nombre: ' Ana ', entrega: 'Delivery', direccion: 'Calle 21 #5', nota: '' }

function armar(mensaje = {}, datos = cliente) {
  const tienda = { nombre: 'Dulce', moneda: 'Bs', mensajePedido: mensaje }
  return mensajePedido({ tienda, lineas, resumen: resumirPedido(lineas, 'Bs'), cliente: datos, referencia })
}

test('el resumen informa el ahorro sin descontarlo dos veces', () => {
  const r = resumirPedido(lineas, 'Bs')
  assert.equal(r.importe, 'Bs 365')
  assert.equal(r.ahorro, 'Bs 40')
  assert.equal(resumirPedido([lineas[1]], 'Bs').ahorro, null)
})

test('el comprobante incluye referencia, importes, mapa y firma', () => {
  const texto = armar()
  assert.match(texto, /^🛍️ \*NUEVO PEDIDO\* #ABCD2345\n🏪 \*Dulce\*\n🕒 19 de diciembre/)
  assert.match(texto, /\*2 × Torta\*\n   Bs 180 × 2 = Bs 360/)
  assert.match(texto, /💰 \*Total: Bs 365\*\n🏷️ Ahorro: Bs 40\n━/)
  assert.match(texto, /Nombre: Ana\n🚚 Entrega: Delivery\n📍 Dirección: Calle 21 #5\nhttps:\/\/www\.google\.com\/maps\/search\/\?api=1&query=Calle%2021%20%235/)
  assert.match(texto, /_Pedido desde tienda\.saavedra\.ia\.bo_$/)
})

test('el minimalista no usa emojis decorativos', () => {
  const texto = armar({ plantilla: 'minimalista' })
  assert.match(texto, /^\*Dulce · Pedido #ABCD2345\*/)
  assert.match(texto, /• 2 × Torta — Bs 180 × 2 = Bs 360\n• 1 × Vela — Bs 5 × 1 = Bs 5/)
  assert.doesNotMatch(texto, /[💰🚚📍🏷️]/u)
})

test('el personalizado usa el emoji de cada producto', () => {
  const texto = armar({ plantilla: 'personalizado', emoji: '🧁' })
  assert.match(texto, /^🧁 \*¡Hola, Dulce!\*/)
  assert.match(texto, /🎂 \*2 × Torta\*/)
  assert.match(texto, /🛒 \*1 × Vela\*/)
})

test('el compacto usa una línea por dato', () => {
  const texto = armar({ plantilla: 'compacto', firma: '', cierre: '' })
  assert.doesNotMatch(texto, /\n\n/)
  assert.match(texto, /2 × Torta · Bs 180 × 2 = Bs 360\n1 × Vela · Bs 5 × 1 = Bs 5\n💰/)
})

test('las opciones ocultan mapa, ahorro, cierre y firma, y el saludo va primero', () => {
  const texto = armar({ saludo: 'Buenas', mostrarMapa: false, mostrarAhorro: false, cierre: '', firma: '' })
  assert.match(texto, /^Buenas\n\n/)
  assert.doesNotMatch(texto, /google|Ahorro|Gracias|tienda\.saavedra\.ia\.bo/)
})

test('la dirección solo aparece si la entrega la requiere', () => {
  const texto = armar({}, { ...cliente, entrega: 'Retiro en el local' })
  assert.doesNotMatch(texto, /Dirección|google/)
})

test('la vista previa interpreta negrita, cursiva y tachado, y deja los enlaces intactos', () => {
  assert.deepEqual(formatoWhatsApp('*Hola* a_b_c ~no~ _fin_'), [[
    { texto: 'Hola', estilo: 'negrita' }, { texto: ' a_b_c ' },
    { texto: 'no', estilo: 'tachado' }, { texto: ' ' }, { texto: 'fin', estilo: 'cursiva' },
  ]])
  assert.deepEqual(formatoWhatsApp('ver https://x.bo/a_b_c\n\n* no *'), [
    [{ texto: 'ver ' }, { texto: 'https://x.bo/a_b_c', estilo: 'enlace' }],
    [],
    [{ texto: '* no *' }],
  ])
})

test('la consulta comercial valida los datos y normaliza los espacios', () => {
  const malos = prepararConsulta({ negocio: ' ', cantidad: '2.5', ciudad: '' })
  assert.deepEqual(Object.keys(malos.errores), ['negocio', 'cantidad', 'ciudad'])
  assert.equal(malos.texto, '')
  assert.ok(prepararConsulta({ negocio: 'A', cantidad: '0', ciudad: 'B' }).errores.cantidad)
  const { errores, texto } = prepararConsulta({ negocio: ' Pan   Luz ', cantidad: ' 25 ', ciudad: 'La  Paz' })
  assert.deepEqual(errores, {})
  assert.match(texto, /\*Mi negocio:\* Pan Luz\n📦 \*Cantidad de productos:\* 25\n📍 \*Ciudad:\* La Paz/)
})

test('el contacto comercial acepta solo números internacionales', () => {
  assert.equal(contactoComercial('+591 721-36116'), '59172136116')
  assert.equal(contactoComercial('123'), '')
  assert.equal(contactoComercial(undefined), '')
})
