// Configuración de la app.
// Copia aquí los datos de tu proyecto de Supabase (Project Settings → API).
// La "anon public key" está hecha para ir en el navegador: la seguridad la dan
// las políticas de la base (supabase/schema.sql), que solo dejan entrar a correos
// del dominio permitido. NUNCA pongas aquí la "service_role key".
//
// Si supabaseUrl queda vacío, la app funciona en "modo local" (datos solo en este navegador).
window.APP_CONFIG = {
  supabaseUrl: '',        // ej. 'https://abcdefghijkl.supabase.co'
  supabaseAnonKey: '',    // ej. 'eyJhbGciOi...'
  allowedDomain: 'modumex.com'
};
