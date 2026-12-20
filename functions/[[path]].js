// Cloudflare Pages: todas las rutas pasan por el mismo código del Worker
// (subdominios, /c/<slug>, meta tags por tienda). Los archivos estáticos
// salen de dist/ mediante env.ASSETS, igual que en `wrangler deploy`.
import worker from '../worker/index.js'

export const onRequest = (context) => worker.fetch(context.request, context.env)
