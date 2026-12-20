<script setup>
import { computed } from 'vue'
import { estado, archivo, precio } from '../lib/tienda.js'
import { carrito, lineas, total, hayPreciosAConsultar, vaciar } from '../lib/carrito.js'
import { mensajePedido, enlaceWhatsApp } from '../lib/whatsapp.js'
import Cantidad from '../components/Cantidad.vue'

const t = computed(() => estado.tienda)
const opcionesEntrega = computed(() => t.value.entrega || [])
const pideDireccion = computed(() => /env[ií]o|domicilio|delivery/i.test(carrito.cliente.entrega))

// Fecha de entrega (para pedidos por encargo): "pedirFecha": true, "anticipacionDias": 1
const pideFecha = computed(() => !!t.value.pedirFecha)
const fechaMinima = computed(() => {
  const d = new Date()
  d.setDate(d.getDate() + (Number(t.value.anticipacionDias) || 0))
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})
const faltaFecha = computed(
  () => pideFecha.value && (!carrito.cliente.fecha || carrito.cliente.fecha < fechaMinima.value),
)

const faltaEntrega = computed(() => opcionesEntrega.value.length > 0 && !carrito.cliente.entrega)
const listo = computed(
  () => lineas.value.length > 0 && carrito.cliente.nombre.trim() && !faltaEntrega.value && !faltaFecha.value,
)
const pista = computed(() => {
  if (!carrito.cliente.nombre.trim()) return 'Escribe tu nombre para continuar.'
  if (faltaEntrega.value) return 'Elige cómo quieres recibir tu pedido.'
  if (faltaFecha.value) return 'Elige la fecha de entrega.'
  return ''
})

const enlace = computed(() =>
  enlaceWhatsApp(
    t.value.whatsapp,
    mensajePedido({
      tienda: t.value,
      lineas: lineas.value,
      total: total.value,
      hayPreciosAConsultar: hayPreciosAConsultar.value,
      cliente: {
        ...carrito.cliente,
        direccion: pideDireccion.value ? carrito.cliente.direccion : '',
        fecha: pideFecha.value ? carrito.cliente.fecha : '',
      },
    }),
  ),
)
</script>

<template>
  <section class="carrito">
    <h1>Tu pedido</h1>

    <div v-if="!lineas.length" class="vacio">
      <p>Todavía no agregaste productos.</p>
      <RouterLink to="/" class="btn">Ver catálogo</RouterLink>
    </div>

    <template v-else>
      <ul class="lineas">
        <li v-for="{ producto, cant } in lineas" :key="producto.id">
          <img :src="archivo(producto.foto)" alt="" />
          <div class="linea-info">
            <strong>{{ producto.nombre }}</strong>
            <small>{{ precio(producto.precio, t.moneda) }} c/u</small>
          </div>
          <Cantidad :id="producto.id" />
          <span class="linea-sub">
            {{ producto.precio == null ? '—' : precio(producto.precio * cant, t.moneda) }}
          </span>
        </li>
      </ul>

      <p class="total">
        Total <strong>{{ precio(total, t.moneda) }}</strong>
      </p>
      <p v-if="hayPreciosAConsultar" class="nota-chica">
        Algunos productos tienen precio a consultar; el negocio te confirmará el total.
      </p>

      <form class="datos" @submit.prevent>
        <label>
          Tu nombre
          <input v-model="carrito.cliente.nombre" autocomplete="name" placeholder="Ej. Ana Pérez" required />
        </label>

        <fieldset v-if="opcionesEntrega.length">
          <legend>Entrega</legend>
          <label v-for="op in opcionesEntrega" :key="op" class="opcion">
            <input v-model="carrito.cliente.entrega" type="radio" name="entrega" :value="op" />
            {{ op }}
          </label>
        </fieldset>

        <label v-if="pideDireccion">
          Dirección o zona
          <input v-model="carrito.cliente.direccion" autocomplete="street-address" placeholder="Ej. Calle 21 de Calacoto" />
        </label>

        <label v-if="pideFecha">
          Fecha de entrega
          <input v-model="carrito.cliente.fecha" type="date" :min="fechaMinima" required />
          <small v-if="t.anticipacionDias" class="nota-chica">
            Pedidos con al menos {{ t.anticipacionDias }} día{{ t.anticipacionDias > 1 ? 's' : '' }} de anticipación.
          </small>
        </label>

        <label>
          Nota (opcional)
          <textarea v-model="carrito.cliente.nota" rows="2" :placeholder="t.notaEjemplo || 'Ej. envolver para regalo'" />
        </label>
      </form>

      <a
        :href="listo ? enlace : undefined"
        target="_blank"
        rel="noopener"
        class="btn btn-whatsapp"
        :class="{ deshabilitado: !listo }"
        :aria-disabled="!listo"
      >
        Pedir por WhatsApp
      </a>
      <p v-if="!listo" class="nota-chica centrado">
        {{ pista }}
      </p>

      <button class="vaciar" @click="vaciar">Vaciar pedido</button>
    </template>
  </section>
</template>
