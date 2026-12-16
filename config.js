/* Runix — conexión con Supabase (para cuentas de papás y guardar en la nube).
   1) Supabase → tu proyecto → Project Settings → API.
   2) Copia "Project URL" y la clave publicable (sb_publishable_…) o "anon public key" aquí abajo.
   La anon key es pública por diseño: cada familia solo puede leer y guardar SU juego
   gracias a las reglas (RLS) de supabase.sql y a su sesión con correo y contraseña. */
window.RUNIX_CONFIG = {
  supabaseUrl: 'https://noytllrmdnstmnsoimfs.supabase.co',
  supabaseAnonKey: 'sb_publishable_Cg3cxOXiUAGAOuafRQBDmQ_XufdwlrE'
};
