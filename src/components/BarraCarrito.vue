<script setup>
import { useRoute } from 'vue-router'
import { totalUnidades, resumen } from '../lib/carrito.js'
import { estado } from '../lib/tienda.js'
import { textosModo } from '../lib/modos.js'
const ruta = useRoute()
</script>

<template>
  <Transition name="sube">
    <RouterLink v-if="totalUnidades && ruta.path !== '/carrito'" to="/carrito" class="barra-carrito">
      <span class="burbuja">{{ totalUnidades }}</span>
      <span>{{ textosModo(estado.tienda).verPedido }}</span>
      <strong>
        <small v-if="resumen.parcial">{{ resumen.etiqueta }}</small>
        {{ resumen.importe }}
      </strong>
    </RouterLink>
  </Transition>
</template>
