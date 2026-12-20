<script setup>
import { computed } from 'vue'
import { estado, archivo } from '../../lib/tienda.js'

const t = computed(() => estado.tienda)
const p = computed(() => t.value.portada || {})
const imagen = computed(() => p.value.imagen || t.value.logo)
</script>

<template>
  <section class="d-portada">
    <div class="d-portada-interior">
      <div class="d-portada-texto">
        <img v-if="t.logo && p.imagen" :src="archivo(t.logo)" alt="" class="d-logo" />
        <p v-if="p.etiqueta" class="d-guion">{{ p.etiqueta }}</p>
        <h1 class="d-titulo">{{ p.titulo || t.nombre }}</h1>
        <p v-if="t.descripcion" class="d-bajada">{{ t.descripcion }}</p>
        <ul v-if="p.datos?.length" class="d-datos">
          <li v-for="d in p.datos" :key="d">{{ d }}</li>
        </ul>
      </div>

      <div class="d-arco-envoltura">
        <div class="d-arco">
          <img v-if="imagen" :src="archivo(imagen)" alt="" />
        </div>
        <div v-if="p.insignia" class="d-sello">
          <span>{{ p.insignia.arriba }}</span>
          <strong>{{ p.insignia.grande }}</strong>
          <span>{{ p.insignia.abajo }}</span>
        </div>
      </div>
    </div>
    <div class="d-feston" aria-hidden="true" />
  </section>
</template>
