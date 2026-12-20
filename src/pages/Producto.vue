<script setup>
import { computed } from 'vue'
import { textosModo } from '../lib/modos.js'
import { estado, archivo } from '../lib/tienda.js'
import { mensajeConsulta, enlaceWhatsApp } from '../lib/whatsapp.js'
import Cantidad from '../components/Cantidad.vue'
import BurbujaPrecio from '../components/BurbujaPrecio.vue'

const props = defineProps({ id: String })
const producto = computed(() => estado.tienda.productos.find((p) => p.id === props.id))
const detalles = computed(() => Object.entries(producto.value?.detalles || {}))
const consulta = computed(() =>
  enlaceWhatsApp(estado.tienda.whatsapp, mensajeConsulta(estado.tienda, producto.value)),
)
</script>

<template>
  <div v-if="!producto" class="vacio">
    <p>Este producto ya no está disponible.</p>
    <RouterLink to="/" class="btn">Ver catálogo</RouterLink>
  </div>
  <article v-else class="fila detalle" :class="{ agotado: !producto.disponible }">
    <div class="fila-media" :class="{ 'sin-fondo': estado.tienda.fotosSinFondo }">
      <span class="rayas" aria-hidden="true" />
      <span class="cuadro"><img :src="archivo(producto.foto)" :alt="producto.nombre" /></span>
      <BurbujaPrecio :producto="producto" />
    </div>
    <div class="fila-texto">
      <p v-if="producto.categoria" class="marca">{{ producto.categoria }}</p>
      <p v-if="producto.subtitulo" class="subtitulo">{{ producto.subtitulo }}</p>
      <h1 class="nombre">{{ producto.nombre }}</h1>
      <p v-if="producto.descripcion" class="descripcion">{{ producto.descripcion }}</p>
      <ul v-if="detalles.length" class="fichas">
        <li v-for="[etiqueta, valor] in detalles" :key="etiqueta">
          <b>{{ etiqueta }}</b><span>{{ valor }}</span>
        </li>
      </ul>
      <div class="fila-accion">
        <Cantidad v-if="producto.disponible" :id="producto.id" grande />
        <span v-else class="etiqueta-texto">{{ textosModo(estado.tienda).agotadoLargo }}</span>
      </div>
      <a :href="consulta" target="_blank" rel="noopener" class="enlace-consulta">Consultar por WhatsApp</a>
      <RouterLink to="/" class="volver">← Seguir viendo</RouterLink>
    </div>
  </article>
</template>
