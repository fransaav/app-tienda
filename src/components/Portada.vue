<script setup>
import { computed } from 'vue'
import { estado, archivo } from '../lib/tienda.js'

const t = computed(() => estado.tienda)
const p = computed(() => t.value.portada || {})
// Insignia del escudo: texto configurable o, si no hay, el logo.
const insignia = computed(() => p.value.insignia)
</script>

<template>
  <section class="portada">
    <span class="circulo c1" aria-hidden="true" />
    <span class="circulo c2" aria-hidden="true" />

    <div class="escudo">
      <template v-if="insignia">
        <span class="escudo-arriba">{{ insignia.arriba }}</span>
        <strong class="escudo-grande">{{ insignia.grande }}</strong>
        <span class="escudo-abajo">{{ insignia.abajo }}</span>
      </template>
      <img v-else-if="t.logo" :src="archivo(t.logo)" :alt="t.nombre" class="escudo-logo" />
    </div>

    <div class="portada-texto">
      <p v-if="p.etiqueta" class="portada-etiqueta">{{ p.etiqueta }}</p>
      <h1 class="portada-titulo">{{ p.titulo || t.nombre }}</h1>
      <p v-if="t.descripcion" class="portada-bajada">{{ t.descripcion }}</p>
    </div>
  </section>
</template>
