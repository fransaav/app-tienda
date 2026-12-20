<script setup>
import { estado, ubicacion, archivo } from './lib/tienda.js'
import { useRoute } from 'vue-router'
import BarraCarrito from './components/BarraCarrito.vue'
import PieTienda from './components/PieTienda.vue'
const ruta = useRoute()
const recargar = () => window.location.reload()
</script>

<template>
  <!-- Sin tienda: landing de tienda.ia.bo -->
  <RouterView v-if="!ubicacion.slug && !estado.error" />

  <div v-else-if="estado.cargando" class="centro"><div class="spinner" aria-label="Cargando" /></div>

  <div v-else-if="estado.error" class="centro aviso">
    <template v-if="estado.error === 'no-encontrada'">
      <h1>Catálogo no encontrado</h1>
      <p>Revisa que el enlace esté bien escrito.</p>
    </template>
    <template v-else>
      <h1>No pudimos cargar el catálogo</h1>
      <p>Revisa tu conexión e inténtalo de nuevo.</p>
      <button class="btn" @click="recargar">Reintentar</button>
    </template>
  </div>

  <template v-else>
    <header v-if="ruta.path !== '/'" class="cabecera">
      <RouterLink to="/" class="marca-tienda">
        <img v-if="estado.tienda.logo" :src="archivo(estado.tienda.logo)" alt="" class="logo" />
        <div>
          <strong>{{ estado.tienda.nombre }}</strong>
          <small v-if="estado.tienda.descripcion">{{ estado.tienda.descripcion }}</small>
        </div>
      </RouterLink>
    </header>
    <main class="contenido">
      <RouterView />
    </main>
    <PieTienda />
    <BarraCarrito />
  </template>
</template>
