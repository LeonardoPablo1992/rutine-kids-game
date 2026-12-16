// =====================================================================
// Runix · función "runix-push" (Supabase Edge Function)
// Envía notificaciones push a los celulares de la familia:
//   · Recordatorios a la hora de cada tarea (niño)            → cada minuto por pg_cron
//   · "Te quedan 2 min" y "Se acabó el tiempo" de una misión  → cada minuto por pg_cron
//   · Fin de la semana (papás)                                → cada minuto por pg_cron
//   · Misión terminada / premio cambiado (papás)              → evento desde la app
//   · Misión aprobada (niño)                                  → evento desde la app
// Las claves VAPID y el secreto del cron se generan aquí la primera vez y se guardan en
// public.runix_private (solo accesible con la service role). Nadie las copia a mano.
// =====================================================================
import { createClient } from "npm:@supabase/supabase-js@2";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
function serviceKey(): string {   // clave de administrador que Supabase inyecta sola (nombre según la versión del proyecto)
  for (const n of ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY"]){ const v = Deno.env.get(n); if (v) return v; }
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS") || "";
  try { const k = JSON.parse(raw); if (typeof k === "string") return k; if (Array.isArray(k)) return k[0]; return Object.values(k)[0] as string; }
  catch { return raw.split(",")[0].trim(); }
}
const admin = createClient(SB_URL, serviceKey(), { auth: { persistSession: false } });
const SUBJECT = "https://leonardopablo1992.github.io/rutine-kids-game/";
const APP_URL = SUBJECT;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// ---- WEBPUSH-START (RFC 8291 aes128gcm + RFC 8292 VAPID, solo WebCrypto) ----
const enc = new TextEncoder();
const b64u = (buf) => { const b = new Uint8Array(buf); let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = (str) => { const s = str.replace(/-/g, "+").replace(/_/g, "/"); const p = s + "===".slice((s.length + 3) % 4); const bin = atob(p); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };
const concat = (...arrs) => { const n = arrs.reduce((a, x) => a + x.length, 0), out = new Uint8Array(n); let o = 0; for (const x of arrs){ out.set(x, o); o += x.length; } return out; };
async function hmac(key, data){ const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return new Uint8Array(await crypto.subtle.sign("HMAC", k, data)); }

async function generateVapid(){
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const privateJwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const publicRaw = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
  return { privateJwk, publicKey: b64u(publicRaw) };
}
async function vapidHeader(endpoint, vapid, subject){
  const aud = new URL(endpoint).origin;
  const header = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const payload = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey("jwk", vapid.privateJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(header + "." + payload)));
  return `vapid t=${header}.${payload}.${b64u(sig)}, k=${vapid.publicKey}`;
}
async function encryptPayload(p256dh, authSecret, plaintext){
  const uaPublic = unb64u(p256dh), auth = unb64u(authSecret);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const prkKey = await hmac(auth, ecdh);
  const ikm = await hmac(prkKey, concat(enc.encode("WebPush: info\0"), uaPublic, asPublic, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["encrypt"]);
  const padded = concat(typeof plaintext === "string" ? enc.encode(plaintext) : plaintext, new Uint8Array([2]));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, tagLength: 128 }, key, padded));
  const rs = new Uint8Array([0, 0, 16, 0]);   // 4096
  return concat(salt, rs, new Uint8Array([asPublic.length]), asPublic, cipher);
}
async function sendPush(sub, payload, vapid, subject, ttl = 3600){
  const body = await encryptPayload(sub.p256dh, sub.auth, JSON.stringify(payload));
  const res = await fetch(sub.endpoint, {
    method: "POST",
    headers: { "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", "TTL": String(ttl), "Urgency": "high",
               "Authorization": await vapidHeader(sub.endpoint, vapid, subject) },
    body,
  });
  return res.status;
}
// ---- WEBPUSH-END ----

