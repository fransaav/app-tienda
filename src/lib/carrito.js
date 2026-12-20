import { reactive, computed, watch } from 'vue'
import { estado, ubicacion } from './tienda.js'

const CLAVE = `carrito:${ubicacion.slug}`

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {}
  } catch {
    return {}
  }
}

const guardado = leer()

// items: { [idProducto]: cantidad }
export const carrito = reactive({
  items: guardado.items || {},
  cliente: { nombre: '', entrega: '', direccion: '', fecha: '', nota: '', ...guardado.cliente },
})

if (ubicacion.slug) {
  watch(carrito, () => localStorage.setItem(CLAVE, JSON.stringify(carrito)), { deep: true })
}

export const cantidad = (id) => carrito.items[id] || 0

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

export const total = computed(() =>
  lineas.value.reduce((s, l) => s + (l.producto.precio ?? 0) * l.cant, 0),
)

export const hayPreciosAConsultar = computed(() => lineas.value.some((l) => l.producto.precio == null))
