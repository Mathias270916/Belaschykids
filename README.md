# Belaschykids.C.A — tienda online

Tienda infantil responsive con catálogo sincronizado mediante Supabase, carrito persistente en el navegador, panel privado y pedidos enviados a WhatsApp.

## 1. Crear el proyecto Supabase

1. Crea un proyecto en [Supabase](https://supabase.com/).
2. Abre **SQL Editor → New query**, pega el contenido de `supabase.sql` y ejecútalo.
3. En **Project Settings → API** copia:
   - Project URL
   - `anon` / publishable key
   - `service_role` / secret key (esta última es privada; jamás la publiques).
4. En Storage debe aparecer el bucket público `catalog-images`, creado por el SQL.

## 2. Configurar secretos en Vercel

Importa este repositorio en [Vercel](https://vercel.com/) y agrega en **Project → Settings → Environment Variables**:

| Variable | Valor |
|---|---|
| `SUPABASE_URL` | URL del proyecto Supabase |
| `SUPABASE_ANON_KEY` | clave anon/publishable |
| `SUPABASE_SERVICE_ROLE_KEY` | clave service_role/secret |
| `ADMIN_PASSWORD` | tu contraseña privada del panel |
| `ADMIN_TOKEN_SECRET` | una cadena aleatoria larga y distinta |

Para generar un secreto puedes usar un gestor de contraseñas o ejecutar `openssl rand -base64 48`. No guardes `.env` en GitHub. Después de agregar variables, vuelve a desplegar en Vercel.

**Importante:** La contraseña del panel no está escrita en el código público. La valida una función de Vercel y la clave service role solo vive en el servidor.

## 3. Conectar las credenciales públicas del navegador

Abre `app.js` y reemplaza las dos constantes iniciales `SUPABASE_URL` y `SUPABASE_ANON_KEY` por los valores de Supabase. Ejemplo:

```js
const SUPABASE_URL = "https://tu-proyecto.supabase.co";
const SUPABASE_ANON_KEY = "tu-clave-anon";
```

Solo coloca la URL y la clave **anon/publishable** aquí. Nunca coloques la service_role. Guarda y sube el cambio a GitHub.

## 4. Publicar

1. Sube todos los archivos de esta carpeta a un repositorio GitHub.
2. En Vercel selecciona **Add New → Project** e importa ese repositorio.
3. Framework preset: **Other**. Build command y Output Directory pueden quedar vacíos.
4. Agrega las variables de entorno indicadas arriba y despliega.
5. Abre el dominio de Vercel. El botón ⚙ permite entrar al panel con `ADMIN_PASSWORD`.

También puedes probar localmente: `npm install`, `npx vercel dev`.

## Funciones incluidas

- Catálogo público actualizado para todos mediante Supabase Realtime.
- Panel protegido para agregar, editar y eliminar productos; imagen, título, nombre, especificaciones, color, talla, precio y stock.
- Apariencia global: fondo blanco, rosa pastel o negro; también permite imagen de fondo.
- Carrito guardado en `localStorage`, conserva los artículos al cerrar y volver a abrir el navegador en el mismo dispositivo.
- Checkout: nombre, apellido, cédula, pago móvil, efectivo, Zelle o Binance; delivery o retiro en persona; nota adicional.
- Botón final abre WhatsApp `+58 414-6087891` con resumen, cantidades, precios, total y datos del cliente.
- Redes sociales: Instagram, TikTok, Facebook y WhatsApp.

## Notas importantes

- El carrito se conserva por dispositivo/navegador, no se comparte entre dispositivos.
- El botón de WhatsApp prepara el mensaje; el cliente debe tocar **Enviar** en WhatsApp.
- El catálogo refleja cambios para todos los visitantes. El stock se muestra y se valida al agregar al carrito en ese navegador, pero esta versión no descuenta inventario automáticamente al recibir el WhatsApp. Confirma los pedidos y el stock manualmente desde el panel.
- El formulario incluye cédula porque la solicitaste. Ten en cuenta que los datos que el cliente envíe por WhatsApp serán visibles en esa conversación.
- El enlace de WhatsApp está configurado con el número en formato internacional venezolano: `584146087891`.