// ---------- claves guardadas en la base (se crean solas la primera vez) ----------
type Keys = { vapid: { privateJwk: JsonWebKey; publicKey: string }; cron: string };
let cache: Keys | null = null;
async function getKeys(): Promise<Keys> {
  if (cache) return cache;
  const { data } = await admin.from("runix_private").select("key,value").in("key", ["vapid", "cron"]);
  const m: Record<string, any> = Object.fromEntries((data || []).map((r: any) => [r.key, r.value]));
  if (!m.vapid){
    const v = await generateVapid();
    const { error } = await admin.from("runix_private").upsert({ key: "vapid", value: v }, { onConflict: "key", ignoreDuplicates: true });
    if (error) throw new Error("No se pudo guardar la clave VAPID: " + error.message);
  }
  if (!m.cron){
    const secret = b64u(crypto.getRandomValues(new Uint8Array(24)));
    const { error } = await admin.from("runix_private").upsert({ key: "cron", value: { secret } }, { onConflict: "key", ignoreDuplicates: true });
    if (error) throw new Error("No se pudo guardar el secreto del cron: " + error.message);
  }
  const { data: again, error: e2 } = await admin.from("runix_private").select("key,value").in("key", ["vapid", "cron"]);
  if (e2) throw new Error("No se pudieron leer las claves: " + e2.message);
  const k: Record<string, any> = Object.fromEntries((again || []).map((r: any) => [r.key, r.value]));
  cache = { vapid: k.vapid, cron: k.cron.secret };
  return cache;
}

// ---------- envío a un grupo de celulares ----------
type Sub = { endpoint: string; p256dh: string; auth: string; user_id: string; is_parent: boolean; profile_ids: string[]; tz: string };
async function sendTo(subs: Sub[], payload: Record<string, unknown>, ttl = 3600){
  const keys = await getKeys(); let ok = 0;
  await Promise.all(subs.map(async s => {
    try {
      const st = await sendPush(s, payload, keys.vapid, SUBJECT, ttl);
      if (st === 404 || st === 410) await admin.from("runix_push").delete().eq("endpoint", s.endpoint);   // el celular ya no existe
      else if (st < 300) ok++;
    } catch (_e) { /* un celular con error no detiene a los demás */ }
  }));
  return ok;
}
async function onceKey(key: string){   // evita mandar el mismo recordatorio dos veces
  const { data, error } = await admin.from("runix_push_log").insert({ key }).select("key");
  return !error && data && data.length > 0;
}

// ---------- fecha y hora local de la familia ----------
function localNow(tz: string){
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false });
  const parts: Record<string, string> = Object.fromEntries(f.formatToParts(new Date()).map(p => [p.type, p.value]));
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const wd = ({ Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 } as Record<string, number>)[parts.weekday];
  const min = (parseInt(parts.hour) % 24) * 60 + parseInt(parts.minute);
  return { date, wd, min };
}
const minOf = (hhmm: string) => { const [h, m] = (hhmm || "00:00").split(":").map(Number); return h * 60 + m; };
const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const VILLAIN: Record<string, string> = { jurasico: "el T-Rex", carreras: "el Monster Truck", monstruos: "el Monstruo", zombies: "el Zombie", princesas: "la Bruja", unicornios: "la Nube Gruñona", sirenas: "el Tiburón" };

