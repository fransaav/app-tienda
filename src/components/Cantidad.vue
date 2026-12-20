<script setup>
import { cantidad, cambiar } from '../lib/carrito.js'
defineProps({ id: { type: String, required: true }, grande: Boolean })
</script>

<template>
  <button v-if="!cantidad(id)" class="btn btn-agregar" :class="{ grande }" @click="cambiar(id, 1)">
    Agregar
  </button>
  <div v-else class="cantidad" :class="{ grande }">
    <button :aria-label="'Quitar uno'" @click="cambiar(id, -1)">−</button>
    <span aria-live="polite">{{ cantidad(id) }}</span>
    <button :aria-label="'Agregar uno'" @click="cambiar(id, 1)">+</button>
  </div>
</template>
