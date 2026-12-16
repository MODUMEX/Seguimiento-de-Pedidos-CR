// Edge Function "admin-users": la administración crea usuarios, cambia contraseñas y elimina usuarios.
// Usa la llave de servicio, que solo existe en el servidor de Supabase (nunca en la página).
// Publicar en Supabase → Edge Functions → Deploy a new function → Via editor, con el nombre "admin-users"
// y con "Verify JWT" desactivado (la función verifica ella misma quién llama).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const ADMINS = ["dlizano@modumex.com"];
const DOMAIN = "@modumex.com";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const env = Deno.env.toObject();
    let key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || "";
    if (!key && env.SUPABASE_SECRET_KEYS) {
      try { const o = JSON.parse(env.SUPABASE_SECRET_KEYS); key = o.default || Object.values(o)[0] as string; } catch { /* sin llave */ }
    }
    if (!key) return json({ error: "La función no tiene la llave de servicio de Supabase." }, 500);
    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: { user }, error: ue } = await admin.auth.getUser(token);
    if (ue || !user || !ADMINS.includes((user.email || "").toLowerCase())) {
      return json({ error: "Solo la administración puede gestionar usuarios." }, 403);
    }

    const { action, email, password, id } = await req.json();

    if (action === "list") {
      const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (error) throw error;
      return json({
        users: data.users
          .map((u) => ({ id: u.id, email: u.email, created_at: u.created_at, last_sign_in_at: u.last_sign_in_at }))
          .sort((a, b) => String(a.email).localeCompare(String(b.email))),
        admins: ADMINS,
      });
    }

    if (action === "save") {
      const mail = String(email || "").trim().toLowerCase();
      const pass = String(password || "");
      if (!mail.endsWith(DOMAIN)) return json({ error: `El correo debe terminar en ${DOMAIN}.` }, 400);
      if (pass.length < 8) return json({ error: "La contraseña debe tener al menos 8 caracteres." }, 400);
      const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      const found = data?.users.find((u) => (u.email || "").toLowerCase() === mail);
      if (found) {
        const { error } = await admin.auth.admin.updateUserById(found.id, { password: pass });
        if (error) throw error;
        return json({ ok: true, created: false });
      }
      const { error } = await admin.auth.admin.createUser({ email: mail, password: pass, email_confirm: true });
      if (error) throw error;
      return json({ ok: true, created: true });
    }

    if (action === "delete") {
      if (!id) return json({ error: "Falta el usuario." }, 400);
      if (id === user.id) return json({ error: "No puedes eliminar tu propio usuario." }, 400);
      const { error } = await admin.auth.admin.deleteUser(String(id));
      if (error) throw error;
      return json({ ok: true });
    }

    return json({ error: "Acción desconocida." }, 400);
  } catch (e) {
    return json({ error: (e as Error)?.message || String(e) }, 500);
  }
});
