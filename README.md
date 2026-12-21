# YULE Cosméticos · Tienda y panel de administración

Sitio estático. Se abre con doble clic en `index.html` o se sube tal cual a Netlify, Vercel, GitHub Pages o cualquier hosting.

## Antes de publicar, cambia estos datos

Todo está en `js/data.js`, arriba:

- `whatsapp`: el número real de la tienda, con código de país y sin signos (por ejemplo `573001234567`). Mientras tenga el número de ejemplo, el botón de pedido abre WhatsApp sin destinatario.
- `email`, `schedule`, `freeShippingMin` y los códigos de descuento (`COUPONS`).

Los textos sobre fórmulas limpias, libre de crueldad y hecho en Colombia son afirmaciones de la marca. Confirma que son ciertas antes de publicarlas.

## Cómo se hace un pedido

El cliente arma su bolsa y, al finalizar, se abre WhatsApp con el pedido ya escrito (productos, tonos, descuento y total). Tú confirmas disponibilidad, envío y pago por ahí. El sitio no cobra en línea.

## Panel de administración

Entra en `admin.html`.

- Usuario: `admin`
- Contraseña: la misma de antes. Cámbiala desde el recuadro «Contraseña» del panel y pega la línea que genera en `js/admin.js`.

### Cómo publicar cambios

Los cambios se guardan primero como **borrador** en tu navegador. Los clientes no los ven hasta que los publiques:

1. Crea, edita o elimina productos en el panel.
2. Pulsa **Vista previa** para ver la tienda con tu borrador.
3. Pulsa **Publicar cambios**. Se descarga un archivo `catalog.js`.
4. Reemplaza `js/catalog.js` en tu hosting por ese archivo.

Esto es así porque el sitio es estático y no tiene servidor: lo que guardas en el navegador solo existe en ese navegador.

Las fotos deben ser JPG o JPEG. El panel las reduce a 1000 px para que la tienda cargue rápido. Si un producto no tiene foto, se usa una ilustración según su categoría. En el campo «Tonos» se escribe un tono por línea, por ejemplo `Ciruela #4A1F3D`.

El botón **Exportar respaldo** guarda el catálogo en un archivo `.json` y **Importar respaldo** lo vuelve a cargar.

### Sobre la seguridad

El acceso por contraseña evita ediciones por error, pero no es una barrera real: el código de la página es visible en el navegador. Lo que protege tu catálogo es que nadie puede publicar sin subir `catalog.js` a tu hosting.

## Estructura

- `index.html`: la tienda.
- `admin.html`: el panel.
- `css/styles.css`: estilos de la tienda y del panel.
- `js/data.js`: datos de la tienda, cupones y lectura del catálogo.
- `js/catalog.js`: productos publicados (lo que ven los clientes).
- `js/art.js`: ilustraciones de los productos.
- `js/app.js` y `js/admin.js`: lógica de la tienda y del panel.
- `fonts/`: tipografías incluidas en el proyecto, sin depender de Google Fonts.
