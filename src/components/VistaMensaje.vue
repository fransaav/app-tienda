<script setup>
import { computed } from 'vue'
import { formatoWhatsApp } from '../lib/formatoWhatsApp.js'

const props = defineProps({ texto: { type: String, required: true } })
const lineas = computed(() => formatoWhatsApp(props.texto))
const etiquetas = { negrita: 'strong', cursiva: 'em', tachado: 's', enlace: 'span' }
</script>

<template>
  <div class="vista-mensaje">
    <p v-for="(partes, i) in lineas" :key="i">
      <template v-for="(parte, j) in partes" :key="j">
        <component :is="etiquetas[parte.estilo]" v-if="parte.estilo" :class="parte.estilo">{{ parte.texto }}</component>
        <template v-else>{{ parte.texto }}</template>
      </template>
      <br v-if="!partes.length" />
    </p>
  </div>
</template>

<style scoped>
.vista-mensaje { overflow-wrap: anywhere; }
p { margin: 0; min-height: 1.2em; }
strong { font-weight: 700; }
.enlace { color: #0b6bcb; text-decoration: underline; }
</style>
