import { reactive, computed, watch } from 'vue'
import { estado, precio, ubicacion } from './tienda.js'
import { textosModo } from './modos.js'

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

// En modo citas cada servicio se elige una sola vez.
export function cambiar(id, delta) {
  const maximo = textosModo(estado.tienda).cantidades ? 99 : 1
  const n = Math.max(0, Math.min(maximo, cantidad(id) + delta))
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
  const unica = !textosModo(estado.tienda).cantidades
  return Object.entries(carrito.items)
    .map(([id, cant]) => ({ producto: productos.find((p) => p.id === id), cant: unica ? 1 : cant }))
    .filter((l) => l.producto && l.producto.disponible)
})

export const totalUnidades = computed(() => lineas.value.reduce((s, l) => s + l.cant, 0))

// Los precios actuales ya incluyen el descuento. El ahorro solo se informa.
export function resumirPedido(items, moneda, textos = textosModo(null)) {
  const cotizadas = items.filter(({ producto }) => producto.precio != null)
  let suma = 0
  let ahorro = 0
  for (const { producto, cant } of cotizadas) {
    suma += producto.precio * cant
    if (producto.precioAntes > producto.precio) {
      ahorro += (producto.precioAntes - producto.precio) * cant
    }
  }
  const parcial = cotizadas.length > 0 && cotizadas.length < items.length
  return {
    etiqueta: parcial ? 'Subtotal' : 'Total',
    importe: cotizadas.length ? precio(suma, moneda, textos.sinCosto) : textos.porCotizar,
    ahorro: ahorro > 0 ? precio(ahorro, moneda) : null,
    parcial,
  }
}

export const resumen = computed(() =>
  resumirPedido(lineas.value, estado.tienda?.moneda, textosModo(estado.tienda)),
)
