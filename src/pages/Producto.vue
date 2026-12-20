<script setup>
import { computed } from 'vue'
import { estado, archivo, precio } from '../lib/tienda.js'
import { mensajeConsulta, enlaceWhatsApp } from '../lib/whatsapp.js'
import Cantidad from '../components/Cantidad.vue'

const props = defineProps({ id: String })
const producto = computed(() => estado.tienda.productos.find((p) => p.id === props.id))
const consulta = computed(() =>
  enlaceWhatsApp(estado.tienda.whatsapp, mensajeConsulta(estado.tienda, producto.value)),
)
</script>

<template>
  <div v-if="!producto" class="vacio">
    <p>Este producto ya no está disponible.</p>
    <RouterLink to="/" class="btn">Ver catálogo</RouterLink>
  </div>
  <article v-else class="detalle">
    <img :src="archivo(producto.foto)" :alt="producto.nombre" class="detalle-foto" />
    <div class="detalle-info">
      <p v-if="producto.categoria" class="miga">{{ producto.categoria }}</p>
      <h1>{{ producto.nombre }}</h1>
      <p class="precio grande">{{ precio(producto.precio, estado.tienda.moneda) }}</p>
      <p v-if="producto.descripcion" class="descripcion">{{ producto.descripcion }}</p>
      <Cantidad v-if="producto.disponible" :id="producto.id" grande />
      <p v-else class="etiqueta-texto">Agotado por ahora</p>
      <a :href="consulta" target="_blank" rel="noopener" class="enlace-consulta">Consultar por WhatsApp</a>
      <RouterLink to="/" class="volver">← Seguir viendo</RouterLink>
    </div>
  </article>
</template>
