<script setup>
import { computed } from 'vue'
import { estado, precio } from '../lib/tienda.js'
import { textosModo } from '../lib/modos.js'
defineProps({ producto: { type: Object, required: true } })
const textos = computed(() => textosModo(estado.tienda))
</script>

<template>
  <span class="burbuja-precio">
    <template v-if="!producto.disponible"><strong class="chico">{{ textos.agotado }}</strong></template>
    <template v-else>
      <s v-if="producto.precioAntes">{{ precio(producto.precioAntes, estado.tienda.moneda) }}</s>
      <strong :class="{ chico: producto.precio == null || (producto.precio === 0 && textos.sinCosto) }">{{ precio(producto.precio, estado.tienda.moneda, textos.sinCosto) }}</strong>
      <small v-if="producto.nota">{{ producto.nota }}</small>
    </template>
  </span>
</template>
