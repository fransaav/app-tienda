<script setup>
import { computed, ref } from 'vue'
import { estado, archivo, urlCatalogo } from '../lib/tienda.js'
import { enlaceWhatsApp } from '../lib/whatsapp.js'
import Icono from './Icono.vue'
import { textosModo } from '../lib/modos.js'

const t = computed(() => estado.tienda)
const anio = new Date().getFullYear()

const escribir = computed(() => enlaceWhatsApp(t.value.whatsapp, `Hola ${t.value.nombre} 👋, tengo una consulta.`))

// Si no hay "mapa", se arma una búsqueda de Google Maps con la dirección.
const mapa = computed(
  () =>
    t.value.mapa ||
    (t.value.direccion &&
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t.value.nombre}, ${t.value.direccion}`)}`),
)

// "redes": { "instagram": "usuario", "facebook": "pagina", "tiktok": "usuario" } (o URLs completas)
const BASES = {
  instagram: (u) => `https://instagram.com/${u}`,
  facebook: (u) => `https://facebook.com/${u}`,
  tiktok: (u) => `https://www.tiktok.com/@${u}`,
}
const redes = computed(() =>
  Object.entries(t.value.redes || {})
    .filter(([red, v]) => BASES[red] && v)
    .map(([red, v]) => ({
      red,
      url: /^https?:\/\//.test(v) ? v : BASES[red](String(v).replace(/^@/, '')),
      nombre: red[0].toUpperCase() + red.slice(1),
    })),
)

const copiado = ref(false)
async function compartir() {
  const url = urlCatalogo()
  if (navigator.share) {
    try {
      await navigator.share({ title: t.value.nombre, text: `Mira el catálogo de ${t.value.nombre}`, url })
    } catch {
      /* el usuario canceló */
    }
    return
  }
  try {
    await navigator.clipboard.writeText(url)
    copiado.value = true
    setTimeout(() => (copiado.value = false), 2200)
  } catch {
    window.prompt('Copia el enlace del catálogo:', url)
  }
}
</script>

<template>
  <footer class="pie">
    <div class="pie-interior">
      <section class="pie-marca">
        <div class="pie-identidad">
          <img v-if="t.logo" :src="archivo(t.logo)" alt="" class="pie-logo" />
          <strong>{{ t.nombre }}</strong>
        </div>
        <p v-if="t.descripcion" class="pie-texto">{{ t.descripcion }}</p>
        <a :href="escribir" target="_blank" rel="noopener" class="pie-whatsapp">
          <Icono nombre="whatsapp" /> Escríbenos por WhatsApp
        </a>
      </section>

      <section v-if="t.horario || t.direccion || t.entrega?.length" class="pie-col">
        <h4>Visítanos</h4>
        <ul class="pie-lista">
          <li v-if="t.horario"><Icono nombre="reloj" /> <span>{{ t.horario }}</span></li>
          <li v-if="t.direccion">
            <Icono nombre="ubicacion" />
            <a :href="mapa" target="_blank" rel="noopener">{{ t.direccion }}</a>
          </li>
          <li v-if="t.entrega?.length && textosModo(t).entregaEnPie"><Icono nombre="entrega" /> <span>{{ t.entrega.join(' · ') }}</span></li>
        </ul>
      </section>

      <section class="pie-col">
        <template v-if="redes.length">
          <h4>Síguenos</h4>
          <div class="pie-redes">
            <a v-for="r in redes" :key="r.red" :href="r.url" target="_blank" rel="noopener" :aria-label="r.nombre" :title="r.nombre">
              <Icono :nombre="r.red" />
            </a>
          </div>
        </template>
        <h4>Comparte el catálogo</h4>
        <div class="pie-acciones">
          <button type="button" class="pie-boton" @click="compartir">
            <Icono :nombre="copiado ? 'check' : 'compartir'" /> {{ copiado ? '¡Enlace copiado!' : 'Compartir' }}
          </button>
          <RouterLink to="/qr" class="pie-boton"><Icono nombre="qr" /> Código QR</RouterLink>
        </div>
      </section>
    </div>

    <div class="pie-base">
      <span>© {{ anio }} {{ t.nombre }}</span>
      <a href="https://tienda.saavedra.ia.bo" target="_blank" rel="noopener">Catálogo hecho con <b>tienda.saavedra.ia.bo</b></a>
    </div>
  </footer>
</template>
