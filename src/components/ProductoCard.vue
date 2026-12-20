<script setup>
import { estado, archivo, precio } from '../lib/tienda.js'
import Cantidad from './Cantidad.vue'
defineProps({ producto: { type: Object, required: true } })
</script>

<template>
  <article class="tarjeta" :class="{ agotado: !producto.disponible }">
    <RouterLink :to="`/p/${producto.id}`" class="tarjeta-foto">
      <img :src="archivo(producto.foto)" :alt="producto.nombre" loading="lazy" />
      <span v-if="!producto.disponible" class="etiqueta">Agotado</span>
    </RouterLink>
    <div class="tarjeta-cuerpo">
      <h3>{{ producto.nombre }}</h3>
      <p class="precio">{{ precio(producto.precio, estado.tienda.moneda) }}</p>
      <Cantidad v-if="producto.disponible" :id="producto.id" />
    </div>
  </article>
</template>
