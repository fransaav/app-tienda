<script setup>
import { enlaceWhatsApp } from '../lib/whatsapp.js'
import Icono from '../components/Icono.vue'

// Tu número de contacto (formato internacional, solo dígitos). Configúralo en .env: VITE_CONTACTO=5917xxxxxxx
const contacto = import.meta.env.VITE_CONTACTO || ''
const enlace = contacto
  ? enlaceWhatsApp(contacto, 'Hola, quiero un catálogo con pedidos por WhatsApp para mi negocio.')
  : null
const anio = new Date().getFullYear()
</script>

<template>
  <div class="landing">
    <header class="landing-hero">
      <p class="sobretitulo">tienda.ia.bo</p>
      <h1>Tu catálogo en un enlace.<br />Tus pedidos, directo a WhatsApp.</h1>
      <p class="bajada">
        Tus clientes ven tus productos con foto y precio, arman su pedido y te lo envían por WhatsApp ya
        redactado. Sin comisiones ni apps que instalar.
      </p>
      <div class="acciones">
        <a href="/c/regalos-maria/" class="btn">Ejemplo: Regalos María</a>
        <a href="/c/reposteria/" class="btn">Ejemplo: Repostería</a>
        <a v-if="enlace" :href="enlace" target="_blank" rel="noopener" class="btn btn-whatsapp">Quiero el mío</a>
      </div>
    </header>

    <section class="pasos">
      <div>
        <span>1</span>
        <h3>Nos envías tus productos</h3>
        <p>Fotos, nombres y precios. Nosotros armamos tu catálogo.</p>
      </div>
      <div>
        <span>2</span>
        <h3>Recibes tu enlace y tu QR</h3>
        <p>tunegocio.tienda.ia.bo, listo para tu bio de Instagram, estados o mostrador.</p>
      </div>
      <div>
        <span>3</span>
        <h3>Te llegan los pedidos</h3>
        <p>Con productos, cantidades, total y datos de entrega, directo en tu WhatsApp.</p>
      </div>
    </section>
  </div>

  <footer class="pie">
    <div class="pie-interior">
      <section class="pie-marca">
        <div class="pie-identidad"><strong>tienda.ia.bo</strong></div>
        <p class="pie-texto">
          Catálogos digitales con pedido por WhatsApp para negocios de Bolivia. Sin comisiones, sin apps y listos en un día.
        </p>
        <a v-if="enlace" :href="enlace" target="_blank" rel="noopener" class="pie-whatsapp">
          <Icono nombre="whatsapp" /> Quiero mi catálogo
        </a>
      </section>

      <section class="pie-col">
        <h4>Ejemplos</h4>
        <ul class="pie-lista">
          <li><a href="/c/regalos-maria/">Regalos María · tema afiche</a></li>
          <li><a href="/c/reposteria/">Repostería · tema dulce</a></li>
        </ul>
      </section>

      <section class="pie-col">
        <h4>Incluye</h4>
        <ul class="pie-lista">
          <li><Icono nombre="check" /> <span>Tu subdominio propio</span></li>
          <li><Icono nombre="check" /> <span>Pedidos armados por WhatsApp</span></li>
          <li><Icono nombre="qr" /> <span>Código QR para imprimir</span></li>
        </ul>
      </section>
    </div>
    <div class="pie-base pie-base-landing">
      <span>© {{ anio }} tienda.ia.bo</span>
      <span>Hecho en Bolivia</span>
    </div>
  </footer>
</template>
