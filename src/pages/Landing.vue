<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import '@fontsource/poppins/latin-700.css'
import { enlaceWhatsApp } from '../lib/whatsapp.js'
import { contactoComercial } from '../lib/consultaComercial.js'
import Icono from '../components/Icono.vue'
import ConsultaComercial from '../components/ConsultaComercial.vue'

const contacto = contactoComercial(import.meta.env.VITE_CONTACTO)
// El enlace directo sirve para abrir en otra pestaña. El clic normal abre el formulario.
const enlace = contacto
  ? enlaceWhatsApp(contacto, '¡Hola! Quiero un catálogo para mi negocio. ¿Me cuentan cuánto cuesta y cómo empezar?')
  : null
const consulta = ref(null)
function abrirConsulta(evento) {
  if (!contacto || evento.ctrlKey || evento.metaKey || evento.shiftKey) return
  evento.preventDefault()
  menuAbierto.value = false
  consulta.value.abrir()
}
const menuAbierto = ref(false)
const botonMenu = ref(null)
const anio = new Date().getFullYear()
const navegacion = [
  { id: 'como-funciona', nombre: 'Cómo funciona' },
  { id: 'ejemplos', nombre: 'Ejemplos' },
  { id: 'preguntas', nombre: 'Preguntas frecuentes' },
]

function cerrarMenu() {
  menuAbierto.value = false
  botonMenu.value?.focus()
}

// Al bajar: la cabecera se compacta y, pasada la presentación, aparece el botón
// flotante de WhatsApp (se oculta al llegar al cierre, que ya tiene el suyo).
const compacta = ref(false)
const flotante = ref(false)
const presentacion = ref(null)
const pie = ref(null)
function medir() {
  const y = window.scrollY
  if (y > 40) compacta.value = true
  else if (y < 8) compacta.value = false
  const finPortada = presentacion.value?.getBoundingClientRect().bottom ?? 1
  const inicioPie = pie.value?.getBoundingClientRect().top ?? Infinity
  flotante.value = finPortada < 0 && inicioPie > window.innerHeight - 40
}
onMounted(() => {
  // El contenido de esta ruta se monta después de cargar el componente.
  document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  window.addEventListener('scroll', medir, { passive: true })
  window.addEventListener('resize', medir)
  medir()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', medir)
  window.removeEventListener('resize', medir)
})

const ejemplos = [
  { slug: 'reposteria', nombre: 'Repostería', imagen: 'reposteria', texto: 'Menú por categorías y pedidos con fecha de entrega.' },
  { slug: 'regalos-maria', nombre: 'Regalos María', imagen: 'regalos', texto: 'Regalos personalizados, ofertas y productos por cotizar.' },
  { slug: 'consultorio-dental', nombre: 'Consultorio dental', imagen: 'consultorio-dental', texto: 'Servicios con precio o por cotizar y solicitud de cita por WhatsApp.' },
]
const preguntas = [
  ['¿Qué necesito para empezar?', 'Envíanos el nombre de tu negocio, tu número de WhatsApp y las fotos, nombres y precios de tus productos. Si tienes logo y colores de marca, también podemos incorporarlos.'],
  ['¿Cuánto cuesta el catálogo?', 'Cuéntanos qué vendes y cuántos productos tienes para preparar una cotización. No cobramos comisiones por los pedidos que recibes.'],
  ['¿Mis clientes tienen que instalar una app?', 'El catálogo se abre en el navegador del celular o la computadora. Para enviar el pedido, tus clientes usan su WhatsApp habitual.'],
  ['¿Puedo ofrecer envíos y retiros?', 'Sí. Tú eliges las opciones de entrega. Para envíos, el catálogo pide la dirección o zona. Si vendes por encargo, también puedes pedir una fecha y definir los días de anticipación.'],
  ['¿Cómo se realiza el pago?', 'Recibes el pedido en tu WhatsApp y acuerdas el pago directamente con tu cliente. El catálogo no procesa pagos.'],
]

// Ejemplo local, independiente del carrito de las tiendas.
const unidades = ref(1)
const importe = computed(() => unidades.value * 180)
</script>

