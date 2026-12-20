import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import { ubicacion, cargarTienda } from './lib/tienda.js'
import './estilos.css'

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
createApp(App).use(router).mount('#app')
