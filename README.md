# tienda.ia.bo: catálogos con pedido por WhatsApp

Plantilla para publicar catálogos de negocios. Cada negocio tiene su subdominio
(`regalos-maria.tienda.ia.bo`); el cliente arma su pedido y lo envía por WhatsApp
con un mensaje ya redactado. No hay pagos, base de datos ni API de WhatsApp.

- **App:** Vue 3 + Vite + Vue Router (CSS propio, sin librería de componentes).
- **Datos:** un `data.json` por negocio en `public/tiendas/<slug>/`.
- **Hosting:** un solo Worker de Cloudflare con archivos estáticos para todos los negocios.

## Comandos

```bash
npm install
npm run dev        # Vite en http://localhost:5173
npm run validar    # revisa todos los data.json e imágenes
npm run preview    # build + Worker real en http://localhost:8787
npm run deploy     # build + publicar en Cloudflare
```

## Rutas

| URL | Qué muestra |
|---|---|
| `tienda.ia.bo` | Landing de ventas |
| `www.tienda.ia.bo` | Redirige a `tienda.ia.bo` |
| `<slug>.tienda.ia.bo/` | Catálogo (filtro: `?cat=Tazas`) |
| `<slug>.tienda.ia.bo/carrito` | Pedido y botón "Pedir por WhatsApp" |
| `<slug>.tienda.ia.bo/p/<id>` | Detalle de un producto |
| `<slug>.tienda.ia.bo/qr` | QR del catálogo para descargar (no está enlazado en la tienda) |
| `tienda.ia.bo/c/<slug>/...` | La misma tienda por ruta (para pruebas o sin subdominio) |

En local:

- Con Vite: `http://regalos-maria.localhost:5173` o `http://localhost:5173/c/regalos-maria/`
- Con el Worker: `http://regalos-maria.localhost:8787`

El Worker (`worker/index.js`) lee el subdominio y hace lo siguiente:
- `/data.json` e `/img/*` → los sirve desde `public/tiendas/<slug>/`.
- Cualquier página → `index.html` con título, descripción e imagen del negocio (vista previa en WhatsApp).
- Slug inexistente o reservado → 404 "Catálogo no encontrado".

## Agregar un negocio

1. Crea `public/tiendas/<slug>/` (minúsculas, números y guiones).
2. Copia `data.json` de `regalos-maria` y edítalo.
3. Pon las fotos en `img/`: WebP o JPG cuadrados de unos 800 px y menos de 400 KB.
4. `npm run validar` y luego `npm run deploy`.

No hace falta tocar DNS ni Cloudflare: el subdominio funciona en cuanto se publica.

### `data.json`

```jsonc
{
  "nombre": "Regalos María",              // obligatorio
  "descripcion": "Regalos navideños…",     // subtítulo y vista previa
  "whatsapp": "59170000000",              // obligatorio: internacional, solo dígitos
  "moneda": "Bs",
  "logo": "img/logo.webp",
  "imagenCompartir": "img/portada.jpg",   // vista previa en WhatsApp (JPG/PNG/WebP, ~1200×630)
  "colores": {                            // degradado (primario → secundario) y acento lima
    "primario": "#14c47a", "secundario": "#0b8db3", "acento": "#b8f53c"
  },
  "portada": {                            // opcional
    "etiqueta": "Temporada navideña",     // texto pequeño sobre el título
    "titulo": "Regalos María",            // por defecto, "nombre"
    "insignia": { "arriba": "Envío en", "grande": "24h", "abajo": "La Paz" } // sin insignia, el escudo muestra el logo
  },
  "vista": "filas",                       // "filas" (afiche, por defecto) o "grilla" (compacta)
  "fotosSinFondo": true,                  // fotos PNG/WebP recortadas: el producto sobresale del cuadro
  "horario": "Lun a Sáb, 9:00 – 20:00",
  "direccion": "Sopocachi, La Paz",
  "entrega": ["Retiro en tienda", "Envío a domicilio"], // si una opción dice envío/domicilio/delivery, se pide la dirección
  "productos": [
    {
      "id": "taza-navidena",               // único, minúsculas y guiones
      "nombre": "Taza navideña",
      "subtitulo": "Con el nombre que elijas", // opcional, línea sobre el nombre
      "precio": 45,                        // null = "Consultar"
      "precioAntes": 55,                   // opcional, aparece tachado en la burbuja
      "nota": "Precio de temporada",       // opcional, texto chico en la burbuja
      "foto": "img/taza.webp",
      "categoria": "Tazas",                // opcional, genera los filtros
      "descripcion": "…",                  // opcional
      "detalles": { "Material": "Cerámica", "Capacidad": "350 ml" }, // opcional, fichas con etiqueta lima
      "disponible": false                  // opcional, muestra "Agotado"
    }
  ]
}
```

`colorPrimario` (formato anterior) se sigue aceptando como color primario.

**Fotos:** para el efecto de afiche usa fotos del producto con el fondo quitado
(PNG o WebP transparente) y `"fotosSinFondo": true`. Si las fotos tienen fondo,
deja `fotosSinFondo` en `false`: la foto llena el cuadro redondeado.

## Publicar en Cloudflare (una sola vez)

1. Agrega `tienda.ia.bo` como zona en Cloudflare y cambia los nameservers en NIC.bo.
2. En DNS crea un registro `AAAA` con nombre `*`, valor `100::` y proxy activado (nube naranja).
3. En `wrangler.toml` descomenta el bloque `routes`.
4. `npx wrangler login` y luego `npm run deploy`.

El certificado SSL gratuito de Cloudflare cubre `tienda.ia.bo` y `*.tienda.ia.bo`.

## Configuración opcional

`.env` en la raíz:

```
VITE_CONTACTO=5917xxxxxxx   # tu WhatsApp para el botón "Quiero el mío" de la landing
```

## Pendientes conocidos

- La demo usa imágenes SVG con emoji. WhatsApp no muestra SVG en la vista previa,
  así que para clientes reales usa WebP/JPG y define `imagenCompartir`.
- La landing no tiene imagen de vista previa propia (`og:image` vacío en `index.html`).
- Para que cada negocio edite sus productos sin ti, el siguiente paso es leer los datos
  desde una Google Sheet publicada (v2).
