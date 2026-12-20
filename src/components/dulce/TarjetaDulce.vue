<script setup>
import { computed } from 'vue'
import { estado, archivo, precio } from '../../lib/tienda.js'
import { textosModo } from '../../lib/modos.js'
import Cantidad from '../Cantidad.vue'

const props = defineProps({ producto: { type: Object, required: true }, tono: { type: Number, default: 0 } })
const textos = computed(() => textosModo(estado.tienda))
const etiquetas = computed(() => Object.values(props.producto.detalles || {}).slice(0, 3))
</script>

<template>
  <article
    class="d-tarjeta"
    :class="[`tono-${tono % 4}`, { destacado: producto.destacado, agotado: !producto.disponible }]"
  >
    <RouterLink :to="`/p/${producto.id}`" class="d-foto" :class="{ 'sin-fondo': estado.tienda.fotosSinFondo }">
      <img :src="archivo(producto.foto)" :alt="producto.nombre" loading="lazy" />
      <span v-if="producto.destacado && producto.disponible" class="d-cinta">El favorito</span>
      <span v-if="!producto.disponible" class="d-cinta gris">{{ textos.agotado }}</span>
    </RouterLink>

    <div class="d-info">
      <div class="d-linea-precio">
        <h3>{{ producto.nombre }}</h3>
        <span class="d-puntos" aria-hidden="true" />
        <span class="d-precio">
          <s v-if="producto.precioAntes">{{ precio(producto.precioAntes, estado.tienda.moneda) }}</s>
          {{ precio(producto.precio, estado.tienda.moneda, textos.sinCosto) }}
        </span>
      </div>
      <p v-if="producto.subtitulo" class="d-sub">{{ producto.subtitulo }}</p>
      <p v-if="producto.descripcion" class="d-desc">{{ producto.descripcion }}</p>
      <ul v-if="etiquetas.length" class="d-etiquetas">
        <li v-for="e in etiquetas" :key="e">{{ e }}</li>
      </ul>
      <div class="d-accion">
        <Cantidad v-if="producto.disponible" :id="producto.id" />
      </div>
    </div>
  </article>
</template>
