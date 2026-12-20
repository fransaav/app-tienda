# tienda.saavedra.ia.bo: catálogos con pedido por WhatsApp

Plantilla para publicar catálogos de negocios. Cada negocio tiene su subdominio
(`regalos-maria.tienda.saavedra.ia.bo`); el cliente arma su pedido y lo envía por WhatsApp
con un mensaje ya redactado. No hay pagos, base de datos ni API de WhatsApp.

- **App:** Vue 3 + Vite + Vue Router (CSS propio, sin librería de componentes).
- **Datos:** un `data.json` por negocio en `public/tiendas/<slug>/`.
- **Hosting:** un solo Worker de Cloudflare con archivos estáticos para todos los negocios.

## Comandos

```bash
npm install
npm run dev        # Vite en http://localhost:5173
npm run validar    # revisa todos los data.json e imágenes
npm test           # pruebas de carrito, WhatsApp, entrega, rutas y validación
npm run preview    # build + Worker real en http://localhost:8787
npm run deploy     # build + publicar en Cloudflare
```

## Rutas

| URL | Qué muestra |
|---|---|
| `tienda.saavedra.ia.bo` | Landing de ventas |
| `www.tienda.saavedra.ia.bo` | Redirige a `tienda.saavedra.ia.bo` |
| `<slug>.tienda.saavedra.ia.bo/` | Catálogo (filtro: `?cat=Tazas`) |
| `<slug>.tienda.saavedra.ia.bo/carrito` | Pedido y botón "Pedir por WhatsApp" |
| `<slug>.tienda.saavedra.ia.bo/p/<id>` | Detalle de un producto |
| `<slug>.tienda.saavedra.ia.bo/qr` | QR del catálogo para descargar desde el pie de la tienda |
| `tienda.saavedra.ia.bo/c/<slug>/...` | La misma tienda por ruta (para pruebas o sin subdominio) |

En local:

- Con Vite: `http://regalos-maria.localhost:5173` o `http://localhost:5173/c/regalos-maria/`
- Con el Worker: `http://regalos-maria.localhost:8787`

El Worker (`worker/index.js`) lee el subdominio y hace lo siguiente:
- `/data.json` e `/img/*` → los sirve desde `public/tiendas/<slug>/`.
- Cualquier página → `index.html` con título, descripción e imagen del negocio (vista previa en WhatsApp).
- Slug inexistente o reservado → 404 "Catálogo no encontrado".

## Modo citas

Con `"modo": "citas"` el catálogo sirve para agendar servicios (consultorio, peluquería…).
Ejemplo completo: `public/tiendas/consultorio-dental/`.

- Cada servicio se elige o se quita con un botón, sin cantidades.
- Los textos cambian: "Tu cita", "Tipo de consulta" (las opciones de `entrega`), "Fecha preferida"
  y "Solicitar cita por WhatsApp".
- El precio `0` se muestra como "Sin costo" y `null` como "Se cotiza en la consulta".
- El mensaje es una "Solicitud de cita" con los datos del paciente. `mensajePedido` puede cambiar
  saludo, cierre, firma y emoji igual que en una tienda.