// ---------- recordatorios programados (cada minuto) ----------
async function runCron(){
  await admin.from("runix_push_log").delete().lt("sent_at", new Date(Date.now() - 3 * 86400000).toISOString());
  const { data: allSubs } = await admin.from("runix_push").select("*");
  if (!allSubs || !allSubs.length) return { families: 0, sent: 0 };
  const byUser: Record<string, Sub[]> = {};
  for (const s of allSubs as Sub[]) (byUser[s.user_id] ||= []).push(s);
  const { data: games } = await admin.from("runix_juegos").select("user_id,data").in("user_id", Object.keys(byUser));
  let sent = 0;
  for (const g of games || []){
    const subs = byUser[g.user_id] || [], S = g.data || {};
    const tz = subs[0]?.tz || "America/Mexico_City", L = localNow(tz);
    const tasks = (S.cfg?.tasks || []) as any[];
    const parents = subs.filter(s => s.is_parent);
    for (const p of (S.profiles || []) as any[]){
      if (p.deleted) continue;
      const kidSubs = subs.filter(s => (s.profile_ids || []).includes(p.id));
      const log = (p.log || {})[L.date] || {};
      // 1) a la hora de cada tarea
      for (const t of tasks){
        if (!kidSubs.length || !(t.days || []).includes(L.wd)) continue;
        if (t.who && t.who.length && !t.who.includes(p.id)) continue;
        const st = log[t.id]; if (st && st.s !== "rejected") continue;
        const start = minOf(t.time);
        if (L.min >= start && L.min < start + 10 && await onceKey(`t:${g.user_id}:${p.id}:${t.id}:${L.date}`)){
          sent += await sendTo(kidSubs, { title: `⏰ ¡Es hora, ${p.name}!`, body: `${t.emoji} ${t.name} · tienes ${t.minutes} min. ¡Gana monedas antes de que despierte ${VILLAIN[p.theme] || "el Monstruo"}!`,
                                          url: APP_URL, tag: `t-${t.id}` }, 900);
        }
      }
      // 2) misión en curso: quedan 2 min / se acabó el tiempo
      if (p.run && kidSubs.length){
        const end = p.run.start + p.run.limit, left = end - Date.now(), t = tasks.find((x: any) => x.id === p.run.taskId);
        const name = t ? `${t.emoji} ${t.name}` : "tu misión";
        if (left > 0 && left <= 120000 && p.run.limit >= 300000 && await onceKey(`w:${g.user_id}:${p.id}:${p.run.start}`))
          sent += await sendTo(kidSubs, { title: "⚠️ ¡Te quedan 2 minutos!", body: `${name}: ${VILLAIN[p.theme] || "el Monstruo"} ya casi te alcanza`, url: APP_URL, tag: "run" }, 300);
        if (left <= 0 && left > -180000 && await onceKey(`e:${g.user_id}:${p.id}:${p.run.start}`))
          sent += await sendTo(kidSubs, { title: "⏰ ¡Se acabó el tiempo!", body: `${name}. Abre Runix para ver qué pasó`, url: APP_URL, tag: "run" }, 600);
      }
    }
    // 3) fin de la semana (día 7, 7 pm) para papás
    const start = S.cfg?.cycle?.start;
    if (start && parents.length && addDays(start, 6) === L.date && L.min >= 19 * 60 && L.min < 19 * 60 + 10 && await onceKey(`wk:${g.user_id}:${start}`))
      sent += await sendTo(parents, { title: "🏁 Hoy termina la semana en Runix", body: "Revisen las monedas de sus hijos, entreguen premios y empiecen una nueva semana", url: APP_URL + "?go=parent", tag: "week" }, 7200);
  }
  return { families: (games || []).length, sent };
}

// ---------- servidor ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method === "GET" && new URL(req.url).searchParams.has("diag"))   // solo nombres, nunca valores
    return json({ env: Object.keys(Deno.env.toObject()).filter(k => k.startsWith("SUPABASE_")).sort(), keyKind: (serviceKey() || "").slice(0, 3) });
  try {
    const keys = await getKeys();
    if (req.method === "GET") return json({ publicKey: keys.vapid.publicKey });
    const body = await req.json().catch(() => ({}));
    if (body.cron){
      if (req.headers.get("x-cron-secret") !== keys.cron) return json({ error: "no autorizado" }, 401);
      return json(await runCron());
    }
    // eventos desde la app: requieren la sesión del papá/mamá
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await admin.auth.getUser(jwt);
    const user = u?.user; if (!user) return json({ error: "inicia sesión" }, 401);
    const { data: subs } = await admin.from("runix_push").select("*").eq("user_id", user.id);
    const mine = (subs || []) as Sub[];
    const parents = mine.filter(s => s.is_parent), kid = (id: string) => mine.filter(s => (s.profile_ids || []).includes(id));
    const badge = typeof body.badge === "number" ? body.badge : undefined;
    let sent = 0;
    switch (body.type){
      case "test":
        sent = await sendTo(mine.filter(s => s.endpoint === body.endpoint), { title: "🔔 ¡Avisos activados en Runix!", body: body.role === "kid" ? "Te avisaremos cuando sea hora de tus misiones" : "Les avisaremos cuando haya misiones por aprobar y premios", url: APP_URL }, 600);
        break;
      case "mission_done":
        sent = await sendTo(parents, { title: `⏳ ${body.kid} terminó una misión`, body: `${body.emoji} ${body.task} · +${body.pts} monedas. Toca para aprobar`, url: APP_URL + "?go=parent", tag: "approve", badge }, 86400);
        break;
      case "approved":
        sent = await sendTo(kid(body.profileId), { title: "🪙 ¡Misión aprobada!", body: `${body.emoji} ${body.task}: +${body.pts} monedas a tu cofre`, url: APP_URL + "?go=premios", tag: "ok-" + body.profileId }, 86400);
        break;
      case "spent":
        sent = await sendTo(parents, { title: `🎁 ${body.kid} usó sus monedas`, body: `Cambió ${body.cost} monedas por ${body.emoji} ${body.reward}. Entréguenselo 😊`, url: APP_URL + "?go=parent", tag: "spent", badge }, 86400);
        break;
      default: return json({ error: "tipo desconocido" }, 400);
    }
    return json({ ok: true, sent });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
