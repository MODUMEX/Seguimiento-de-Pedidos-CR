# Seguimiento de pedidos

**App:** <https://modumex.github.io/Seguimiento-de-Pedidos-CR/> · **Repositorio:** <https://github.com/MODUMEX/Seguimiento-de-Pedidos-CR>

App web para Administración: se sube la orden de compra (Excel del distribuidor) y se llenan solos los campos del seguimiento de pedidos. Los pedidos se pueden editar, filtrar y exportar a Excel.

- **Página:** GitHub Pages (gratis).
- **Base de datos e inicio de sesión:** Supabase (plan gratis). Se entra con correo y contraseña asignados por la administración.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Toda la app (lector de OC, tabla, editor, importar y exportar Excel). |
| `config.js` | Datos de conexión a Supabase. Es lo único que se edita para conectar la app. |
| `supabase/schema.sql` | Crea la tabla `pedidos` y las reglas de seguridad. |

---

## Puesta en marcha (una sola vez)

### 1. Crear la base en Supabase
1. Entra a <https://supabase.com> y crea una cuenta, de preferencia con el correo de la empresa.
2. **New project** → nombre `seguimiento-pedidos`. Elige una contraseña de base de datos y guárdala en un lugar seguro (la app no la usa). Región: la más cercana (por ejemplo *East US*).
3. Abre **SQL Editor → New query**, pega todo el contenido de `supabase/schema.sql` y pulsa **Run**. Debe decir *Success*.
4. Ve a **Project Settings → API** y copia:
   - **Project URL** (algo como `https://xxxx.supabase.co`)
   - **Publishable key** (empieza con `sb_publishable_`; en proyectos viejos se llama *anon public key*)

   No copies la *secret key* ni la *service_role key*: esas nunca van en la página.

### 2. Conectar la app
Abre `config.js` y pega los dos valores:

```js
window.APP_CONFIG = {
  supabaseUrl: 'https://xxxx.supabase.co',
  supabaseAnonKey: 'eyJhbGciOi...',
  allowedDomain: 'modumex.com'
};
```

### 3. Subir a GitHub y activar GitHub Pages
1. Crea una cuenta en <https://github.com> si no tienes.
2. **New repository** en la organización MODUMEX → nombre `Seguimiento-de-Pedidos-CR`. Puede ser **Private** solo si tienes un plan de pago de GitHub; con el plan gratis, GitHub Pages necesita que el repositorio sea **Public**. Que el código sea público no expone los pedidos: los datos están en Supabase y solo los ve quien entra con un correo de la empresa.
3. Sube los archivos de esta carpeta (o usa los comandos de abajo).
4. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
5. Al minuto la app queda en `https://modumex.github.io/Seguimiento-de-Pedidos-CR/`.

Desde PowerShell, dentro de esta carpeta (el repositorio local ya está creado):

```powershell
git remote add origin https://github.com/MODUMEX/Seguimiento-de-Pedidos-CR.git
git push -u origin main
```

### 4. Decirle a Supabase cuál es la página
En Supabase → **Authentication → URL Configuration**:
- **Site URL:** `https://modumex.github.io/Seguimiento-de-Pedidos-CR/`
- **Redirect URLs:** agrega esa misma dirección.

Sin esto, el enlace del correo no regresa a la app.

### 5. Cargar los pedidos actuales
1. Abre la página, escribe tu correo `@modumex.com` y abre el enlace que llega al correo.
2. Pulsa **Importar seguimiento** y elige `Seguimiento de Pedidos MDMX.xlsx`. Se cargan todos los pedidos con sus colores (rojo, verde, amarillo y azul).

Listo: comparte la dirección con el equipo. Cada persona entra con su propio correo de la empresa.

---

## Usuarios y contraseñas
- Solo la administración (`dlizano@modumex.com`) crea usuarios. El registro libre está desactivado en Supabase.
- En la app, la administración ve el botón **Usuarios** arriba a la derecha. Ahí escribe el correo `@modumex.com` y una contraseña (o pulsa **Generar**) y luego **Guardar**: si el usuario no existe se crea, y si ya existe se le cambia la contraseña. También se puede eliminar un usuario.
- Cada persona entra con su correo y contraseña. Si la olvida, la administración se la cambia, o la persona puede pedir **Recibir un enlace por correo**.
- La gestión de usuarios la hace la función `supabase/functions/admin-users` (Edge Function), que tiene la llave de servicio en el servidor y comprueba que quien llama sea la administración. Para agregar otra administradora, edita `ADMINS` en esa función (y vuelve a publicarla en Supabase) y `adminEmail` en `config.js`.

## Bueno saber
- **Límite de correos:** el envío de correos que trae Supabase está pensado para pruebas y permite pocos correos por hora. Para un equipo pequeño alcanza, porque la sesión dura semanas. Si se queda corto, en **Authentication → Emails → SMTP Settings** se puede conectar el correo de la empresa (Microsoft 365).
- **Proyecto en pausa:** en el plan gratis, Supabase pausa el proyecto si pasa una semana sin uso. Se reactiva desde el panel con un clic y los datos no se pierden.
- **Respaldos:** el plan gratis no guarda copias diarias descargables. Usen **Exportar a Excel** de vez en cuando como respaldo.
- **Modo local:** si `config.js` queda vacío, la app funciona igual, pero guarda los datos solo en ese navegador.
- **Cambiar de dominio:** cambia `allowedDomain` en `config.js` y `modumex.com` en las 4 políticas de `supabase/schema.sql` (vuelve a correrlo).
