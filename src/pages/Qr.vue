<script setup>
import { ref, onMounted } from 'vue'
import QRCode from 'qrcode'
import { estado, ubicacion, urlCatalogo } from '../lib/tienda.js'

const url = urlCatalogo()
const imagen = ref('')

onMounted(async () => {
  imagen.value = await QRCode.toDataURL(url, {
    width: 1024,
    margin: 2,
    color: { dark: '#111111', light: '#ffffff' },
  })
})
</script>

<template>
  <section class="qr">
    <h1>Código QR del catálogo</h1>
    <p>Imprímelo o compártelo en redes. Lleva a:</p>
    <code>{{ url }}</code>
    <img v-if="imagen" :src="imagen" :alt="`QR de ${estado.tienda.nombre}`" />
    <a v-if="imagen" :href="imagen" :download="`qr-${ubicacion.slug}.png`" class="btn">
      Descargar PNG
    </a>
  </section>
</template>
