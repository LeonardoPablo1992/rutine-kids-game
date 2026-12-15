/* =====================================================================
   RUNKI v4 — juego de hábitos para niños
   · Avatar por bloques creado desde cero (piezas que se desbloquean por nivel)
   · 7 niveles. Cada misión la aprueba papá o mamá antes de sumar puntos
   · Cada misión tiene tiempo (lo ponen los papás) y cronómetro: si se acaba,
     el monstruo crece, gana y quita puntos. Los papás pueden ajustar el tiempo.
   · El día completo vale 100 puntos repartidos entre las misiones
   · Semana de 7 días con fecha; al terminar, los papás dan premio y reinician
   · Temáticas: Jurásico, Carreras, Monstruos, Zombies
   · Se guarda en el dispositivo y, si se conecta, en Supabase (varios celulares)
   ===================================================================== */
const KEY = 'heroes-rutina-v4';        // datos del juego (se sincronizan)
const DKEY = 'heroes-dispositivo-v4';  // ajustes de este celular (no se sincronizan)
const PERIODS = [{id:'manana',name:'Mañana',emoji:'🌅'},{id:'tarde',name:'Tarde',emoji:'☀️'},{id:'noche',name:'Noche',emoji:'🌙'}];

const THEMES = {
  jurasico: {name:'Jurásico', icon:'🦖', villain:'🦖', vn:'T-Rex', minions:['🦕','🦖','🥚','🦴'], deco:'🌋',
             pri:'#2F9E44', dark:'#1E7B32', grad:'linear-gradient(135deg,#51CF66,#2B8A3E)', bg:'#EEF9E8', scene:'linear-gradient(180deg,#B2F2BB,#FFF3BF)'},
  carreras: {name:'Carreras', icon:'🏎️', villain:'🛻', vn:'Monster Truck', minions:['🏎️','🚗','🛞','🏁'], deco:'🏁',
             pri:'#F76707', dark:'#C2410C', grad:'linear-gradient(135deg,#FF922B,#1C7ED6)', bg:'#FFF4E6', scene:'linear-gradient(180deg,#A5D8FF,#FFE8CC)'},
  monstruos:{name:'Monstruos', icon:'👾', villain:'👹', vn:'Monstruo', minions:['👾','👻','👺','🐙'], deco:'🌙',
             pri:'#7048E8', dark:'#5235C4', grad:'linear-gradient(135deg,#7B5CFF,#B44BFF)', bg:'#F5F0FF', scene:'linear-gradient(180deg,#D0BFFF,#FFF0F6)'},
  princesas:{name:'Princesas', icon:'👑', villain:'🧙‍♀️', vn:'Bruja', art:'la', minions:['🦇','🐸','🍄','🧪'], deco:'🏰',
             pri:'#D6336C', dark:'#A61E4D', grad:'linear-gradient(135deg,#F783AC,#9C36B5)', bg:'#FFF0F6', scene:'linear-gradient(180deg,#FCC2D7,#E5DBFF)'},
  unicornios:{name:'Unicornios', icon:'🦄', villain:'⛈️', vn:'Nube Gruñona', art:'la', minions:['🌧️','⚡','☁️','🌪️'], deco:'🌈',
             pri:'#AE3EC9', dark:'#862E9C', grad:'linear-gradient(135deg,#74C0FC,#F783AC,#FFD43B)', bg:'#F8F0FC', scene:'linear-gradient(180deg,#D0EBFF,#FFDEEB,#FFF3BF)'},
  sirenas:  {name:'Sirenas', icon:'🧜‍♀️', villain:'🦈', vn:'Tiburón', minions:['🦀','🐡','🪼','🦑'], deco:'🐚',
             pri:'#1098AD', dark:'#0B7285', grad:'linear-gradient(135deg,#3BC9DB,#7950F2)', bg:'#E3FAFC', scene:'linear-gradient(180deg,#99E9F2,#D0BFFF)'},
  zombies:  {name:'Zombies', icon:'🧟', villain:'🧟', vn:'Zombie', minions:['🧟','🧠','💀','🦴'], deco:'🪦',
             pri:'#5C940D', dark:'#3F6B07', grad:'linear-gradient(135deg,#82C91E,#495057)', bg:'#F4FCE3', scene:'linear-gradient(180deg,#C0EB75,#DEE2E6)'}
};
/* "El T-Rex" / "La Bruja": artículo correcto para cada villano */
const vEl = th => (th.art === 'la' ? 'La ' : 'El ') + th.vn;
const vel = th => (th.art === 'la' ? 'la ' : 'el ') + th.vn;
const vAl = th => (th.art === 'la' ? 'a la ' : 'al ') + th.vn;
const LEVELS = [
  {n:'Novato', xp:0}, {n:'Aprendiz', xp:150}, {n:'Explorador', xp:400}, {n:'Valiente', xp:800},
  {n:'Campeón', xp:1300}, {n:'Súper héroe', xp:2000}, {n:'Leyenda', xp:3000}
];
const SKIN  = ['#FFDBAC','#F1C27D','#E0AC69','#C68642','#8D5524','#5C3A1E','#FFE066','#A5D8FF'];
const COLORS= ['#E03131','#F76707','#FAB005','#40C057','#1C7ED6','#7048E8','#E64980','#212529','#F8F9FA','#868E96','#FF8FAB','#FFC9DE','#CC5DE8','#E5DBFF','#20C997','#FFD8A8'];
const HAIRC = ['#2B1B0E','#6B3E1F','#C68642','#F2C94C','#E03131','#7048E8','#1C7ED6','#F8F9FA','#FF8FAB','#CC5DE8','#20C997'];
const PARTS = {
  face: [{id:'feliz',n:'Feliz',l:1},{id:'guino',n:'Guiño',l:1},{id:'pestanas',n:'Pestañas',l:1},{id:'chapitas',n:'Chapitas',l:1},{id:'valiente',n:'Valiente',l:2},{id:'lentes',n:'Lentes',l:3},{id:'robot',n:'Visor robot',l:5}],
  hair: [{id:'none',n:'Sin pelo',l:1},{id:'corto',n:'Corto',l:1},{id:'largo',n:'Largo',l:1},{id:'gorra',n:'Gorra',l:1},{id:'coletas',n:'Coletas',l:1},{id:'cola',n:'Cola de caballo',l:1},{id:'chongo',n:'Chongo',l:1},{id:'mono',n:'Largo con moño',l:1},{id:'trenzas',n:'Trenzas',l:1},{id:'tiara',n:'Tiara',l:3},{id:'cresta',n:'Cresta',l:2},{id:'casco',n:'Casco',l:4},{id:'cuernos',n:'Cuernos',l:5},{id:'corona',n:'Corona',l:7}],
  print:[{id:'',n:'Lisa',l:1},{id:'⭐',n:'Estrella',l:1},{id:'🦖',n:'Dino',l:1},{id:'❤️',n:'Corazón',l:1},{id:'🌸',n:'Flor',l:1},{id:'🦋',n:'Mariposa',l:1},{id:'🌈',n:'Arcoíris',l:1},{id:'⚡',n:'Rayo',l:2},{id:'🔥',n:'Fuego',l:4},{id:'💎',n:'Diamante',l:6},{id:'👑',n:'Corona',l:7}],
  bottom:[{id:'pantalon',n:'Pantalón',l:1},{id:'falda',n:'Falda',l:1},{id:'vestido',n:'Vestido',l:1},{id:'short',n:'Short',l:1}],
  extra:[{id:'none',n:'Nada',l:1},{id:'bolsa',n:'Bolsita',l:1},{id:'mochila',n:'Mochila',l:2},{id:'varita',n:'Varita mágica',l:4},{id:'capa',n:'Capa',l:3},{id:'alas',n:'Alas de hada',l:6}]
};
const LOGO = (big) => `<div class="logo ${big ? 'big' : ''}" aria-label="Runki">${'RUNKI'.split('').map((c,i) => `<span style="--i:${i}">${c}</span>`).join('')}</div>`;
const PRESETS = [
  {n:'Princesa', a:{skin:'#F1C27D', face:'pestanas', hair:'mono', hairC:'#6B3E1F', shirt:'#FF8FAB', print:'❤️', pants:'#FF8FAB', bottom:'vestido', shoes:'#CC5DE8', extra:'none', extraC:'#FAB005'}},
  {n:'Unicornio', a:{skin:'#FFDBAC', face:'chapitas', hair:'coletas', hairC:'#CC5DE8', shirt:'#E5DBFF', print:'🌈', pants:'#FFC9DE', bottom:'falda', shoes:'#F8F9FA', extra:'bolsa', extraC:'#FF8FAB'}},
  {n:'Sirena', a:{skin:'#E0AC69', face:'pestanas', hair:'trenzas', hairC:'#20C997', shirt:'#20C997', print:'🦋', pants:'#7048E8', bottom:'vestido', shoes:'#20C997', extra:'none', extraC:'#20C997'}},
  {n:'Deportista', a:{skin:'#C68642', face:'guino', hair:'cola', hairC:'#2B1B0E', shirt:'#E64980', print:'⭐', pants:'#212529', bottom:'short', shoes:'#F8F9FA', extra:'none', extraC:'#E03131'}},
  {n:'Exploradora', a:{skin:'#8D5524', face:'feliz', hair:'chongo', hairC:'#2B1B0E', shirt:'#40C057', print:'🌸', pants:'#FFD8A8', bottom:'pantalon', shoes:'#6B3E1F', extra:'bolsa', extraC:'#F76707'}},
  {n:'Dino', a:{skin:'#F1C27D', face:'feliz', hair:'corto', hairC:'#6B3E1F', shirt:'#40C057', print:'🦖', pants:'#1C7ED6', bottom:'pantalon', shoes:'#F8F9FA', extra:'none', extraC:'#E03131'}},
  {n:'Piloto', a:{skin:'#E0AC69', face:'guino', hair:'gorra', hairC:'#E03131', shirt:'#1C7ED6', print:'⭐', pants:'#212529', bottom:'pantalon', shoes:'#FAB005', extra:'none', extraC:'#E03131'}},
  {n:'Héroe', a:{skin:'#FFDBAC', face:'feliz', hair:'corto', hairC:'#F2C94C', shirt:'#E03131', print:'⭐', pants:'#1C7ED6', bottom:'pantalon', shoes:'#E03131', extra:'none', extraC:'#1C7ED6'}}
];
const PRAISE = ['¡Bien hecho!','¡Eres un héroe!','¡Súper!','¡Increíble!','¡Lo lograste!','¡Así se hace!'];