<template>
  <div id="inicio" class="landing">
    <header :class="{ compacta }" @keydown.esc="cerrarMenu" @focusout="!$event.currentTarget.contains($event.relatedTarget) && (menuAbierto = false)">
      <div class="ancho cabecera-venta">
        <a href="#inicio" class="marca" @click="menuAbierto = false">
          <img src="/portada/bolsa.svg" width="40" height="42" alt="" />
          <span>tienda<span>.saavedra.ia.bo</span></span>
        </a>
        <button ref="botonMenu" type="button" class="menu-movil" aria-controls="navegacion"
          :aria-expanded="menuAbierto" :aria-label="menuAbierto ? 'Cerrar menú' : 'Abrir menú'"
          @click="menuAbierto = !menuAbierto">
          <Icono :nombre="menuAbierto ? 'cerrar' : 'menu'" />
        </button>
        <nav id="navegacion" aria-label="Principal" :class="{ abierto: menuAbierto }">
          <a v-for="item in navegacion" :key="item.id" :href="'#' + item.id" @click="menuAbierto = false">
            {{ item.nombre }}
          </a>
        </nav>
        <a class="accion oscura" :href="enlace || '/c/reposteria/'" @click="abrirConsulta" :target="enlace ? '_blank' : null" rel="noopener">
          {{ enlace ? 'Hablemos' : 'Probar demo' }} <Icono nombre="flecha" class="diagonal" />
        </a>
      </div>
    </header>

    <main @click="menuAbierto = false">
      <section ref="presentacion" class="ancho presentacion" aria-labelledby="promesa">
        <div class="propuesta">
          <p class="origen"><span class="bandera" aria-hidden="true"></span> Para negocios en Bolivia</p>
          <h1 id="promesa">
            Tu catálogo digital.<br />Tus pedidos por<br />
            <span>WhatsApp.<svg viewBox="0 0 356 20" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 15Q142 -6 352 11C357 12 356 17 352 17Q166 7 6 20C0 21 -2 16 3 15Z" />
            </svg></span>
          </h1>
          <p class="descripcion-venta">
            Creamos tu catálogo con fotos y precios. Tus clientes eligen qué comprar y te envían el pedido completo por WhatsApp.
          </p>
          <div class="acciones">
            <a v-if="enlace" class="accion principal" :href="enlace" @click="abrirConsulta" target="_blank" rel="noopener">
              <Icono nombre="whatsapp" /> Quiero mi catálogo
            </a>
            <a class="accion" :class="enlace ? 'borde' : 'principal'" href="#ejemplos">
              Ver ejemplos <Icono nombre="flecha" />
            </a>
          </div>
        </div>

        <div class="escena">
          <img class="retrato" src="/portada/negocio.jpg" width="1200" height="1200" fetchpriority="high"
            alt="Repostera revisando un pedido en su celular" />
          <svg class="destello" aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="7">
            <path d="M9 36Q12 17 17 6M32 47Q48 29 61 20M47 69Q62 64 75 64" />
          </svg>
          <div class="aviso-pedido" aria-hidden="true">
            <div><span class="wa"><Icono nombre="whatsapp" /></span><b>Nuevo pedido</b><small>Ahora</small></div>
            <div>
              <img src="/portada/reposteria.jpg" width="50" height="50" alt="" />
              <p>1 × Torta de chocolate<strong>Bs 180</strong></p>
            </div>
          </div>
        </div>
      </section>

      <div class="beneficios">
        <ul class="ancho">
          <li><Icono nombre="porcentaje" /> Sin comisiones</li>
          <li><Icono nombre="enlace" /> Enlace propio</li>
          <li><Icono nombre="qr" /> Código QR incluido</li>
          <li><Icono nombre="celular" /> Sin instalar apps</li>
        </ul>
      </div>

      <section id="como-funciona" class="ancho bloque proceso" aria-labelledby="proceso-titulo">
        <div>
          <p class="rotulo">Cómo funciona</p>
          <h2 id="proceso-titulo">De tus productos al chat</h2>
          <ol>
            <li>
              <h3>Nos envías tus productos</h3>
              <p>Con tus fotos, precios y colores de marca, armamos un catálogo a tu medida.</p>
            </li>
            <li>
              <h3>Compartes tu enlace o tu QR</h3>
              <p>Pon el enlace en tus redes y el código QR en tu mostrador, menú o empaque.</p>
            </li>
            <li>
              <h3>Recibes el pedido en WhatsApp</h3>
              <p>El cliente elige los productos y te envía un mensaje con las cantidades, el total y los datos de entrega.</p>
            </li>
          </ol>
        </div>
        <div class="simulador">
          <h3>Prueba un pedido</h3>
          <p>Cambia la cantidad para ver cómo llega el mensaje.</p>
          <div class="producto">
            <img src="/portada/reposteria.jpg" width="64" height="64" alt="" />
            <div><b>Torta de chocolate</b><span>Bs 180 c/u</span></div>
            <div class="contador">
              <button type="button" aria-label="Quitar una torta" :disabled="unidades === 1" @click="unidades--">−</button>
              {{ unidades }}
              <button type="button" aria-label="Agregar una torta" :disabled="unidades === 99" @click="unidades++">+</button>
            </div>
          </div>
          <div class="mensaje" aria-live="polite" aria-atomic="true">
            <p>¡Hola! Quiero hacer este pedido 👋</p>
            <p>{{ unidades }} × Torta de chocolate</p>
            <strong>Total: Bs {{ importe }}</strong>
            <span>Retiro en el local</span>
          </div>
          <small>Simulación sin envío de mensajes</small>
        </div>
      </section>

      <section id="ejemplos" class="bloque ejemplos" aria-labelledby="ejemplos-titulo">
        <div class="ancho">
          <p class="rotulo">Ejemplos</p>
          <h2 id="ejemplos-titulo">Explora los catálogos</h2>
          <div class="muestras">
            <a v-for="ejemplo in ejemplos" :key="ejemplo.slug" :href="'/c/' + ejemplo.slug + '/'">
              <div class="foto"><img :src="'/portada/' + ejemplo.imagen + '.jpg'" width="1080" height="720" alt="" loading="lazy" /></div>
              <h3>{{ ejemplo.nombre }} <Icono nombre="flecha" class="diagonal" /></h3>
              <p>{{ ejemplo.texto }}</p>
            </a>
          </div>
        </div>
      </section>

      <section id="preguntas" class="ancho bloque preguntas" aria-labelledby="preguntas-titulo">
        <div>
          <h2 id="preguntas-titulo">Preguntas frecuentes</h2>
          <a v-if="enlace" class="consulta" :href="enlace" @click="abrirConsulta" target="_blank" rel="noopener">
            Consultar por WhatsApp <Icono nombre="flecha" class="diagonal" />
          </a>
        </div>
        <div>
          <details v-for="[pregunta, respuesta] in preguntas" :key="pregunta" name="faq">
            <summary>{{ pregunta }}</summary>
            <p>{{ respuesta }}</p>
          </details>
        </div>
      </section>
    </main>

    <footer ref="pie">
      <div class="ancho">
        <div class="cierre">
          <h2>{{ enlace ? '¿Armamos tu catálogo?' : 'Prueba un catálogo' }}</h2>
          <a v-if="enlace" :href="enlace" @click="abrirConsulta" class="accion clara" target="_blank" rel="noopener">
            <Icono nombre="whatsapp" /> Quiero mi catálogo
          </a>
          <a v-else class="accion clara" href="#ejemplos">Ver ejemplos <Icono nombre="flecha" /></a>
        </div>
        <div class="creditos">
          <span>© {{ anio }} tienda.saavedra.ia.bo</span>
          <a href="#inicio">Volver arriba <Icono nombre="flecha" /></a>
        </div>
      </div>
    </footer>

    <a v-if="enlace" class="flotante" :class="{ visible: flotante }" :href="enlace" @click="abrirConsulta"
      target="_blank" rel="noopener" :tabindex="flotante ? null : -1" :aria-hidden="flotante ? null : 'true'">
      <Icono nombre="whatsapp" /> Quiero mi catálogo
    </a>

    <ConsultaComercial v-if="contacto" ref="consulta" :contacto="contacto" />
  </div>
</template>

<style scoped src="./landing.css"></style>
