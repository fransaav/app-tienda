import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import { ubicacion, cargarTienda } from './lib/tienda.js'
import '@fontsource/oswald/latin-600.css'
import '@fontsource/oswald/latin-700.css'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/fraunces/latin-600.css'
import '@fontsource/fraunces/latin-700.css'
import '@fontsource/fraunces/latin-600-italic.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/nunito/latin-800.css'
import './estilos.css'
import './temas/dulce.css'

const routes = ubicacion.slug
  ? [
      { path: '/', component: () => import('./pages/Catalogo.vue') },
      { path: '/carrito', component: () => import('./pages/Carrito.vue') },
      { path: '/p/:id', component: () => import('./pages/Producto.vue'), props: true },
      { path: '/qr', component: () => import('./pages/Qr.vue') },
      { path: '/:pathMatch(.*)*', redirect: '/' },
    ]
  : [{ path: '/:pathMatch(.*)*', component: () => import('./pages/Landing.vue') }]

const router = createRouter({
  history: createWebHistory(ubicacion.base),
  routes,
  scrollBehavior: (to, from, guardada) => guardada || { top: 0 },
})

cargarTienda()
const app = createApp(App).use(router)
// Montar cuando la ruta inicial esté resuelta evita que la barra del carrito parpadee al cargar /carrito.
router.isReady().then(() => app.mount('#app'))
