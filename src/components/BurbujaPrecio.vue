<script setup>
import { estado, precio } from '../lib/tienda.js'
defineProps({ producto: { type: Object, required: true } })
</script>

<template>
  <span class="burbuja-precio">
    <template v-if="!producto.disponible"><strong class="chico">Agotado</strong></template>
    <template v-else>
      <s v-if="producto.precioAntes">{{ precio(producto.precioAntes, estado.tienda.moneda) }}</s>
      <strong :class="{ chico: producto.precio == null }">{{ precio(producto.precio, estado.tienda.moneda) }}</strong>
      <small v-if="producto.nota">{{ producto.nota }}</small>
    </template>
  </span>
</template>
