<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import { prepararConsulta } from '../lib/consultaComercial.js'
import { enlaceWhatsApp } from '../lib/whatsapp.js'
import Icono from './Icono.vue'
import VistaMensaje from './VistaMensaje.vue'

defineProps({ contacto: { type: String, required: true } })

const dialogo = ref(null)
const titulo = ref(null)
const datos = reactive({ negocio: '', cantidad: '', ciudad: '' })
const consulta = computed(() => prepararConsulta(datos))
const validando = ref(false)
const errores = computed(() => validando.value ? consulta.value.errores : {})
const enRevision = ref(false)

function abrir() {
  enRevision.value = false
  validando.value = false
  nextTick(() => dialogo.value.showModal())
}
defineExpose({ abrir })

async function revisar() {
  validando.value = true
  enRevision.value = Boolean(consulta.value.texto)
  await nextTick()
  if (enRevision.value) titulo.value.focus()
  else dialogo.value.querySelector('[aria-invalid="true"]')?.focus()
}

function editar() {
  enRevision.value = false
  nextTick(() => dialogo.value.querySelector('input')?.focus())
}
</script>

<template>
  <dialog ref="dialogo" class="consulta-comercial" aria-labelledby="titulo-consulta"
    aria-describedby="detalle-consulta" @click.self="dialogo.close()">
    <div class="interior">
      <div class="franja">
        <span><img src="/portada/bolsa.svg" width="26" height="28" alt="" /> tienda.saavedra.ia.bo</span>
        <button class="cerrar" type="button" aria-label="Cerrar consulta" @click="dialogo.close()">
          <Icono nombre="cerrar" />
        </button>
      </div>
      <h2 id="titulo-consulta" ref="titulo" tabindex="-1">{{ enRevision ? 'Revisa tu consulta' : 'Cotiza tu catálogo' }}</h2>
      <template v-if="enRevision">
        <p id="detalle-consulta">Abriremos WhatsApp con este mensaje. Tú decides cuándo enviarlo.</p>
        <div class="borrador"><VistaMensaje :texto="consulta.texto" /></div>
        <a class="continuar" :href="enlaceWhatsApp(contacto, consulta.texto)" target="_blank" rel="noopener noreferrer">
          <Icono nombre="whatsapp" /> Abrir WhatsApp
        </a>
        <button type="button" class="editar" @click="editar">Editar datos</button>
      </template>
      <template v-else>
        <p id="detalle-consulta">Cuéntanos sobre tu negocio para que podamos cotizar tu catálogo por WhatsApp.</p>
        <form novalidate @submit.prevent="revisar">
          <div>
            <label for="negocio">Nombre de tu negocio</label>
            <input id="negocio" v-model="datos.negocio" name="negocio" autocomplete="organization"
              placeholder="Ej. Panadería Luz" autofocus required :aria-invalid="!!errores.negocio"
              :aria-describedby="errores.negocio ? 'error-negocio' : null" />
            <small v-if="errores.negocio" id="error-negocio">{{ errores.negocio }}</small>
          </div>
          <div>
            <label for="cantidad">Cantidad de productos</label>
            <input id="cantidad" v-model="datos.cantidad" name="cantidad" inputmode="numeric" autocomplete="off"
              placeholder="Ej. 25" required :aria-invalid="!!errores.cantidad"
              :aria-describedby="errores.cantidad ? 'error-cantidad' : null" />
            <small v-if="errores.cantidad" id="error-cantidad">{{ errores.cantidad }}</small>
          </div>
          <div>
            <label for="ciudad">Ciudad</label>
            <input id="ciudad" v-model="datos.ciudad" name="ciudad" autocomplete="address-level2"
              placeholder="Ej. Cochabamba" required :aria-invalid="!!errores.ciudad"
              :aria-describedby="errores.ciudad ? 'error-ciudad' : null" />
            <small v-if="errores.ciudad" id="error-ciudad">{{ errores.ciudad }}</small>
          </div>
          <button type="submit" class="continuar">Revisar mensaje <Icono nombre="flecha" /></button>
        </form>
      </template>
    </div>
  </dialog>
</template>

<style scoped>
:global(body:has(.consulta-comercial[open])) { overflow: hidden; }
dialog {
  width: min(470px, 94%); max-height: 94dvh; padding: 0; border: 0; border-radius: 26px;
  background: var(--papel); color: var(--oscuro); overscroll-behavior: contain;
  box-shadow: 0 24px 90px #092b2340;
}
dialog::backdrop { background: #09251fc2; }
.interior { padding: clamp(20px, 5vw, 34px); }
button { cursor: pointer; border: 0; padding: 0; background: none; }
.franja, .franja span, .cerrar, .continuar { display: flex; align-items: center; }
.franja { justify-content: space-between; margin-bottom: 18px; }
.franja span { gap: 7px; font-weight: 700; letter-spacing: -.055em; }
.cerrar { justify-content: center; width: 40px; height: 40px; border-radius: 50%; background: var(--menta); }
h2 { font-size: clamp(1.55rem, 5vw, 1.95rem); letter-spacing: -.05em; line-height: 1.2; outline: none; }
p { margin-top: 9px; color: var(--gris); font-size: .94rem; line-height: 1.6; }
form { display: grid; gap: 16px; margin-top: 22px; }
label { display: block; font-weight: 600; font-size: .9rem; margin-bottom: 5px; }
input { width: 100%; padding: 11px 14px; border-radius: 12px; border: 1px solid #99afa3; background: white; }
input[aria-invalid="true"] { border-color: #ac3730; }
small { display: block; margin-top: 5px; color: #9a2c24; }
:is(input, button, a):focus-visible { outline: 3px solid var(--verde); outline-offset: 2px; }
.continuar {
  justify-content: center; min-height: 52px; margin-top: 6px; gap: 9px;
  background: var(--verde); color: white; font-weight: 600; text-decoration: none; border-radius: 40px;
}
.continuar:hover { background: #05653c; }
.borrador { margin: 22px 0; padding: 18px; border-radius: 16px; background: var(--menta); font-size: .91rem; line-height: 1.55; }
.editar { display: block; margin: 10px auto 0; padding: 9px; color: var(--verde); font-size: .93rem; font-weight: 600; }
.editar:hover { text-decoration: underline; }
</style>