/* ---------- utilidades ---------- */
const uid = () => Math.random().toString(36).slice(2, 9);
const now = () => Date.now();
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d, 12); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
const todayStr = () => fmt(new Date());
const niceDate = (s, o = {weekday:'short', day:'numeric', month:'short'}) => parse(s).toLocaleDateString('es-MX', o);
const mmss = ms => { const s = Math.max(0, Math.ceil(ms/1000)); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const perName = id => (PERIODS.find(p => p.id === id) || {}).name || '';
const nowPeriod = () => { const h = new Date().getHours(); return h < 12 ? 'manana' : h < 19 ? 'tarde' : 'noche'; };
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- estado ----------
   S.cfg      → lo que cambian los papás (misiones, metas, PIN, semana). Gana el cambio más reciente (cfgAt).
   S.profiles → cada héroe: datos (gana el más reciente, p.at) + registro diario p.log (se combina entrada por entrada).
   D          → ajustes de este celular: héroe actual, sonido, voz, conexión a la nube. */
function defaults(){
  const T = (e,n,p,min,w) => ({id:uid(), emoji:e, name:n, period:p, minutes:min, weight:w});
  const R = (e,n,c) => ({id:uid(), emoji:e, name:n, cost:c});
  return {
    cfg:{
      cfgAt:0, pin:'1234',
      tasks:[
        T('🛏️','Tender la cama','manana',5,1), T('🚿','Bañarse','manana',15,2), T('👕','Cambiarse de ropa','manana',7,1),
        T('🥣','Desayunar','manana',20,1), T('🪥','Lavarse los dientes','manana',3,1),
        T('🍽️','Comer','tarde',30,1), T('📚','Hacer la tarea','tarde',40,3), T('🧸','Recoger juguetes','tarde',10,1),
        T('🍲','Cenar','noche',25,1), T('🪥','Lavarse los dientes','noche',3,1), T('🌙','Ponerse la pijama','noche',5,1), T('🎒','Preparar la mochila','noche',5,1)
      ],
      rewards:[R('📺','Tarde de caricaturas',200), R('🍦','Un helado',350), R('🏞️','Salida al parque',500), R('🎬','Noche de película',600), R('🧸','Juguete sorpresa',680)],
      cycle:{start:todayStr(), rewards:{}},
      history:[]
    },
    profiles:[], updatedAt:0
  };
}
function loadJSON(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }
let S = loadJSON(KEY); if (!S || !S.cfg) S = defaults();
const CONF = window.HEROES_CONFIG || {};
let D = Object.assign({current:null, sound:true, voice:true, cloud:{url:CONF.supabaseUrl || '', key:CONF.supabaseAnonKey || '', code:'', pass:''}, lastSync:0}, loadJSON(DKEY) || {});
if (!D.cloud.url && CONF.supabaseUrl) D.cloud.url = CONF.supabaseUrl;
if (!D.cloud.key && CONF.supabaseAnonKey) D.cloud.key = CONF.supabaseAnonKey;

function saveLocal(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
function saveDevice(){ try { localStorage.setItem(DKEY, JSON.stringify(D)); } catch(e){} }
let syncTimer = null;
function save(){ S.updatedAt = now(); saveLocal(); clearTimeout(syncTimer); syncTimer = setTimeout(sync, 1200); }
const touchCfg = () => { S.cfg.cfgAt = now(); };
const touchP = p => { p.at = now(); };

let view = 'profiles', tab = 'misiones', modal = null, queued = [], armed = null;
let editor = null, game = null, lastModalType = null;
const said = {};

const profiles = () => S.profiles.filter(p => !p.deleted);
const cur = () => profiles().find(p => p.id === D.current);
if (cur()) view = 'home';
const theme = p => THEMES[(p && p.theme) || 'monstruos'] || THEMES.monstruos;
const tasks = () => S.cfg.tasks;

/* registro: p.log[fecha][clave] = {s:'pending'|'ok'|'lost'|'rejected', pts, name, emoji, at, ...} */
const dayLog = (p, d = todayStr()) => { p.log = p.log || {}; return p.log[d] = p.log[d] || {}; };
const status = (p, tid, d = todayStr()) => { const x = ((p.log || {})[d] || {})[tid]; return x && x.s !== 'rejected' ? x : null; };
const counts = x => x && (x.s === 'ok' || x.s === 'lost');
function pointsBetween(p, from, to){
  let n = 0; Object.entries(p.log || {}).forEach(([d, l]) => { if (d >= from && (!to || d <= to)) Object.values(l).forEach(x => { if (counts(x)) n += x.pts; }); });
  return Math.max(0, n);
}
const xp = p => pointsBetween(p, '0000-00-00');
const level = p => LEVELS.filter(l => xp(p) >= l.xp).length;
const dayPoints = (p, d = todayStr()) => Object.values((p.log || {})[d] || {}).filter(counts).reduce((a,x) => a + x.pts, 0);
const dayFull = (p, d) => tasks().length > 0 && tasks().every(t => (status(p, t.id, d) || {}).s === 'ok');
function streak(p){ let d = todayStr(); if (!dayFull(p, d)) d = addDays(d, -1); let n = 0; while (dayFull(p, d) && n < 400){ n++; d = addDays(d, -1); } return n; }
function shares(){
  const W = tasks().reduce((a,t) => a + (t.weight || 1), 0), out = {}; if (!W) return out;
  const raw = tasks().map(t => ({id:t.id, v:100 * (t.weight || 1) / W}));
  let sum = 0; raw.forEach(r => { out[r.id] = Math.floor(r.v); sum += out[r.id]; });
  raw.slice().sort((a,b) => (b.v % 1) - (a.v % 1)).slice(0, 100 - sum).forEach(r => out[r.id]++);
  return out;
}

/* ---------- semana de 7 días (con fecha de inicio) ---------- */
const cyc = () => S.cfg.cycle;
const cycleDays = () => [...Array(7)].map((_,i) => addDays(cyc().start, i));
const cycleEnd = () => addDays(cyc().start, 6);
const dayN = () => diffDays(cyc().start, todayStr()) + 1;          // 1..7 (más de 7 = semana terminada)
const cyclePoints = p => pointsBetween(p, cyc().start);
const canReset = () => dayN() >= 7;
function resetCycle(){
  const start = cyc().start, newStart = dayN() <= 7 ? addDays(start, 7) : todayStr();
  S.cfg.history.unshift({start, end:addDays(newStart, -1), rewards:cyc().rewards || {}});
  S.cfg.history = S.cfg.history.slice(0, 26);
  S.cfg.cycle = {start:newStart, rewards:{}};
  touchCfg();
}

/* ---------- avatar por bloques (SVG) ---------- */
const defaultAvatar = () => ({skin:SKIN[1], face:'feliz', hair:'corto', hairC:HAIRC[1], shirt:COLORS[4], print:'⭐', pants:COLORS[7], bottom:'pantalon', shoes:COLORS[8], extra:'none', extraC:COLORS[0]});
function randomAvatar(lv){
  const ok = k => PARTS[k].filter(o => o.l <= lv).map(o => o.id);
  return {skin:pick(SKIN), face:pick(ok('face')), hair:pick(ok('hair')), hairC:pick(HAIRC), shirt:pick(COLORS), print:pick(ok('print')),
          pants:pick(COLORS), bottom:pick(ok('bottom')), shoes:pick(COLORS), extra:pick(ok('extra')), extraC:pick(COLORS)};
}
function avatarSVG(a, h = 120){
  a = a || defaultAvatar();
  const s = a.skin, dk = 'rgba(0,0,0,.2)', sw = 'stroke="'+dk+'" stroke-width="1.5"', ec = a.extraC, hc = a.hairC;
  let back = '', front = '', face = '', hairF = '';
  const bt = a.bottom || 'pantalon', legC = bt === 'pantalon' ? a.pants : s;
  let legs = `<rect x="30" y="88" width="19" height="32" fill="${legC}" ${sw}/><rect x="51" y="88" width="19" height="32" fill="${legC}" ${sw}/>`;
  if (bt === 'short') legs += `<rect x="30" y="88" width="19" height="14" fill="${a.pants}" ${sw}/><rect x="51" y="88" width="19" height="14" fill="${a.pants}" ${sw}/>`;
  const skirt = bt === 'falda' ? `<path d="M28 84 L72 84 L80 106 L20 106 Z" fill="${a.pants}" ${sw}/>`
              : bt === 'vestido' ? `<path d="M28 80 L72 80 L82 108 L18 108 Z" fill="${a.shirt}" ${sw}/><path d="M18 108 L82 108" stroke="#fff" stroke-width="2" opacity=".6"/>` : '';
  if (a.extra === 'capa') back += `<path d="M29 50 L71 50 L80 124 L20 124 Z" fill="${ec}" ${sw}/>`;
  if (a.extra === 'alas') back += `<path d="M30 58 Q0 36 4 88 Q17 74 30 80 Z" fill="#fff" ${sw}/><path d="M70 58 Q100 36 96 88 Q83 74 70 80 Z" fill="#fff" ${sw}/>`;
  if (a.extra === 'mochila') front += `<rect x="33" y="50" width="6" height="40" fill="${ec}"/><rect x="61" y="50" width="6" height="40" fill="${ec}"/>`;
  if (['largo','mono','tiara'].includes(a.hair)) back += `<rect x="27" y="14" width="46" height="46" rx="9" fill="${hc}" ${sw}/>`;
  if (a.hair === 'trenzas') back += `<rect x="25" y="20" width="9" height="56" rx="4.5" fill="${hc}" ${sw}/><rect x="66" y="20" width="9" height="56" rx="4.5" fill="${hc}" ${sw}/><circle cx="29.5" cy="78" r="4" fill="#FF8FAB"/><circle cx="70.5" cy="78" r="4" fill="#FF8FAB"/>`;
  if (a.hair === 'cola') back += `<path d="M66 18 Q86 22 80 52 Q74 38 66 30 Z" fill="${hc}" ${sw}/>`;
  if (a.extra === 'bolsa') front += `<path d="M30 52 L66 84" stroke="${ec}" stroke-width="3"/><rect x="60" y="80" width="16" height="13" rx="4" fill="${ec}" ${sw}/>`;
  if (a.extra === 'varita') front += `<path d="M84 84 L96 58" stroke="#ADB5BD" stroke-width="3" stroke-linecap="round"/><text x="96" y="60" font-size="14" text-anchor="middle">⭐</text>`;
  switch (a.face){
    case 'guino': face = `<circle cx="42" cy="30" r="3.2" fill="#222"/><path d="M55 30 L62 30" stroke="#222" stroke-width="2.6" stroke-linecap="round"/><path d="M42 38 Q50 46 58 38" stroke="#222" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; break;
    case 'valiente': face = `<path d="M37 23 L46 27 M63 23 L54 27" stroke="#222" stroke-width="2.6" stroke-linecap="round"/><circle cx="42" cy="31" r="3" fill="#222"/><circle cx="58" cy="31" r="3" fill="#222"/><path d="M43 41 Q51 44 58 39" stroke="#222" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; break;
    case 'lentes': face = `<rect x="35" y="25" width="13" height="9" rx="3" fill="#222"/><rect x="52" y="25" width="13" height="9" rx="3" fill="#222"/><path d="M48 28 L52 28" stroke="#222" stroke-width="2"/><path d="M42 39 Q50 46 58 39" stroke="#222" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; break;
    case 'robot': face = `<rect x="34" y="23" width="32" height="11" rx="5" fill="#22D3EE" stroke="#0B7285" stroke-width="1.5"/><rect x="41" y="39" width="18" height="5" rx="1.5" fill="#495057"/><path d="M45 39 V44 M50 39 V44 M55 39 V44" stroke="#ADB5BD" stroke-width="1"/>`; break;
    case 'pestanas': face = `<circle cx="42" cy="31" r="3.4" fill="#222"/><circle cx="58" cy="31" r="3.4" fill="#222"/><path d="M37 26 L39 28.5 M40 25 L41 27.5 M63 26 L61 28.5 M60 25 L59 27.5" stroke="#222" stroke-width="1.6" stroke-linecap="round"/><circle cx="37" cy="38" r="3" fill="#FF8FAB" opacity=".7"/><circle cx="63" cy="38" r="3" fill="#FF8FAB" opacity=".7"/><path d="M44 39 Q50 45 56 39" stroke="#C2255C" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; break;
    case 'chapitas': face = `<path d="M38 31 Q42 27 46 31 M54 31 Q58 27 62 31" stroke="#222" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="37" cy="37" r="3.5" fill="#FF8FAB" opacity=".75"/><circle cx="63" cy="37" r="3.5" fill="#FF8FAB" opacity=".75"/><path d="M42 39 Q50 47 58 39" stroke="#222" stroke-width="2.6" fill="#fff" stroke-linecap="round"/>`; break;
    default: face = `<circle cx="42" cy="30" r="3.2" fill="#222"/><circle cx="58" cy="30" r="3.2" fill="#222"/><path d="M42 38 Q50 46 58 38" stroke="#222" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }
  switch (a.hair){
    case 'corto': case 'largo': hairF = `<rect x="29" y="10" width="42" height="11" rx="6" fill="${hc}" ${sw}/><rect x="29" y="14" width="6" height="12" rx="2" fill="${hc}"/><rect x="65" y="14" width="6" height="12" rx="2" fill="${hc}"/>`; break;
    case 'mono': hairF = `<rect x="29" y="10" width="42" height="11" rx="6" fill="${hc}" ${sw}/><rect x="29" y="14" width="6" height="12" rx="2" fill="${hc}"/><rect x="65" y="14" width="6" height="12" rx="2" fill="${hc}"/><path d="M56 10 L64 4 L64 16 Z M72 10 L64 4 L64 16 Z" fill="#FF5C93" stroke="#C2255C" stroke-width="1.2"/><circle cx="64" cy="10" r="2.6" fill="#C2255C"/>`; break;
    case 'tiara': hairF = `<rect x="29" y="10" width="42" height="11" rx="6" fill="${hc}" ${sw}/><rect x="29" y="14" width="6" height="12" rx="2" fill="${hc}"/><rect x="65" y="14" width="6" height="12" rx="2" fill="${hc}"/><path d="M38 12 L41 4 L46 9 L50 1 L54 9 L59 4 L62 12 Z" fill="#FCC419" stroke="#E67700" stroke-width="1.2"/><circle cx="50" cy="7" r="2" fill="#F783AC"/>`; break;
    case 'coletas': hairF = `<rect x="29" y="10" width="42" height="10" rx="6" fill="${hc}" ${sw}/><circle cx="25" cy="22" r="9" fill="${hc}" ${sw}/><circle cx="75" cy="22" r="9" fill="${hc}" ${sw}/><circle cx="31" cy="18" r="2.8" fill="#FF5C93"/><circle cx="69" cy="18" r="2.8" fill="#FF5C93"/>`; break;
    case 'cola': hairF = `<rect x="29" y="10" width="42" height="11" rx="6" fill="${hc}" ${sw}/><rect x="65" y="14" width="6" height="10" rx="2" fill="${hc}"/><circle cx="68" cy="17" r="3" fill="#FF5C93"/>`; break;
    case 'chongo': hairF = `<circle cx="50" cy="6" r="8" fill="${hc}" ${sw}/><rect x="29" y="10" width="42" height="10" rx="6" fill="${hc}" ${sw}/><rect x="44" y="10" width="12" height="3" rx="1.5" fill="#FF5C93"/>`; break;
    case 'trenzas': hairF = `<rect x="29" y="10" width="42" height="11" rx="6" fill="${hc}" ${sw}/><rect x="29" y="14" width="6" height="12" rx="2" fill="${hc}"/><rect x="65" y="14" width="6" height="12" rx="2" fill="${hc}"/>`; break;
    case 'gorra': hairF = `<rect x="29" y="8" width="42" height="13" rx="7" fill="${hc}" ${sw}/><rect x="48" y="16" width="30" height="6" rx="3" fill="${hc}" ${sw}/>`; break;
    case 'cresta': hairF = `<rect x="44" y="1" width="12" height="17" rx="3" fill="${hc}" ${sw}/>`; break;
    case 'casco': hairF = `<path d="M28 30 Q28 4 50 4 Q72 4 72 30 Z" fill="${hc}" ${sw}/><rect x="47" y="4" width="6" height="26" fill="#fff" opacity=".55"/>`; break;
    case 'cuernos': hairF = `<path d="M34 17 L29 0 L41 12 Z M66 17 L71 0 L59 12 Z" fill="#FFF3BF" stroke="#E8590C" stroke-width="1.5"/>`; break;
    case 'corona': hairF = `<path d="M32 17 L32 3 L41 10 L50 0 L59 10 L68 3 L68 17 Z" fill="#FAB005" stroke="#E67700" stroke-width="1.5"/>`; break;
  }
  return `<svg viewBox="0 0 100 130" height="${h}" width="${Math.round(h*100/130)}" aria-hidden="true">${back}
    ${legs}
    <rect x="28" y="116" width="22" height="10" rx="3" fill="${a.shoes}" ${sw}/><rect x="50" y="116" width="22" height="10" rx="3" fill="${a.shoes}" ${sw}/>
    <rect x="13" y="50" width="15" height="37" rx="4" fill="${s}" ${sw}/><rect x="72" y="50" width="15" height="37" rx="4" fill="${s}" ${sw}/>
    <rect x="13" y="50" width="15" height="15" rx="4" fill="${a.shirt}" ${sw}/><rect x="72" y="50" width="15" height="15" rx="4" fill="${a.shirt}" ${sw}/>
    <rect x="28" y="50" width="44" height="40" rx="4" fill="${a.shirt}" ${sw}/>${skirt}${front}
    ${a.print ? `<text x="50" y="77" font-size="18" text-anchor="middle">${a.print}</text>` : ''}
    <rect x="31" y="14" width="38" height="36" rx="10" fill="${s}" ${sw}/>${face}${hairF}</svg>`;
}

/* ---------- sonido, voz, efectos ---------- */
let AC;
function sfx(kind){
  if (!D.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const N = {ok:[523,659,784], pop:[880], lvl:[523,659,784,1047,1319], bad:[196,147,110], end:[659,784,988,1319], tick:[1200]}[kind] || [440];
    N.forEach((f,i) => {
      const t0 = AC.currentTime + i*0.09, o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(kind === 'tick' ? 0.06 : 0.2, t0+0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0+0.22);
      o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0+0.25);
    });
  } catch(e){}
}
function speak(txt, force){
  if (!D.voice && !force) return;
  try { const u = new SpeechSynthesisUtterance(txt); u.lang = 'es-MX'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch(e){}
}
function burst(x, y, n = 10){
  for (let i = 0; i < n; i++){
    const s = document.createElement('span'); s.className = 'cf'; s.textContent = ['⭐','✨','💥','💫'][i % 4];
    s.style.left = x+'px'; s.style.top = y+'px';
    s.style.setProperty('--dx', (Math.random()*240-120)+'px'); s.style.setProperty('--dy', (-Math.random()*180-50)+'px');
    document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
  }
}
function flash(txt){ const f = document.createElement('div'); f.className = 'flash'; f.textContent = txt; document.body.appendChild(f); setTimeout(() => f.remove(), 1100); }
function applyTheme(th){
  const r = document.documentElement.style;
  r.setProperty('--pri', th.pri); r.setProperty('--dark', th.dark); r.setProperty('--grad', th.grad);
  r.setProperty('--bg', th.bg); r.setProperty('--scene', th.scene);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th.pri;
}
let wakeLock = null;
async function keepAwake(on){
  try {
    if (on && !wakeLock && navigator.wakeLock) wakeLock = await navigator.wakeLock.request('screen');
    if (!on && wakeLock){ await wakeLock.release(); wakeLock = null; }
  } catch(e){ wakeLock = null; }
}

/* ================= NUBE (Supabase) ================= */
let syncing = false, syncMsg = '';
const cloudOn = () => !!(D.cloud && D.cloud.url && D.cloud.key && D.cloud.code && D.cloud.pass);
async function rpc(fn, body){
  const r = await fetch(D.cloud.url.replace(/\/+$/,'') + '/rest/v1/rpc/' + fn, {
    method:'POST', headers:{'apikey':D.cloud.key, 'Authorization':'Bearer ' + D.cloud.key, 'Content-Type':'application/json'},
    body:JSON.stringify(body)
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('Error ' + r.status));
  return j;
}
function merge(a, b){
  if (!b || !b.cfg) return a;
  const out = {cfg:clone((b.cfg.cfgAt || 0) > (a.cfg.cfgAt || 0) ? b.cfg : a.cfg), profiles:[], updatedAt:Math.max(a.updatedAt || 0, b.updatedAt || 0)};
  const map = {};
  [...a.profiles, ...b.profiles].forEach(p => {
    const q = map[p.id];
    if (!q){ map[p.id] = clone(p); return; }
    const meta = (p.at || 0) > (q.at || 0) ? clone(p) : q;
    const log = clone(q.log || {});
    Object.entries(p.log || {}).forEach(([d, l]) => { log[d] = log[d] || {};
      Object.entries(l).forEach(([k, x]) => { if (!log[d][k] || (x.at || 0) > (log[d][k].at || 0)) log[d][k] = clone(x); }); });
    meta.log = log; map[p.id] = meta;
  });
  out.profiles = Object.values(map);
  return out;
}
const busyUI = () => { const el = document.activeElement; return game || editor || (el && /INPUT|SELECT|TEXTAREA/.test(el.tagName)); };
async function sync(manual){
  if (!cloudOn() || syncing) return;
  syncing = true; syncMsg = '🔄 Sincronizando…'; updSync();
  try {
    const remote = await rpc('cargar_familia', {p_codigo:D.cloud.code, p_clave:D.cloud.pass});
    const before = JSON.stringify(S);
    if (remote && remote.data) S = merge(S, remote.data);
    saveLocal();
    await rpc('guardar_familia', {p_codigo:D.cloud.code, p_clave:D.cloud.pass, p_data:S});
    D.lastSync = now(); syncMsg = ''; saveDevice();
    if (JSON.stringify(S) !== before && !busyUI()) render();
    if (manual) flash('☁️ Guardado en la nube');
  } catch(e){ syncMsg = '⚠️ Sin conexión a la nube: ' + e.message; }
  syncing = false; updSync();
}
function syncText(){
  if (!cloudOn()) return '📱 Solo en este celular';
  if (syncMsg) return syncMsg;
  return D.lastSync ? '☁️ Guardado ' + new Date(D.lastSync).toLocaleTimeString('es-MX', {hour:'2-digit', minute:'2-digit'}) : '☁️ Conectado';
}
function updSync(){ document.querySelectorAll('.sync').forEach(el => el.textContent = syncText()); }

/* ================= PANTALLAS ================= */
function profilesHTML(){
  return `${LOGO(true)}<p class="sub">${niceDate(todayStr(), {weekday:'long', day:'numeric', month:'long'})} · ¿Quién va a jugar hoy?</p>
  <div class="pgrid">
    ${profiles().map(p => `<button class="pcard" data-a="pick-profile" data-id="${p.id}">
      ${avatarSVG(p.av, 110)}<b>${esc(p.name)}</b><small>${theme(p).icon} Nivel ${level(p)} · ⭐ ${cyclePoints(p)}</small></button>`).join('')}
    <button class="pcard add" data-a="new-profile">🧱<b>Crear héroe</b></button>
  </div>
  <footer><button class="link" data-a="parent">🔒 Papás</button><span class="link sync">${syncText()}</span></footer>`;
}

function pendingList(){
  const out = [];
  profiles().forEach(p => Object.entries(p.log || {}).forEach(([d, l]) => Object.entries(l).forEach(([tid, x]) => { if (x.s === 'pending') out.push({p, d, tid, x}); })));
  return out.sort((a,b) => a.d.localeCompare(b.d));
}

function homeHTML(){
  const p = cur(), th = theme(p), lv = level(p), sh = shares(), X = xp(p);
  const next = LEVELS[lv], into = X - LEVELS[lv-1].xp;
  const myPend = pendingList().filter(x => x.p.id === p.id);
  const done = tasks().filter(t => (status(p, t.id) || {}).s === 'ok').length;
  const pts = dayPoints(p), n = dayN(), days = cycleDays();
  const full = days.filter(d => dayFull(p, d)).length;
  return `
  ${LOGO(false)}
  <header class="top">
    <button class="icon" data-a="go-profiles" aria-label="Cambiar héroe">👥</button>
    <div class="who"><button class="avbtn" data-a="edit-avatar" aria-label="Editar avatar">${avatarSVG(p.av, 46)}</button><b>${esc(p.name)}</b></div>
    <span class="chip">⭐ ${cyclePoints(p)}</span>
  </header>
  <div class="date"><span>📅 ${niceDate(todayStr(), {weekday:'long', day:'numeric', month:'long'})} · ${n < 1 ? 'la semana empieza mañana' : n <= 7 ? `Día ${n} de 7` : 'semana terminada'}</span><span class="sync">${syncText()}</span></div>
  ${n > 7 ? `<button class="banner" data-a="parent">🏁 ¡La semana terminó!<br><small class="muted">Papá o mamá: den el premio y empiecen una nueva semana</small></button>` : ''}
  ${myPend.length ? `<button class="pend" data-a="parent">⏳ ${myPend.length} ${myPend.length === 1 ? 'misión espera' : 'misiones esperan'} aprobación<br><small class="muted">Papá o mamá: toquen aquí para aprobar</small></button>` : ''}
  <section class="card hero">
    ${avatarSVG(p.av, 120)}
    <div style="flex:1">
      <div class="lvl">${th.icon} Nivel ${lv} de 7</div>
      <div class="hname">${LEVELS[lv-1].n}</div>
      ${next ? `<div class="bar"><i style="width:${Math.min(100, into/(next.xp - LEVELS[lv-1].xp)*100)}%"></i></div>
        <small>Faltan ${next.xp - X} ⭐ para ser ${next.n}</small>` : `<small>¡Llegaste al nivel máximo! 👑</small>`}
      <div class="lvdots">${LEVELS.map((_,i) => `<span class="${i < lv ? 'on' : ''}"></span>`).join('')}</div>
    </div>
  </section>
  <section class="card">
    <div class="row"><b>Puntos de hoy</b><b>${pts} / 100 ⭐</b></div>
    <div class="bar"><i style="width:${Math.max(0, Math.min(100, pts))}%"></i></div>
    <small class="muted">${done}/${tasks().length} misiones aprobadas${myPend.length ? ` · ${myPend.reduce((a,x) => a + x.x.pts, 0)} ⭐ por aprobar` : ''}</small>
  </section>
  <section class="card">
    <div class="row"><b>🔥 Racha de la semana</b><b>${full}/7</b></div>
    <div class="week">${days.map(d => { const t = todayStr(), f = dayFull(p, d);
      return `<div class="day ${f ? 'full' : ''} ${d === t ? 'today' : ''} ${d > t ? 'future' : ''}"><div class="dot">${f ? '🔥' : d > t ? '' : d === t ? '⏳' : '💤'}</div>${niceDate(d, {weekday:'narrow'}).toUpperCase()}<small style="font-size:10px">${parse(d).getDate()}</small></div>`; }).join('')}</div>
    <small class="muted">${full === 7 ? '🏆 ¡Semana perfecta!' : `Semana del ${niceDate(cyc().start, {day:'numeric', month:'short'})} al ${niceDate(cycleEnd(), {day:'numeric', month:'short'})} · Racha: ${streak(p)} ${streak(p) === 1 ? 'día' : 'días'} seguidos`}</small>
  </section>
  <nav class="tabs">
    <button class="${tab==='misiones'?'on':''}" data-a="tab" data-id="misiones">⏱️ Misiones</button>
    <button class="${tab==='premios'?'on':''}" data-a="tab" data-id="premios">🎁 Cofre semanal</button>
  </nav>
  ${tab === 'misiones' ? missionsHTML(p, sh) : chestHTML(p)}
  <footer>
    <button class="link" data-a="parent">🔒 Papás</button>
    <button class="link" data-a="pick-theme">🎨 Tema</button>
    <button class="link" data-a="edit-avatar">🧱 Avatar</button>
    <button class="link" data-a="toggle-sound">${D.sound ? '🔊' : '🔈'} Sonido</button>
  </footer>`;
}

function missionsHTML(p, sh){
  const np = nowPeriod();
  if (!tasks().length) return `<div class="card">Aún no hay misiones. Pídele a un adulto que las agregue en 🔒 Papás.</div>`;
  return PERIODS.map(per => {
    const ts = tasks().filter(t => t.period === per.id); if (!ts.length) return '';
    return `<h3 class="per">${per.emoji} ${per.name} ${per.id === np ? '<span class="now">¡Ahora!</span>' : ''}</h3>
    <div class="tasks">${ts.map(t => { const st = status(p, t.id), s = st ? st.s : '';
      const right = s === 'ok' ? `✅ +${st.pts}` : s === 'pending' ? '⏳ Por aprobar' : s === 'lost' ? `${theme(p).villain} ${st.pts}` : `▶️ ${sh[t.id]} ⭐`;
      return `<div class="task ${s}">
        <button class="tmain" data-a="task" data-id="${t.id}">
          <span class="te">${t.emoji}</span>
          <span class="tn"><span>${esc(t.name)}</span><small>⏱️ ${t.minutes} min · vale ${sh[t.id]} ⭐</small></span>
          <span class="tc">${right}</span>
        </button>
        <button class="say" data-a="say" data-id="${t.id}" aria-label="Escuchar">🔊</button>
      </div>`; }).join('')}</div>`;
  }).join('');
}

function chestHTML(p){
  const pts = cyclePoints(p), left = Math.max(0, 7 - Math.max(dayN(), 0)), rw = (cyc().rewards || {})[p.id];
  const past = S.cfg.history.filter(h => h.rewards && h.rewards[p.id]).slice(0, 4);
  return `<section class="card chest"><span class="bigE">🧰</span><div>Puntos de esta semana</div><b>⭐ ${pts} / 700</b>
    <div style="font-weight:800;margin-top:6px">${left ? `Faltan ${left} ${left === 1 ? 'día' : 'días'} para abrir el cofre (${niceDate(cycleEnd(), {weekday:'long', day:'numeric'})})` : '¡Se abre el cofre! Tus papás deciden tu premio 🎉'}</div></section>
  ${rw ? `<div class="card" style="text-align:center"><div style="font-size:48px">${rw.emoji}</div><b>Premio de esta semana: ${esc(rw.name)}</b></div>` : ''}
  <h3 class="per">🎯 Metas de la semana</h3>
  ${S.cfg.rewards.slice().sort((a,b) => a.cost - b.cost).map(r => { const got = pts >= r.cost; return `
    <div class="tier ${got ? 'got' : ''}"><span class="re">${r.emoji}</span><div><b>${esc(r.name)}</b>
      <div class="bar"><i style="width:${Math.min(100, pts/r.cost*100)}%"></i></div>
      <small class="muted">${got ? '¡Meta alcanzada! ✅' : `${pts} / ${r.cost} ⭐`}</small></div></div>`; }).join('')}
  <p class="muted" style="text-align:center">Al terminar los 7 días tus papás revisan tus puntos y deciden tu premio.</p>
  ${past.length ? `<h3 class="per">📜 Premios anteriores</h3>${past.map(h => `<div class="tier got"><span class="re">${h.rewards[p.id].emoji}</span><div><b>${esc(h.rewards[p.id].name)}</b><br><small class="muted">${niceDate(h.start, {day:'numeric', month:'short'})} – ${niceDate(h.end, {day:'numeric', month:'short'})} · ⭐ ${pointsBetween(p, h.start, h.end)}</small></div></div>`).join('')}` : ''}`;
}

/* ---------- editor de avatar ---------- */
function editorHTML(){
  const e = editor, a = e.a, lv = e.pid ? level(profiles().find(p => p.id === e.pid)) : 1;
  const tabs = [['listos','⭐ Estilos'],['piel','🖐️ Piel'],['cara','🙂 Cara'],['pelo','💇 Pelo'],['camisa','👕 Camisa'],['piernas','👖 Piernas'],['extra','✨ Extra']];
  const sw = (key, list) => `<div class="sw">${list.map(c => `<button class="${a[key] === c ? 'on' : ''}" style="background:${c}" data-a="ed-set" data-id="${key}|${c}" aria-label="color"></button>`).join('')}</div>`;
  const parts = (field, prev) => `<div class="opts">${PARTS[field].map(o => `<button class="opt ${a[field] === o.id ? 'on' : ''} ${o.l > lv ? 'lock' : ''}" data-a="ed-set" data-id="${field}|${o.id}">
      ${prev ? avatarSVG({...a, [field]:o.id}, 58) : (o.id || '▫️')}<small>${o.l > lv ? 'Nivel ' + o.l : o.n}</small></button>`).join('')}</div>`;
  let body = '';
  switch (e.tab){
    case 'piel': body = `<div class="lbl">Color de piel</div>${sw('skin', SKIN)}`; break;
    case 'cara': body = `<div class="lbl">Cara</div>${parts('face', true)}`; break;
    case 'pelo': body = `<div class="lbl">Peinado o sombrero</div>${parts('hair', true)}<div class="lbl">Color</div>${sw('hairC', HAIRC)}`; break;
    case 'camisa': body = `<div class="lbl">Color de camisa</div>${sw('shirt', COLORS)}<div class="lbl">Dibujo</div>${parts('print', false)}`; break;
    case 'piernas': body = `<div class="lbl">Pantalón, falda, vestido o short</div>${parts('bottom', true)}<div class="lbl">${(a.bottom||'pantalon') === 'vestido' ? 'El vestido usa el color de la camisa · Color de' : 'Color'} abajo</div>${sw('pants', COLORS)}<div class="lbl">Zapatos</div>${sw('shoes', COLORS)}`; break;
    case 'listos': body = `<div class="lbl">Elige un estilo y luego personalízalo</div><div class="opts">${PRESETS.map((pr,i) => `<button class="opt" data-a="ed-preset" data-id="${i}">${avatarSVG(pr.a, 64)}<small>${pr.n}</small></button>`).join('')}</div>`; break;
    case 'extra': body = `<div class="lbl">Accesorio</div>${parts('extra', true)}<div class="lbl">Color del accesorio</div>${sw('extraC', COLORS)}`; break;
  }
  return `<div class="edtop"><button class="icon" data-a="ed-cancel" aria-label="Cancelar">✖️</button><h2>🧱 ${e.pid ? 'Tu avatar' : 'Crea tu héroe'}</h2><button class="icon" data-a="ed-rand" aria-label="Al azar">🎲</button></div>
  <div class="edprev">${avatarSVG(a, 210)}</div>
  ${e.pid ? '' : `<input id="ed-name" placeholder="¿Cómo te llamas?" maxlength="16" style="width:100%" value="${esc(e.name)}">
    <div class="lbl">Elige tu mundo</div>
    <div class="themes">${Object.entries(THEMES).map(([k,t]) => `<button class="thm ${e.theme === k ? 'on' : ''}" style="background:${t.grad}" data-a="ed-theme" data-id="${k}"><span>${t.icon}</span>${t.name}</button>`).join('')}</div>`}
  <nav class="edtabs">${tabs.map(([k,n]) => `<button class="${e.tab === k ? 'on' : ''}" data-a="ed-tab" data-id="${k}">${n}</button>`).join('')}</nav>
  ${body}
  ${e.err ? `<p class="warn">${e.err}</p>` : ''}
  <button class="btn big" data-a="ed-save">¡Listo!</button>`;
}

/* ---------- misión en curso: cronómetro + monstruo ---------- */
function runHTML(p){
  const t = tasks().find(x => x.id === p.run.taskId), th = theme(p);
  return `<div class="scene">
    <div class="mtitle"><span style="font-size:36px">${t.emoji}</span>${esc(t.name)}</div>
    <div class="clock" id="clock">${mmss(p.run.limit)}</div>
    <div class="muted">⏱️ Llevas <b id="elapsed">0:00</b> de <span id="limit">${mmss(p.run.limit)}</span></div>
    <div class="bar"><i id="tbar" style="width:0%"></i></div>
    <div class="stage">
      <div class="deco">${th.deco}</div>
      <div>${avatarSVG(p.av, 130)}</div>
      <div class="boss" id="boss">${th.villain}</div>
    </div>
    <div class="warn2" id="warn">${vEl(th)} está dormido… ¡termina antes de que despierte!</div>
    <button class="btn ok big" data-a="run-done">✅ ¡Terminé!</button>
    <div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap">
      <button class="link adjbtn" data-a="adjust">🔒 Papás: ajustar tiempo</button>
      <button class="link adjbtn" data-a="run-cancel">${armed === 'cancel' ? 'Toca otra vez para cancelar' : 'Cancelar misión'}</button>
    </div>
  </div>`;
}

function tickRun(){
  const p = cur(); if (!p || !p.run || game || editor || view !== 'home') return;
  const t = tasks().find(x => x.id === p.run.taskId); if (!t){ p.run = null; touchP(p); save(); render(); return; }
  const el = now() - p.run.start, left = p.run.limit - el, frac = Math.min(1, el / p.run.limit);
  if (left <= 0) return lose(p, t);
  const th = theme(p), k = p.run.start, $ = id => document.getElementById(id);
  if (!$('clock')) return;
  $('clock').textContent = mmss(left); $('clock').classList.toggle('hot', left <= 30000);
  $('elapsed').textContent = mmss(el); $('limit').textContent = mmss(p.run.limit); $('tbar').style.width = (frac*100) + '%';
  $('boss').style.transform = `scale(${0.6 + frac*2.2})`; $('boss').classList.toggle('angry', frac > 0.75);
  $('warn').textContent = frac < 0.5 ? `${vEl(th)} está dormido… ¡termina antes de que despierte!` : frac < 0.8 ? `¡Apúrate! ${vEl(th)} está creciendo` : `¡Cuidado! ${vEl(th)} casi te alcanza`;
  said[k] = said[k] || {};
  if (frac >= 0.5 && !said[k].a){ said[k].a = 1; speak('¡Apúrate! ' + vEl(th) + ' está creciendo'); }
  if (frac >= 0.8 && !said[k].b){ said[k].b = 1; speak('¡Cuidado! ' + vEl(th) + ' casi te alcanza'); }
  if (left <= 10000) sfx('tick');
}

function lose(p, t){
  const pen = Math.ceil((shares()[t.id] || 0) / 2), d = todayStr();
  dayLog(p, d)[t.id] = {s:'lost', pts:-pen, name:t.name, emoji:t.emoji, at:now()};
  p.run = null; touchP(p); save(); keepAwake(false);
  modal = {type:'lost', pen, th:theme(p), t};
  sfx('bad'); speak(vEl(theme(p)) + ' te ganó. Pierdes ' + pen + ' puntos');
  render();
}

/* ---------- pelea: derrota al monstruo (más grande si tardaste más) ---------- */
function startFight(t, usedMs, limitMs){
  const p = cur(), lv = level(p), frac = Math.min(1, usedMs / limitMs);
  game = {t, usedMs, limitMs, frac, lv, th:theme(p), phase:'play', hits:0, goal:5 + Math.round(frac*10), limit:30000, t0:now(), timers:[]};
  game.life = Math.max(700, 2000 - (lv-1)*200);   // en cada nivel los enemigos son más rápidos
  game.every = Math.max(300, 750 - (lv-1)*70);
  render(); spawn(); game.timers.push(setInterval(spawn, game.every));
  speak('¡Derrota ' + vAl(game.th) + '!');
}
const bossScale = () => (1 + game.frac*1.3) * (1 - 0.65*game.hits/game.goal);
function fightHTML(){
  const g = game, th = g.th;
  if (g.phase === 'result'){ const r = g.res; return `<div class="scene" style="justify-content:center">
    <div class="giant">${r.win ? '🏆' : '💨'}</div>
    <h2>${r.win ? '¡Venciste ' + vAl(th) + '!' : '¡' + vEl(th) + ' escapó, pero cumpliste tu misión!'}</h2>
    <div class="score">⏱️ Hiciste "${esc(g.t.name)}" en ${mmss(g.usedMs)} de ${mmss(g.limitMs)}<b>+${r.pts} ⭐</b>⏳ Pídele a papá o mamá que apruebe tu misión</div>
    <button class="btn ok big" data-a="g-exit">Continuar</button></div>`; }
  return `<div class="scene">
    <div class="fhud" style="width:100%"><span class="chip" id="fclock">⏱️ 0:30</span><b>¡Derrota ${vAl(th)}!</b><span class="chip" id="fcount">0/${g.goal}</span></div>
    <div class="bossWrap"><div class="bossTop" id="boss2" style="transform:scale(${bossScale()})">${th.villain}</div></div>
    <div class="muted">Toca a sus ayudantes para ${th.art === 'la' ? 'hacerla pequeña' : 'hacerlo pequeño'}</div>
    <div id="area"><div class="deco">${th.deco}</div></div></div>`;
}
function spawn(){
  if (!game || game.phase !== 'play') return;
  const area = document.getElementById('area'); if (!area) return;
  const el = document.createElement('button'); el.className = 'tgt'; el.textContent = pick(game.th.minions);
  el.style.left = (4 + Math.random()*74) + '%'; el.style.top = (4 + Math.random()*72) + '%';
  el.onpointerdown = ev => {
    ev.preventDefault(); if (!game || game.phase !== 'play') return;
    el.remove(); game.hits++; sfx('pop'); burst(ev.clientX, ev.clientY, 5);
    document.getElementById('fcount').textContent = game.hits + '/' + game.goal;
    document.getElementById('boss2').style.transform = `scale(${bossScale()})`;
    if (game.hits >= game.goal) endFight(true);
  };
  area.appendChild(el); setTimeout(() => el.remove(), game.life);
}
function tickFight(){
  if (!game || game.phase !== 'play') return;
  const left = game.limit - (now() - game.t0), c = document.getElementById('fclock');
  if (c) c.textContent = '⏱️ ' + mmss(left);
  if (left <= 0) endFight(false);
}
function endFight(win){
  if (!game || game.phase !== 'play') return;
  game.timers.forEach(clearInterval); game.timers = [];
  const p = cur(), t = game.t, pts = shares()[t.id] || 0, d = todayStr();
  dayLog(p, d)[t.id] = {s:'pending', pts, name:t.name, emoji:t.emoji, used:game.usedMs, limit:game.limitMs, at:now()};
  save(); game.res = {win, pts}; game.phase = 'result';
  sfx('end'); speak((win ? pick(PRAISE) + ' ' : '') + 'Ahora pídele a papá o mamá que apruebe tu misión');
  render();
}

/* ---------- aprobación de papás ---------- */
function approve(pid, d, tid){
  const p = profiles().find(x => x.id === pid); const x = ((p && p.log || {})[d] || {})[tid];
  if (!x || x.s !== 'pending') return;
  const before = level(p); x.s = 'ok'; x.at = now();
  if (level(p) > before) queued.push({type:'levelup', pid:p.id, lv:level(p)});
}
function reject(pid, d, tid){
  const p = profiles().find(x => x.id === pid); const x = ((p && p.log || {})[d] || {})[tid];
  if (x){ x.s = 'rejected'; x.at = now(); }
}
function adjustPoints(p, n){
  const before = level(p);
  dayLog(p)['adj-' + uid()] = {s:'ok', pts:n, name:'Ajuste de papás', emoji:'🛠️', at:now()};
  if (level(p) > before) queued.push({type:'levelup', pid:p.id, lv:level(p)});
}

/* ---------- modales ---------- */
function modalHTML(){
  if (!modal) return '';
  let inner = '', mid = true;
  switch (modal.type){
    case 'start': {
      const p = cur(), t = modal.t, th = theme(p);
      inner = `<div class="giant">${t.emoji}</div><h2>${esc(t.name)}</h2>
        <p>Tienes <b>${t.minutes} min</b>. Si el cronómetro llega a cero, ${vel(th)} ${th.villain} crecerá, te ganará y perderás ${Math.ceil((shares()[t.id]||0)/2)} ⭐.</p>
        <p>Si terminas a tiempo, peleas contra ${vel(th)} y ganas <b>${shares()[t.id]} ⭐</b>.</p>
        <button class="btn ok big" data-a="run-start">▶️ ¡Empezar!</button>
        <button class="link" data-a="close">Ahora no</button>`;
      break;
    }
    case 'lost':
      inner = `<div class="giant" style="font-size:130px">${modal.th.villain}</div><h2>¡${vEl(modal.th)} te ganó!</h2>
        <p>Se acabó el tiempo de "${esc(modal.t.name)}". Pierdes ${modal.pen} ⭐. ¡Mañana lo vences!</p>
        <button class="btn" data-a="close">Ok</button>`;
      break;
    case 'pin':
      inner = `<div class="giant" style="font-size:60px">🔒</div><h2>Solo para papá o mamá</h2><p>Escribe el PIN (al inicio es 1234)</p>
        <input id="pin" type="password" inputmode="numeric" maxlength="8" style="width:100%;text-align:center;font-size:24px;letter-spacing:.3em">
        ${modal.err ? `<p class="warn">PIN incorrecto</p>` : ''}
        <div style="display:flex;gap:8px;margin-top:12px"><button class="btn grey small" style="flex:1" data-a="close">Cancelar</button><button class="btn small" style="flex:1" data-a="pin-ok">Entrar</button></div>`;
      break;
    case 'adjust': {
      const p = cur(); if (!p || !p.run){ modal = null; return ''; }
      const t = tasks().find(x => x.id === p.run.taskId), left = p.run.limit - (now() - p.run.start);
      inner = `<div class="giant" style="font-size:60px">⏱️</div><h2>Ajustar tiempo</h2>
        <p>${esc(t.name)} · tiempo total: <b>${mmss(p.run.limit)}</b> · quedan <b>${mmss(left)}</b></p>
        <div class="adj">${[-5,-1,1,5].map(m => `<button class="btn ${m < 0 ? 'grey' : 'ok'} small" data-a="adj-run" data-id="${m}">${m > 0 ? '+' : '−'}${Math.abs(m)} min</button>`).join('')}</div>
        <button class="btn small" style="width:100%" data-a="adj-save">Guardar ${Math.round(p.run.limit/60000)} min como tiempo fijo de "${esc(t.name)}"</button>
        ${modal.msg ? `<p class="good">${modal.msg}</p>` : ''}
        <button class="link" data-a="close">Listo</button>`;
      break;
    }
    case 'theme': {
      const p = cur();
      inner = `<h2>🎨 Elige tu mundo</h2><div class="themes">${Object.entries(THEMES).map(([k,t]) => `<button class="thm ${p.theme === k ? 'on' : ''}" style="background:${t.grad}" data-a="set-theme" data-id="${k}"><span>${t.icon}</span>${t.name}</button>`).join('')}</div>
        <button class="link" data-a="close">Cerrar</button>`;
      break;
    }
    case 'levelup': {
      const p = profiles().find(x => x.id === modal.pid); if (!p){ modal = null; return ''; }
      const un = Object.values(PARTS).flat().filter(o => o.l === modal.lv).map(o => o.n);
      inner = `${avatarSVG(p.av, 150)}<h2>¡${esc(p.name)} subió a nivel ${modal.lv}!</h2><p>Ahora es <b>${LEVELS[modal.lv-1].n}</b> y los enemigos son más rápidos ⚡</p>
        ${un.length ? `<p>🔓 Nuevas piezas para el avatar: ${un.join(', ')}</p>` : ''}
        <button class="btn ok" data-a="close">¡Genial!</button>`;
      break;
    }
    case 'parent': mid = false; inner = parentHTML(); break;
  }
  const still = modal.type === lastModalType ? 'still' : '';
  return `<div class="overlay ${mid ? 'mid' : ''} ${still}"><div class="modal ${mid ? 'center' : ''}">${inner}</div></div>`;
}

function parentHTML(){
  const conf = k => armed === k, sh = shares(), pend = pendingList(), n = dayN(), c = D.cloud;
  return `<div class="mhead"><h2>🔒 Panel de papás</h2><button class="icon" data-a="close">✖️</button></div>
  ${modal.msg ? `<p class="good">${modal.msg}</p>` : ''}

  <h4>✅ Misiones por aprobar (${pend.length})</h4>
  ${pend.length ? `<ul class="plist">${pend.map(({p,d,tid,x}) => `<li><span>${avatarSVG(p.av, 30)} <b>${esc(p.name)}</b>: ${x.emoji} ${esc(x.name)}
      <small>· ${niceDate(d)} · ${mmss(x.used)} de ${mmss(x.limit)} · +${x.pts}⭐</small></span>
      <button class="btn small ok" data-a="approve" data-id="${p.id}|${d}|${tid}">Aprobar</button>
      <button class="btn small grey" data-a="reject" data-id="${p.id}|${d}|${tid}">No la hizo</button></li>`).join('')}</ul>
    <div class="form"><button class="btn ok small" data-a="approve-all">Aprobar todas</button></div>` : '<p class="muted">No hay misiones pendientes.</p>'}

  <h4>📅 Semana: ${niceDate(cyc().start, {day:'numeric', month:'short'})} – ${niceDate(cycleEnd(), {day:'numeric', month:'short'})} · ${n < 1 ? 'empieza mañana' : n <= 7 ? `día ${n} de 7` : `terminó hace ${n - 7} ${n - 7 === 1 ? 'día' : 'días'}`}</h4>
  ${profiles().length ? profiles().map(p => { const rw = (cyc().rewards || {})[p.id], full = cycleDays().filter(d => dayFull(p, d)).length;
    return `<div class="weekbox"><div class="row" style="font-size:15px"><b>${esc(p.name)}</b><span>⭐ ${cyclePoints(p)} · 🔥 ${full}/7</span></div>
      ${rw ? `<p class="good">Premio: ${rw.emoji} ${esc(rw.name)}</p>` : `<div class="form"><select id="rw-${p.id}"><option value="">Elegir de la lista…</option>${S.cfg.rewards.slice().sort((a,b)=>a.cost-b.cost).map(r => `<option value="${r.id}">${r.emoji} ${esc(r.name)} (${r.cost}⭐)${cyclePoints(p) >= r.cost ? ' ✅' : ''}</option>`).join('')}</select>
      <input id="rc-${p.id}" placeholder="…o escriban otro premio"><button class="btn small ok" data-a="give" data-id="${p.id}">Dar premio</button></div>`}</div>`; }).join('') : '<p class="muted">Aún no hay héroes.</p>'}
  ${canReset() ? `<button class="btn small" style="width:100%" data-a="reset-week">${conf('week') ? 'Toca otra vez: nueva semana (los niveles se conservan)' : '🔁 Reiniciar: empezar nueva semana'}</button>`
    : `<p class="muted" style="font-size:13px">🔁 Podrán reiniciar la semana a partir del ${niceDate(cycleEnd(), {weekday:'long', day:'numeric', month:'short'})} (cada 7 días). Al reiniciar se conservan los niveles y el avatar.</p>`}
  ${S.cfg.history.length ? `<p class="muted" style="font-size:13px">Semanas anteriores: ${S.cfg.history.slice(0,4).map(h => `${niceDate(h.start, {day:'numeric', month:'short'})}–${niceDate(h.end, {day:'numeric', month:'short'})}`).join(' · ')}</p>` : ''}

  <h4>⏱️ Misiones: tiempo e importancia (el día suma 100 ⭐)</h4>
  <ul class="plist tlist">${tasks().map(t => `<li>
    <div class="trow"><span>${t.emoji} <b>${esc(t.name)}</b> <small>· ${perName(t.period)} · ${sh[t.id]} ⭐</small></span><button class="del" data-a="del-task" data-id="${t.id}">🗑️</button></div>
    <div class="trow">
      <div class="stepper"><button data-a="tmin" data-id="${t.id}|-5">−5</button><button data-a="tmin" data-id="${t.id}|-1">−</button><b>⏱️ ${t.minutes} min</b><button data-a="tmin" data-id="${t.id}|1">+</button><button data-a="tmin" data-id="${t.id}|5">+5</button></div>
      <select data-e="weight|${t.id}" title="Importancia">${[1,2,3].map(w => `<option value="${w}" ${t.weight == w ? 'selected' : ''}>${'★'.repeat(w)}</option>`).join('')}</select>
    </div></li>`).join('')}</ul>
  <div class="form">
    <input id="nt-e" class="emo" placeholder="⭐" maxlength="4"><input id="nt-n" placeholder="Nueva misión" maxlength="30">
    <select id="nt-p">${PERIODS.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</select>
    <input id="nt-m" class="num" type="number" min="1" max="180" value="10" title="Minutos">
    <select id="nt-w"><option value="1">★</option><option value="2">★★</option><option value="3">★★★</option></select>
    <button class="btn small" data-a="add-task">Agregar</button>
  </div>
  <p class="muted" style="font-size:13px">Si se acaba el tiempo, el monstruo quita la mitad de los puntos de esa misión. Durante una misión también pueden ajustar el tiempo con "🔒 Papás: ajustar tiempo".</p>

  <h4>🎯 Metas semanales (máximo 700 ⭐ por semana)</h4>
  <ul class="plist">${S.cfg.rewards.map(r => `<li><span>${r.emoji} ${esc(r.name)} <small>· ${r.cost}⭐</small></span><button class="del" data-a="del-rew" data-id="${r.id}">🗑️</button></li>`).join('')}</ul>
  <div class="form"><input id="nr-e" class="emo" placeholder="🎁" maxlength="4"><input id="nr-n" placeholder="Nuevo premio" maxlength="30">
    <input id="nr-c" class="num" type="number" min="1" max="700" value="400"><button class="btn small" data-a="add-rew">Agregar</button></div>

  <h4>🧒 Héroes</h4>
  <ul class="plist">${profiles().length ? profiles().map(p => `<li><span>${avatarSVG(p.av, 30)} ${esc(p.name)} <small>· Nivel ${level(p)}/7 · ${xp(p)}⭐ total</small></span>
    <button class="btn small ok" data-a="pts" data-id="${p.id}|10">+10</button><button class="btn small grey" data-a="pts" data-id="${p.id}|-10">−10</button>
    <button class="del" data-a="del-prof" data-id="${p.id}">${conf('prof'+p.id) ? '¿Seguro? 🗑️' : '🗑️'}</button></li>`).join('') : '<li><span>Aún no hay héroes</span></li>'}</ul>

  <h4>☁️ Nube (Supabase) — guarda el juego y los niveles</h4>
  <p class="muted" style="font-size:13px">${syncText()}. Usen el mismo código y contraseña de familia en todos los celulares (el del niño y el de los papás).</p>
  <div class="form cloudf">
    <input id="cl-url" placeholder="URL del proyecto (https://xxxx.supabase.co)" value="${esc(c.url)}">
    <input id="cl-key" placeholder="anon public key" value="${esc(c.key)}">
    <input id="cl-code" placeholder="Código de familia (ej. torres)" value="${esc(c.code)}" autocapitalize="none">
    <input id="cl-pass" type="password" placeholder="Contraseña de familia (mín. 6)" value="${esc(c.pass)}">
    <button class="btn small ok" data-a="cloud-save">Conectar y sincronizar</button>
    ${cloudOn() ? `<button class="btn small grey" data-a="cloud-now">Sincronizar ahora</button><button class="btn small grey" data-a="cloud-off">Desconectar este celular</button>` : ''}
  </div>

  <h4>⚙️ Ajustes</h4>
  <button class="toggle" data-a="toggle-sound"><span>Sonidos (este celular)</span><span>${D.sound ? '✅' : '⬜'}</span></button>
  <button class="toggle" data-a="toggle-voice"><span>Voz: avisos del monstruo y felicitaciones (este celular)</span><span>${D.voice ? '✅' : '⬜'}</span></button>
  <div class="form"><input id="new-pin" type="password" inputmode="numeric" maxlength="8" placeholder="Nuevo PIN de papás"><button class="btn small" data-a="set-pin">Cambiar PIN</button></div>
  <div style="margin-top:16px"><button class="btn small red" data-a="reset">${conf('reset') ? 'Toca otra vez para borrar TODO' : 'Borrar todo el juego'}</button></div>`;
}

/* ================= RENDER Y ACCIONES ================= */
function render(){
  const app = document.getElementById('app');
  if (view === 'home' && !cur()) view = 'profiles';
  const p = view === 'home' ? cur() : null;
  applyTheme(editor ? (THEMES[editor.theme] || THEMES.monstruos) : theme(p));
  if (game){ app.innerHTML = fightHTML(); return; }
  if (editor){ app.innerHTML = editorHTML(); return; }
  if (!modal && queued.length) modal = queued.shift();
  if (modal && modal.type === 'levelup' && !modal.played){ modal.played = 1; setTimeout(() => { sfx('lvl'); speak('¡Subiste de nivel!'); }, 200); }
  app.innerHTML = (p && p.run ? runHTML(p) : view === 'home' ? homeHTML() : profilesHTML()) + modalHTML();
  lastModalType = modal ? modal.type : null;
  keepAwake(!!(p && p.run));
  if (p && p.run) tickRun();
  if (modal && modal.type === 'pin'){ const i = document.getElementById('pin'); if (i) i.focus(); }
}

const val = id => (document.getElementById(id) || {}).value || '';
const openEditor = p => { editor = p ? {a:{...p.av}, pid:p.id, tab:'piel', theme:p.theme} : {a:defaultAvatar(), pid:null, name:'', theme:'monstruos', tab:'listos'}; };
const findP = id => profiles().find(x => x.id === id);

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id;
  if (!['del-prof','reset','run-cancel','reset-week'].includes(a)) armed = null;
  const p = cur();
  switch (a){
    case 'pick-profile': D.current = id; saveDevice(); view = 'home'; tab = 'misiones'; break;
    case 'go-profiles': view = 'profiles'; break;
    case 'new-profile': openEditor(null); break;
    case 'edit-avatar': openEditor(p); break;
    case 'ed-tab': editor.tab = id; break;
    case 'ed-theme': editor.theme = id; break;
    case 'ed-rand': editor.a = randomAvatar(editor.pid ? level(findP(editor.pid)) : 1); sfx('pop'); break;
    case 'ed-set': {
      const k = id.slice(0, id.indexOf('|')), v = id.slice(id.indexOf('|')+1);
      const lv = editor.pid ? level(findP(editor.pid)) : 1, part = PARTS[k] && PARTS[k].find(o => o.id === v);
      if (part && part.l > lv){ editor.err = `🔒 Se desbloquea en el nivel ${part.l} (${LEVELS[part.l-1].n})`; sfx('bad'); break; }
      editor.err = null; editor.a[k] = v; sfx('pop'); break;
    }
    case 'ed-preset': editor.a = {...PRESETS[+id].a}; editor.err = null; sfx('pop'); break;
    case 'ed-cancel': editor = null; break;
    case 'ed-save': {
      if (editor.pid){ const q = findP(editor.pid); q.av = editor.a; touchP(q); editor = null; save(); sfx('ok'); break; }
      const name = (editor.name || '').trim();
      if (!name){ editor.err = 'Escribe tu nombre arriba ☝️'; break; }
      const np = {id:uid(), name, av:editor.a, theme:editor.theme, log:{}, run:null, at:now(), created:todayStr()};
      S.profiles.push(np); D.current = np.id; saveDevice(); view = 'home'; tab = 'misiones'; editor = null; save();
      speak('¡Hola ' + name + '! Vamos a cumplir misiones'); break;
    }
    case 'pick-theme': modal = {type:'theme'}; break;
    case 'set-theme': p.theme = id; touchP(p); save(); modal = null; sfx('ok'); break;
    case 'tab': tab = id; break;
    case 'task': {
      const st = status(p, id);
      if (st){ flash(st.s === 'ok' ? '✅ ¡Ya la hiciste!' : st.s === 'pending' ? '⏳ Esperando aprobación' : '👹 Mañana lo vences'); return; }
      const t = tasks().find(x => x.id === id); modal = {type:'start', t}; speak(t.name + '. Tienes ' + t.minutes + ' minutos'); break;
    }
    case 'run-start': {
      const t = modal.t; p.run = {taskId:t.id, start:now(), limit:t.minutes*60000}; touchP(p); modal = null; save(); sfx('ok');
      speak('¡Empieza! Tienes ' + t.minutes + ' minutos'); break;
    }
    case 'run-done': {
      if (!p.run) break;
      const t = tasks().find(x => x.id === p.run.taskId), used = now() - p.run.start, limit = p.run.limit;
      p.run = null; touchP(p); save(); keepAwake(false); return startFight(t, used, limit);
    }
    case 'run-cancel':
      if (armed !== 'cancel'){ armed = 'cancel'; break; }
      armed = null; p.run = null; touchP(p); save(); break;
    case 'adjust': modal = {type:'pin', next:'adjust'}; break;
    case 'adj-run': {
      if (!p.run) break;
      const m = +id, elapsed = now() - p.run.start;
      p.run.limit = Math.max(elapsed + 60000, p.run.limit + m*60000); touchP(p); save();
      modal.msg = `Tiempo ${m > 0 ? 'aumentado' : 'reducido'} ✅`; break;
    }
    case 'adj-save': {
      if (!p.run) break;
      const t = tasks().find(x => x.id === p.run.taskId); t.minutes = Math.max(1, Math.round(p.run.limit/60000)); touchCfg(); save();
      modal.msg = `"${t.name}" ahora dura ${t.minutes} min ✅`; break;
    }
    case 'say': { const t = tasks().find(k => k.id === id); if (t) speak(t.name + '. Tienes ' + t.minutes + ' minutos', true); return; }
    case 'g-exit': game = null; break;
    case 'parent': modal = {type:'pin', next:'parent'}; break;
    case 'pin-ok': modal = val('pin') === S.cfg.pin ? {type:modal.next || 'parent'} : {type:'pin', next:modal.next, err:true}; break;
    case 'close': modal = null; break;
    case 'approve': { const [pid,d,tid] = id.split('|'); approve(pid, d, tid); modal.msg = 'Misión aprobada ✅'; save(); sfx('ok'); break; }
    case 'approve-all': pendingList().forEach(({p:q,d,tid}) => approve(q.id, d, tid)); modal.msg = 'Todas aprobadas ✅'; save(); sfx('ok'); break;
    case 'reject': { const [pid,d,tid] = id.split('|'); reject(pid, d, tid); modal.msg = 'Misión regresada: el niño puede volver a intentarla'; save(); break; }
    case 'give': {
      const q = findP(id); if (!q) return;
      const r = S.cfg.rewards.find(k => k.id === val('rw-'+id)), custom = val('rc-'+id).trim();
      const reward = custom ? {emoji:'🎁', name:custom} : r ? {emoji:r.emoji, name:r.name} : null;
      if (!reward){ flash('Elijan o escriban un premio'); return; }
      cyc().rewards = cyc().rewards || {}; cyc().rewards[id] = {...reward, date:todayStr()}; touchCfg();
      modal.msg = `Premio para ${q.name}: ${reward.emoji} ${reward.name} ✅`; save(); break;
    }
    case 'reset-week':
      if (!canReset()) break;
      if (armed !== 'week'){ armed = 'week'; break; }
      armed = null; resetCycle(); save(); modal.msg = `Nueva semana: ${niceDate(cyc().start, {day:'numeric', month:'short'})} – ${niceDate(cycleEnd(), {day:'numeric', month:'short'})} ✅`; break;
    case 'tmin': {
      const [tid, m] = id.split('|'), t = tasks().find(x => x.id === tid); if (!t) break;
      t.minutes = Math.max(1, Math.min(180, t.minutes + +m)); touchCfg(); save(); modal.msg = null; break;
    }
    case 'add-task': {
      const n = val('nt-n').trim(); if (!n) return;
      tasks().push({id:uid(), emoji:val('nt-e').trim() || '⭐', name:n, period:val('nt-p') || 'manana',
        minutes:Math.max(1, Math.min(180, parseInt(val('nt-m')) || 10)), weight:parseInt(val('nt-w')) || 1});
      touchCfg(); modal.msg = 'Misión agregada ✅ (los 100 ⭐ se repartieron de nuevo)'; save(); break;
    }
    case 'del-task': S.cfg.tasks = tasks().filter(t => t.id !== id); touchCfg(); save(); break;
    case 'add-rew': {
      const n = val('nr-n').trim(); if (!n) return;
      S.cfg.rewards.push({id:uid(), emoji:val('nr-e').trim() || '🎁', name:n, cost:Math.max(1, Math.min(700, parseInt(val('nr-c')) || 400))});
      touchCfg(); modal.msg = 'Meta agregada ✅'; save(); break;
    }
    case 'del-rew': S.cfg.rewards = S.cfg.rewards.filter(r => r.id !== id); touchCfg(); save(); break;
    case 'pts': { const [pid, n] = id.split('|'), q = findP(pid); if (q){ adjustPoints(q, +n); save(); } break; }
    case 'del-prof':
      if (armed !== 'prof'+id){ armed = 'prof'+id; break; }
      armed = null; { const q = findP(id); if (q){ q.deleted = true; touchP(q); } } if (D.current === id){ D.current = null; saveDevice(); view = 'profiles'; } save(); break;
    case 'toggle-sound': D.sound = !D.sound; saveDevice(); break;
    case 'toggle-voice': D.voice = !D.voice; saveDevice(); break;
    case 'set-pin': { const np = val('new-pin').trim(); modal.msg = np.length >= 4 ? (S.cfg.pin = np, touchCfg(), save(), 'PIN actualizado ✅') : 'El PIN debe tener al menos 4 números'; break; }
    case 'cloud-save': {
      const c = {url:val('cl-url').trim(), key:val('cl-key').trim(), code:val('cl-code').trim().toLowerCase(), pass:val('cl-pass')};
      if (!/^https:\/\/.+/.test(c.url) || !c.key || c.code.length < 3 || c.pass.length < 6){ modal.msg = '⚠️ Revisen: URL https, anon key, código (mín. 3) y contraseña (mín. 6)'; break; }
      D.cloud = c; saveDevice(); modal.msg = 'Conectando…'; render();
      sync(true).then(() => { if (modal && modal.type === 'parent'){ modal.msg = syncMsg || '☁️ ¡Conectado! El juego se guarda en la nube'; render(); } });
      return;
    }
    case 'cloud-now': sync(true); return;
    case 'cloud-off': D.cloud = {url:D.cloud.url, key:D.cloud.key, code:'', pass:''}; saveDevice(); modal.msg = 'Este celular ya no sincroniza'; break;
    case 'reset':
      if (armed !== 'reset'){ armed = 'reset'; break; }
      armed = null; S = defaults(); touchCfg(); D.current = null; saveDevice(); view = 'profiles'; modal = null; save(); break;
  }
  render();
});

document.addEventListener('input', e => { if (e.target.id === 'ed-name' && editor) editor.name = e.target.value; });
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.e; if (!k) return;
  const [field, id] = k.split('|'), t = tasks().find(x => x.id === id); if (!t) return;
  t[field] = Math.max(1, Math.min(3, parseInt(e.target.value) || 1)); touchCfg();
  modal.msg = 'Cambios guardados ✅'; save(); render();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && modal && modal.type === 'pin'){ modal = val('pin') === S.cfg.pin ? {type:modal.next || 'parent'} : {type:'pin', next:modal.next, err:true}; render(); }
});

// Cronómetro: sigue corriendo aunque se bloquee la pantalla o se cierre la app
setInterval(() => { tickFight(); tickRun(); }, 250);
let lastDay = todayStr();
setInterval(() => { if (todayStr() !== lastDay){ lastDay = todayStr(); if (!modal && !game && !editor) render(); } }, 60000);
setInterval(() => { if (!document.hidden) sync(); }, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden){ sync(); if (!modal && !game && !editor) render(); } });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
render();
sync();
