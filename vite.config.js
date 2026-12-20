import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// En desarrollo imita al Worker: en http://regalos-maria.localhost:5173
// las rutas /data.json e /img/* se sirven desde public/tiendas/<slug>/.
function subdominiosDev() {
  return {
    name: 'subdominios-dev',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const host = (req.headers.host || '').split(':')[0]
        if (host.endsWith('.localhost')) {
          const slug = host.slice(0, -'.localhost'.length)
          if (req.url === '/data.json' || req.url.startsWith('/img/')) {
            req.url = `/tiendas/${slug}${req.url}`
          }
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), subdominiosDev()],
})
