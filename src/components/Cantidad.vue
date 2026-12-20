<script setup>
import { computed } from 'vue'
import { cantidad, cambiar } from '../lib/carrito.js'
import { estado } from '../lib/tienda.js'
import { textosModo } from '../lib/modos.js'
defineProps({ id: { type: String, required: true }, grande: Boolean })
const textos = computed(() => textosModo(estado.tienda))
</script>

<template>
  <button v-if="!cantidad(id)" class="btn btn-agregar" :class="{ grande }" @click="cambiar(id, 1)">
    {{ textos.agregar }}
  </button>
  <button
    v-else-if="!textos.cantidades"
    class="btn btn-agregar elegido"
    :class="{ grande }"
    :aria-pressed="true"
    title="Quitar de la cita"
    @click="cambiar(id, -1)"
  >
    {{ textos.elegido }}
  </button>
  <div v-else class="cantidad" :class="{ grande }">
    <button :aria-label="'Quitar uno'" @click="cambiar(id, -1)">−</button>
    <span aria-live="polite">{{ cantidad(id) }}</span>
    <button :aria-label="'Agregar uno'" @click="cambiar(id, 1)">+</button>
  </div>
</template>
