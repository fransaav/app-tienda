<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { estado } from '../lib/tienda.js'
import Portada from '../components/Portada.vue'
import FilaProducto from '../components/FilaProducto.vue'
import ProductoCard from '../components/ProductoCard.vue'

const ruta = useRoute()
const router = useRouter()

// "vista": "filas" (por defecto, estilo afiche) o "grilla" (compacta, para catálogos grandes)
const grilla = computed(() => estado.tienda.vista === 'grilla')

const categorias = computed(() => [
  ...new Set(estado.tienda.productos.map((p) => p.categoria).filter(Boolean)),
])
const activa = computed(() => ruta.query.cat || '')
const elegir = (c) => router.replace({ query: c ? { cat: c } : {} })

// Disponibles primero; dentro de cada grupo se respeta el orden del JSON.
const visibles = computed(() =>
  estado.tienda.productos
    .filter((p) => !activa.value || p.categoria === activa.value)
    .sort((a, b) => Number(b.disponible) - Number(a.disponible)),
)
</script>

<template>
  <Portada />

  <nav v-if="categorias.length > 1" class="categorias" aria-label="Categorías">
    <button :class="{ activa: !activa }" @click="elegir('')">Todo</button>
    <button v-for="c in categorias" :key="c" :class="{ activa: activa === c }" @click="elegir(c)">
      {{ c }}
    </button>
  </nav>

  <section v-if="grilla" class="grilla">
    <ProductoCard v-for="p in visibles" :key="p.id" :producto="p" />
  </section>
  <section v-else class="filas">
    <FilaProducto v-for="(p, i) in visibles" :key="p.id" :producto="p" :invertida="i % 2 === 1" />
  </section>

  <p v-if="!visibles.length" class="vacio">No hay productos en esta categoría.</p>
</template>
