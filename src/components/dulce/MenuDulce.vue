<script setup>
import { computed } from 'vue'
import TarjetaDulce from './TarjetaDulce.vue'

// Agrupa los productos por categoría, en el orden en que aparecen en el JSON.
const props = defineProps({ productos: { type: Array, required: true } })

const secciones = computed(() => {
  const mapa = new Map()
  for (const p of props.productos) {
    const c = p.categoria || 'Nuestros productos'
    if (!mapa.has(c)) mapa.set(c, [])
    mapa.get(c).push(p)
  }
  return [...mapa.entries()]
})
</script>

<template>
  <div class="d-menu">
    <section v-for="([nombre, lista], s) in secciones" :key="nombre" class="d-seccion">
      <h2 class="d-seccion-titulo"><span>{{ nombre }}</span></h2>
      <div class="d-grilla">
        <TarjetaDulce v-for="(p, i) in lista" :key="p.id" :producto="p" :tono="i + s" />
      </div>
    </section>
  </div>
</template>
