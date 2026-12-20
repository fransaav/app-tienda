<script setup>
import { estado, ubicacion, archivo } from './lib/tienda.js'
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import BarraCarrito from './components/BarraCarrito.vue'
import PieTienda from './components/PieTienda.vue'
const ruta = useRoute()
const recargar = () => window.location.reload()

// Cabecera fija: en el catálogo la portada hace de "cabecera grande" y la barra
// compacta aparece al pasarla; en las demás páginas la cabecera se encoge al bajar.
const enInicio = computed(() => ruta.path === '/')
const encogida = ref(false)
function medir() {
  const y = window.scrollY
  if (enInicio.value) {
    const portada = document.querySelector('.portada, .d-portada')
    const umbral = portada ? portada.offsetTop + portada.offsetHeight - 80 : 200
    encogida.value = y > umbral
  } else {
    // Con margen (histéresis) y solo si la página da para bajar: al encogerse la
    // cabecera la página pierde altura y, si no, podría parpadear.
    const recorrido = document.documentElement.scrollHeight - window.innerHeight + (encogida.value ? 36 : 0)
    if (recorrido < 120) encogida.value = false
    else if (y > 40) encogida.value = true
    else if (y < 8) encogida.value = false
  }
}
onMounted(() => {
  window.addEventListener('scroll', medir, { passive: true })
  window.addEventListener('resize', medir)
  medir()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', medir)
  window.removeEventListener('resize', medir)
})
watch(() => [ruta.path, estado.cargando], () => nextTick(medir))
</script>

<template>
  <!-- Sin tienda: landing de tienda.saavedra.ia.bo -->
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
    <header
      class="cabecera"
      :class="{ 'cabecera-inicio': enInicio, encogida }"
      :aria-hidden="enInicio && !encogida ? 'true' : undefined"
      :inert="enInicio && !encogida ? true : undefined"
    >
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