- No hay agenda: el paciente propone una fecha y el negocio confirma el horario por WhatsApp.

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
  "modo": "tienda",                       // "tienda" (pedidos) o "citas" (ver Modo citas)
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
  "tema": "afiche",                       // "afiche" o "dulce" (ver Temas)
  "vista": "filas",                       // "filas", "grilla" (compacta) o "menu" (por categorías)
  "fotosSinFondo": true,                  // fotos PNG/WebP recortadas: el producto sobresale del cuadro
  "horario": "Lun a Sáb, 9:00 – 20:00",
  "direccion": "Sopocachi, La Paz",
  "mapa": "https://maps.app.goo.gl/…",    // opcional; sin esto, el pie busca la dirección en Google Maps
  "redes": { "instagram": "usuario", "facebook": "pagina", "tiktok": "usuario" }, // opcional, en el pie de página
  "entrega": ["Retiro en tienda", "Envío a domicilio"], // envío, domicilio o delivery requieren dirección o zona
  "productos": [
    {
      "id": "taza-navidena",               // texto único, minúsculas, números y guiones. Usa "123" en vez de 123
      "nombre": "Taza navideña",
      "subtitulo": "Con el nombre que elijas", // opcional, línea sobre el nombre
      "precio": 45,                        // null = "Consultar"
      "precioAntes": 55,                   // opcional, aparece tachado en la burbuja
      "nota": "Precio de temporada",       // opcional, texto chico en la burbuja
      "foto": "img/taza.webp",
      "categoria": "Tazas",                // opcional, genera los filtros
      "descripcion": "…",                  // opcional
      "detalles": { "Material": "Cerámica", "Capacidad": "350 ml" }, // opcional, fichas con etiqueta lima
      "disponible": false                  // opcional, booleano sin comillas. false indica "Agotado"
    }
  ]
}
```

`colorPrimario` (formato anterior) se sigue aceptando como color primario.

Con `precio: null` el importe queda por cotizar. Un pedido mixto muestra un subtotal
que solo suma los precios conocidos. Con `precio: 0` el producto es gratuito.
Las demos incluyen una portada JPG de 1200 × 630 para compartir por WhatsApp.
Al copiar una tienda, sustituye también el archivo indicado en `imagenCompartir`.

### Mensaje de pedido por WhatsApp

En `public/tiendas/<slug>/data.json`, agrega `mensajePedido` al mismo nivel que
`whatsapp`. El bloque es opcional y cada negocio puede cambiar solo los campos
que necesite. Estos son los valores predeterminados.

```json
{
  "mensajePedido": {
    "plantilla": "comprobante",
    "saludo": "",
    "emoji": "🛍️",
    "cierre": "¿Me confirmas la disponibilidad? ¡Gracias! 😊",
    "firma": "Pedido desde tienda.saavedra.ia.bo",
    "mostrarMapa": true,
    "mostrarAhorro": true
  }
}
```

| `plantilla` | Formato |
|---|---|
| `comprobante` | Secciones de productos, importes y datos del cliente, con el total destacado. |
| `minimalista` | Lista sencilla con los productos y los datos del pedido. |
| `personalizado` | Usa el emoji de cada producto para distinguirlo en el mensaje. |
| `compacto` | Resume los productos y la entrega en pocas líneas. |

- `saludo` añade una primera línea. Para omitir el saludo, el cierre o la firma, usa `""` en el campo correspondiente.
- `emoji` identifica el negocio. Para la plantilla `personalizado` también puedes agregar `"emoji": "🎂"` dentro de un producto. Cada icono admite de 1 a 16 caracteres en una línea.
- `mostrarMapa` incluye un enlace de Google Maps para buscar la dirección de entrega cuando corresponde. `mostrarAhorro` incluye el descuento calculado con `precioAntes` y `precio`. Usa `false` sin comillas para ocultar cualquiera de los dos.

Para probar otro estilo, cambia `mensajePedido.plantilla` en una de las tiendas
de ejemplo, ejecuta `npm run validar` y revisa la vista previa del carrito con
`npm run dev`. El cambio solo afecta a esa tienda.

### Temas

| `tema` | Pensado para | Cómo se ve | Vista por defecto |
|---|---|---|---|
| `"afiche"` (por defecto) | Tecnología, regalos, tiendas en general | Degradado verde→azul, acento lima, títulos condensados en mayúsculas, filas alternadas con burbuja de precio | `"filas"` |
| `"dulce"` | Repostería, panadería, cafeterías | Crema y cacao con frambuesa, serif Fraunces, fotos en arco, festón de encaje, menú por categorías con línea de puntos hasta el precio | `"menu"` |

Ejemplos: `regalos-maria` usa `afiche` y `reposteria` usa `dulce`.

Campos extra que aprovecha el tema `dulce` (todos opcionales):

```jsonc
{
  "portada": {
    "etiqueta": "Hecho en casa, con amor",
    "imagen": "img/portada.webp",           // foto en el arco de la portada
    "insignia": { "arriba": "Pedidos con", "grande": "24h", "abajo": "de anticipación" }, // sello
    "datos": ["🎂 Tortas por encargo", "🛵 Delivery"]                                   // píldoras
  },
  "productos": [{ "destacado": true }]      // tarjeta grande con cinta "El favorito"
}
```

### Pedidos por encargo (cualquier tema)

```jsonc
{
  "pedirFecha": true,         // el carrito pide la fecha de entrega y la incluye en el mensaje
  "anticipacionDias": 1,      // fecha mínima: hoy + N días
  "notaEjemplo": "Ej. escribir \"Feliz cumple\" en la torta"  // texto de ejemplo del campo Nota
}
```

**Fotos:** para el efecto de afiche usa fotos del producto con el fondo quitado
(PNG o WebP transparente) y `"fotosSinFondo": true`. Si las fotos tienen fondo,
deja `fotosSinFondo` en `false`: la foto llena el cuadro redondeado.

## Publicación actual: Cloudflare Pages (tienda.saavedra.ia.bo)

El proyecto `app-tienda` de Cloudflare Pages está conectado a este repositorio de GitHub:
cada push a `main` compila y publica solo (otras ramas generan una vista previa).

- Comando de build: `npm run build` · Carpeta de salida: `dist`
- `functions/[[path]].js` hace que Pages use el mismo código de `worker/index.js`.
- Dominio personalizado: `tienda.saavedra.ia.bo` (las tiendas se abren en `/c/<slug>/`).

## Publicar en Cloudflare como Worker (alternativa)

1. Ten la zona `ia.bo` en Cloudflare (nameservers apuntando a Cloudflare en NIC.bo).
2. En DNS crea un registro `AAAA` con nombre `*.tienda.saavedra`, valor `100::` y proxy activado (nube naranja).
3. En `wrangler.toml` descomenta el bloque `routes`.
4. `npx wrangler login` y luego `npm run deploy`.

El certificado SSL gratuito solo cubre un nivel (`*.ia.bo`): para subdominios de tiendas bajo `tienda.saavedra.ia.bo` hace falta un certificado avanzado (de pago).

## Configuración opcional

Para recibir consultas comerciales, define `VITE_CONTACTO` en `.env.local` en la raíz
o en el entorno de compilación. Usa el número de WhatsApp internacional con código de país.
El número quedará visible en los enlaces públicos de la portada cuando vuelvas a compilar.

```
VITE_CONTACTO=5917xxxxxxx
```

Si no se configura un número válido, la portada ofrece explorar las demos.
Cada tienda sigue usando el WhatsApp de su propio `data.json`.

## Pendientes conocidos

- Para que cada negocio edite sus productos sin ti, el siguiente paso es leer los datos
  desde una Google Sheet publicada (v2).
