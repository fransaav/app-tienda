<script setup>
// Íconos de línea simples (24×24, trazo actual). Sin dependencias.
defineProps({ nombre: { type: String, required: true } })
</script>

<template>
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="icono">
    <template v-if="nombre === 'whatsapp'">
      <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20z" />
      <path d="M9 9.5c.3 1.8 2.6 4.3 4.6 4.8l1.2-1.1 1.7.8c-.2 1-1 1.7-2 1.7-3 0-6.6-3.6-6.6-6.6 0-1 .7-1.8 1.7-2l.8 1.7L9 9.5z" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="nombre === 'instagram'">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="nombre === 'facebook'">
      <path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H9v3h2.5V21" />
    </template>
    <template v-else-if="nombre === 'tiktok'">
      <path d="M14 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8" />
      <path d="M14 3.5c.4 2.6 2.2 4.3 4.8 4.5" />
    </template>
    <template v-else-if="nombre === 'reloj'">
      <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
    </template>
    <template v-else-if="nombre === 'ubicacion'">
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" />
    </template>
    <template v-else-if="nombre === 'entrega'">
      <path d="M3 6.5h10.5v9H3zM13.5 9.5h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" />
    </template>
    <template v-else-if="nombre === 'compartir'">
      <circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" />
      <path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" />
    </template>
    <template v-else-if="nombre === 'qr'">
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" /><rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" /><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM18 14h2.5M14 18v2.5" />
    </template>
    <template v-else-if="nombre === 'check'">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </template>
    <template v-else-if="nombre === 'flecha'">
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </template>
    <template v-else-if="nombre === 'enlace'">
      <path d="M10 13.8a5 5 0 0 0 7.4.2l3-3a5 5 0 0 0-7.1-7l-1.6 1.6M14 10.2a5 5 0 0 0-7.4-.2l-3 3a5 5 0 0 0 7.1 7l1.6-1.6" />
    </template>
    <template v-else-if="nombre === 'porcentaje'">
      <circle cx="12" cy="12" r="9.5" />
      <path d="m8.5 15.5 7-7" /><circle cx="9" cy="9" r=".8" /><circle cx="15" cy="15" r=".8" />
    </template>
    <template v-else-if="nombre === 'celular'">
      <rect x="5.5" y="2" width="13" height="20" rx="3" />
      <path d="M10.5 18.5h3M10 5h4" />
    </template>
    <template v-else-if="nombre === 'menu'">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </template>
    <template v-else-if="nombre === 'cerrar'">
      <path d="m5 5 14 14M19 5 5 19" />
    </template>
  </svg>
</template>
