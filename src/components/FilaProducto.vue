<script setup>
import { computed } from 'vue'
import { textosModo } from '../lib/modos.js'
import { estado, archivo } from '../lib/tienda.js'
import Cantidad from './Cantidad.vue'
import BurbujaPrecio from './BurbujaPrecio.vue'

const props = defineProps({
  producto: { type: Object, required: true },
  invertida: Boolean,
})
const detalles = computed(() => Object.entries(props.producto.detalles || {}))
const sinFondo = computed(() => estado.tienda.fotosSinFondo)
</script>

<template>
  <article class="fila" :class="{ invertida, agotado: !producto.disponible }">
    <RouterLink :to="`/p/${producto.id}`" class="fila-media" :class="{ 'sin-fondo': sinFondo }">
      <span class="rayas" aria-hidden="true" />
      <span class="cuadro">
        <img :src="archivo(producto.foto)" :alt="producto.nombre" loading="lazy" />
      </span>
      <BurbujaPrecio :producto="producto" />
    </RouterLink>

    <div class="fila-texto">
      <p v-if="producto.categoria" class="marca">{{ producto.categoria }}</p>
      <p v-if="producto.subtitulo" class="subtitulo">{{ producto.subtitulo }}</p>
      <h2 class="nombre">{{ producto.nombre }}</h2>
      <p v-if="producto.descripcion" class="descripcion">{{ producto.descripcion }}</p>

      <span class="conector" aria-hidden="true" />

      <ul v-if="detalles.length" class="fichas">
        <li v-for="[etiqueta, valor] in detalles" :key="etiqueta">
          <b>{{ etiqueta }}</b><span>{{ valor }}</span>
        </li>
      </ul>

      <div class="fila-accion">
        <Cantidad v-if="producto.disponible" :id="producto.id" />
        <span v-else class="etiqueta-texto">{{ textosModo(estado.tienda).agotadoLargo }}</span>
      </div>
    </div>
  </article>
</template>
