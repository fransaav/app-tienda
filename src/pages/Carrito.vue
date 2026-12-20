<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { estado, archivo, precio } from '../lib/tienda.js'
import { carrito, lineas, resumen, vaciar } from '../lib/carrito.js'
import { prepararEntrega } from '../lib/entrega.js'
import { mensajePedido, enlaceWhatsApp } from '../lib/whatsapp.js'
import Cantidad from '../components/Cantidad.vue'

const t = computed(() => estado.tienda)
const hoy = ref(new Date())
const entrega = computed(() => prepararEntrega(t.value, carrito.cliente, hoy.value))
const pista = computed(() => carrito.cliente.nombre.trim() ? entrega.value.pista : 'Escribe tu nombre para continuar.')
const listo = computed(() => lineas.value.length > 0 && !pista.value)

// Una pestaña suspendida puede despertar después de la medianoche sin ejecutar el temporizador.
let temporizador
function actualizarDia() {
  clearTimeout(temporizador)
  hoy.value = new Date()
  const medianoche = new Date(hoy.value)
  medianoche.setHours(24, 0, 0, 0)
  temporizador = setTimeout(actualizarDia, medianoche - hoy.value)
}

if (t.value.pedirFecha) {
  onMounted(() => {
    actualizarDia()
    document.addEventListener('visibilitychange', actualizarDia)
    window.addEventListener('focus', actualizarDia)
  })
  onUnmounted(() => {
    clearTimeout(temporizador)
    document.removeEventListener('visibilitychange', actualizarDia)
    window.removeEventListener('focus', actualizarDia)
  })
}

function verificarPedido(evento) {
  if (t.value.pedirFecha) actualizarDia()
  if (!listo.value) evento.preventDefault()
}

const enlace = computed(() =>
  enlaceWhatsApp(
    t.value.whatsapp,
    mensajePedido({
      tienda: t.value,
      lineas: lineas.value,
      resumen: resumen.value,
      cliente: entrega.value.cliente,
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
            <small>{{ producto.precio == null ? 'Por cotizar' : precio(producto.precio, t.moneda) + ' c/u' }}</small>
          </div>
          <Cantidad :id="producto.id" />
          <span class="linea-sub">
            {{ producto.precio == null ? '—' : precio(producto.precio * cant, t.moneda) }}
          </span>
        </li>
      </ul>

      <p class="total">
        {{ resumen.etiqueta }} <strong>{{ resumen.importe }}</strong>
      </p>
      <p v-if="resumen.parcial" class="nota-chica">
        Falta sumar los productos por cotizar. El negocio te confirmará el total.
      </p>

      <form class="datos" @submit.prevent>
        <label>
          Tu nombre
          <input v-model="carrito.cliente.nombre" autocomplete="name" placeholder="Ej. Ana Pérez" required />
        </label>

        <fieldset v-if="entrega.opciones.length">
          <legend>Entrega</legend>
          <label v-for="op in entrega.opciones" :key="op" class="opcion">
            <input v-model="carrito.cliente.entrega" type="radio" name="entrega" :value="op" required />
            {{ op }}
          </label>
        </fieldset>

        <label v-if="entrega.pideDireccion">
          Dirección o zona
          <input v-model="carrito.cliente.direccion" autocomplete="street-address" placeholder="Ej. Calle 21 de Calacoto" required />
        </label>

        <label v-if="t.pedirFecha">
          Fecha de entrega
          <input v-model="carrito.cliente.fecha" type="date" :min="entrega.fechaMinima" required />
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
        @click="verificarPedido"
        @auxclick="verificarPedido"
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
