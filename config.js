// Configuración de la app.
// Copia aquí los datos de tu proyecto de Supabase (Project Settings → API).
// La "anon public key" está hecha para ir en el navegador: la seguridad la dan
// las políticas de la base (supabase/schema.sql), que solo dejan entrar a correos
// del dominio permitido. NUNCA pongas aquí la "service_role key".
//
// Si supabaseUrl queda vacío, la app funciona en "modo local" (datos solo en este navegador).
window.APP_CONFIG = {
  supabaseUrl: 'https://yvttjjtdfsbgnszbfejs.supabase.co',
  supabaseAnonKey: 'sb_publishable_juxzq8fUieJ7nkeLi-iFRQ_9WhuB5t6',  // clave "publishable" (pública)
  allowedDomain: 'modumex.com',
  // Quién ve el botón "Usuarios". La seguridad real está en supabase/functions/admin-users (lista ADMINS).
  adminEmail: 'dlizano@modumex.com'
};
