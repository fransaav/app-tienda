import { reactive, computed, watch } from 'vue'
import { estado, precio, ubicacion } from './tienda.js'

const CLAVE = `carrito:${ubicacion.slug}`

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {}
  } catch {
    return {}
  }
}

const guardado = ubicacion.slug ? leer() : {}

// items: { [idProducto]: cantidad }
export const carrito = reactive({
  items: guardado.items || {},
  cliente: { nombre: '', entrega: '', direccion: '', fecha: '', nota: '', ...guardado.cliente },
})

if (ubicacion.slug) {
  watch(carrito, () => localStorage.setItem(CLAVE, JSON.stringify(carrito)), { deep: true })
}

export function cantidad(id) {
  const unidades = carrito.items[id]
  return Number.isInteger(unidades) ? unidades : 0
}

export function cambiar(id, delta) {
  const n = Math.max(0, Math.min(99, cantidad(id) + delta))
  if (n === 0) delete carrito.items[id]
  else carrito.items[id] = n
}

export function vaciar() {
  carrito.items = {}
  carrito.cliente.nota = ''
}

// Líneas del pedido; ignora productos que ya no existen o están agotados.
export const lineas = computed(() => {
  const productos = estado.tienda?.productos || []
  return Object.entries(carrito.items)
    .map(([id, cant]) => ({ producto: productos.find((p) => p.id === id), cant }))
    .filter((l) => l.producto && l.producto.disponible)
})

export const totalUnidades = computed(() => lineas.value.reduce((s, l) => s + l.cant, 0))

// La barra, el carrito y WhatsApp distinguen un precio pendiente de uno gratuito.
export const resumen = computed(() => {
  const cotizadas = lineas.value.filter(({ producto }) => producto.precio != null)
  const suma = cotizadas.reduce((s, { producto, cant }) => s + producto.precio * cant, 0)
  const parcial = cotizadas.length > 0 && cotizadas.length < lineas.value.length
  return {
    etiqueta: parcial ? 'Subtotal' : 'Total',
    importe: cotizadas.length ? precio(suma, estado.tienda.moneda) : 'Por cotizar',
    parcial,
  }
})
