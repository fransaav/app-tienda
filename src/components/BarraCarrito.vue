<script setup>
import { useRoute } from 'vue-router'
import { estado, precio } from '../lib/tienda.js'
import { totalUnidades, total } from '../lib/carrito.js'
const ruta = useRoute()
</script>

<template>
  <Transition name="sube">
    <RouterLink v-if="totalUnidades && ruta.path !== '/carrito'" to="/carrito" class="barra-carrito">
      <span class="burbuja">{{ totalUnidades }}</span>
      <span>Ver pedido</span>
      <strong>{{ precio(total, estado.tienda.moneda) }}</strong>
    </RouterLink>
  </Transition>
</template>
