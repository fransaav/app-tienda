import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

const script = join(import.meta.dirname, '..', 'scripts', 'validar.mjs')
const producto = { id: '123', nombre: 'Taza', precio: 20, foto: 'taza.svg' }
const tienda = { nombre: 'Prueba', whatsapp: '59170000000', moneda: 'Bs', productos: [producto] }

// Ejecuta el mismo comando del build con catálogos temporales, sin tocar las tiendas reales.
function validar(t, ...tiendas) {
  const raiz = mkdtempSync(join(tmpdir(), 'validar-tiendas-'))
  t.after(() => rmSync(raiz, { recursive: true }))
  tiendas.forEach((datos, i) => {
    const dir = join(raiz, `tienda-${i}`)
    mkdirSync(dir)
    writeFileSync(join(dir, 'taza.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
    writeFileSync(join(dir, 'data.json'), JSON.stringify(datos))
  })
  const resultado = spawnSync(process.execPath, [script, raiz], { encoding: 'utf8' })
  if (resultado.error) throw resultado.error
  return resultado
}

test('acepta identificadores de texto, precios por consultar y disponibilidad opcional o booleana', (t) => {
  const { status, stderr } = validar(t, tienda, {
    ...tienda,
    entrega: ['Retiro en tienda', 'Envío a domicilio'],
    productos: [
      { ...producto, disponible: false },
      { ...producto, id: 'taza-2', precio: null, disponible: true },
    ],
  })
  assert.equal(status, 0, stderr)
})

test('rechaza identificadores numéricos y valores de disponibilidad que no sean booleanos', (t) => {
  const { status, stderr, stdout } = validar(t, {
    ...tienda,
    productos: [
      { ...producto, id: 123 },
      { ...producto, id: 'otro', disponible: 'false' },
      { ...producto, id: 'tercero', disponible: null },
    ],
  })
  assert.equal(status, 1)
  assert.match(stderr, /producto #1 .*"id"/)
  assert.match(stderr, /producto #2 .*"disponible"/)
  assert.match(stderr, /producto #3 .*"disponible"/)
  assert.doesNotMatch(stdout, /✓/)
})

test('informa de productos mal formados y sigue revisando los demás catálogos', (t) => {
  const { status, stderr } = validar(t, null, {
    ...tienda,
    productos: [null, [], { ...producto, nombre: ' ', foto: 123 }, producto],
  })
  assert.equal(status, 1)
  assert.match(stderr, /data.json debe contener un objeto/)
  assert.match(stderr, /producto #1: debe ser un objeto/)
  assert.match(stderr, /producto #2: debe ser un objeto/)
  assert.match(stderr, /producto #3: "nombre"/)
  assert.match(stderr, /producto #3: "foto"/)
  assert.match(stderr, /producto #4 .*"id" repetido/)
})

test('las opciones de entrega deben ser textos distintos y no vacíos', (t) => {
  const { status, stderr } = validar(
    t,
    { ...tienda, entrega: 'Retiro' },
    { ...tienda, entrega: ['Retiro', '  ', 1, ' retiro '] },
  )
  assert.equal(status, 1)
  assert.match(stderr, /"entrega" debe ser una lista/)
  assert.match(stderr, /"entrega" #2/)
  assert.match(stderr, /"entrega" #3/)
  assert.match(stderr, /"entrega" repetida/)
})

test('avisa si la vista previa usa un SVG, incluso mediante imagenCompartir', (t) => {
  const { status, stderr } = validar(t, { ...tienda, imagenCompartir: 'taza.svg' })
  assert.equal(status, 0)
  assert.match(stderr, /SVG en la vista previa/)
})
