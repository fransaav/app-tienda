<script setup>
import { estado, archivo } from '../lib/tienda.js'
import Cantidad from './Cantidad.vue'
import BurbujaPrecio from './BurbujaPrecio.vue'
defineProps({ producto: { type: Object, required: true } })
</script>

<template>
  <article class="tarjeta" :class="{ agotado: !producto.disponible }">
    <RouterLink :to="`/p/${producto.id}`" class="tarjeta-foto" :class="{ 'sin-fondo': estado.tienda.fotosSinFondo }">
      <img :src="archivo(producto.foto)" :alt="producto.nombre" loading="lazy" />
      <BurbujaPrecio :producto="producto" />
    </RouterLink>
    <div class="tarjeta-cuerpo">
      <p v-if="producto.categoria" class="marca">{{ producto.categoria }}</p>
      <h3>{{ producto.nombre }}</h3>
      <Cantidad v-if="producto.disponible" :id="producto.id" />
    </div>
  </article>
</template>
