/* =====================================================================
   RUNIX v5 — juego de hábitos para niños
   · Avatar por bloques creado desde cero (piezas que se desbloquean por nivel)
   · 7 niveles. Cada misión la aprueba papá o mamá antes de sumar monedas
   · Cada misión tiene tiempo (lo ponen los papás) y cronómetro: si se acaba,
     el monstruo crece, gana y quita monedas. Los papás pueden ajustar el tiempo.
   · El día completo vale 100 monedas repartidas entre las misiones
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
/* Partículas de cada mundo (flotan en el fondo) */
const FX = {jurasico:['🍃','🌿','🦋'], carreras:['💨','⭐','🏁'], monstruos:['✨','🌙','⭐'], zombies:['🦇','🌫️','💀'],
            princesas:['✨','💖','👑'], unicornios:['☁️','⭐','🌈'], sirenas:['🫧','🐠','🫧']};
/* Lo que el villano le lanza al avatar en cada mundo */
const PROJ = {jurasico:['🪨','🦴','🥥'], carreras:['🛞','🚧','🔩'], monstruos:['🔥','👻','💀'], zombies:['🧠','🦴','🥫'],
              princesas:['🍎','🧪','🕸️'], unicornios:['⚡','💧','🌀'], sirenas:['🐡','🦀','🪼']};
const themeKey = th => Object.keys(THEMES).find(k => THEMES[k] === th) || 'monstruos';
/* Paisaje vectorial por capas (montañas, olas, colinas): se ve nítido en cualquier pantalla */
function landscape(th){
  return `<svg class="land" viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 92 Q50 52 110 84 T230 70 T330 76 T400 62 V160 H0Z" fill="${th.pri}" opacity=".16"/>
    <path d="M0 118 Q70 84 150 112 T300 100 T400 104 V160 H0Z" fill="${th.pri}" opacity=".26"/>
    <path d="M0 140 Q90 118 190 136 T400 128 V160 H0Z" fill="${th.dark}" opacity=".34"/></svg>`;
}
function particles(th, n = 12){
  const fx = FX[themeKey(th)] || ['✨'];
  return Array.from({length:n}, (_, i) => `<span class="pt" style="left:${(i*37 + 7) % 100}%;animation-delay:${-((i*1.9) % 14).toFixed(1)}s;animation-duration:${11 + (i*7) % 9}s;font-size:${14 + (i*5) % 18}px">${fx[i % fx.length]}</span>`).join('');
}
const sceneBG = th => `<div class="scenebg">${landscape(th)}${particles(th)}</div>`;
let bgKey = '';
function paintBG(th){
  const k = themeKey(th); if (k === bgKey) return; bgKey = k;
  const bg = document.getElementById('bg'); if (bg) bg.innerHTML = landscape(th) + particles(th, 10);
}

/* "El T-Rex" / "La Bruja": artículo correcto para cada villano */
const vEl = th => (th.art === 'la' ? 'La ' : 'El ') + th.vn;
const vel = th => (th.art === 'la' ? 'la ' : 'el ') + th.vn;
const vAl = th => (th.art === 'la' ? 'a la ' : 'al ') + th.vn;
/* Moneda dorada (vectorial, se ve igual en todos los celulares). Los degradados #rxGold* están en index.html */
const COIN = `<svg class="coin" viewBox="0 0 24 24" aria-label="monedas"><circle cx="12" cy="12.6" r="11" fill="#B7791F"/><circle cx="12" cy="11.6" r="11" fill="url(#rxGoldA)"/>
  <circle cx="12" cy="11.6" r="7.9" fill="url(#rxGoldB)" stroke="#FFF6C9" stroke-opacity=".75" stroke-width="1.2"/>
  <path d="M12 6.6 L13.4 10 L17 10.2 L14.2 12.4 L15.2 15.9 L12 13.9 L8.8 15.9 L9.8 12.4 L7 10.2 L10.6 10 Z" fill="#FFF3B0" stroke="#C98A12" stroke-width=".6"/>
  <ellipse cx="8.2" cy="6.4" rx="3.2" ry="1.6" fill="#fff" opacity=".55" transform="rotate(-30 8.2 6.4)"/></svg>`;

/* Cofre del tesoro: se ve más lleno mientras más monedas hay (fill 0..1). Degradados #rxWood/#rxLid en index.html */
function chestSVG(size = 120, fill = 0, id = ''){
  const f = Math.max(0, Math.min(1, fill)), h = f > 0 ? 6 + f * 20 : 0, top = 44 - h;
  let coins = '';
  if (f > 0){
    const n = Math.round(3 + f * 9);
    for (let i = 0; i < n; i++){
      const x = 24 + ((i * 37) % 72), y = top + 4 + ((i * 13) % Math.max(4, h - 2)), r = 6 + (i % 3);
      coins += `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#rxGoldA)" stroke="#B7791F" stroke-width="1"/><circle r="${r * .62}" fill="none" stroke="#FFF6C9" stroke-opacity=".7" stroke-width=".9"/></g>`;
    }
  }
  return `<svg class="chestsvg" ${id ? `id="${id}"` : ''} viewBox="0 0 120 100" width="${size}" height="${Math.round(size * 100 / 120)}" aria-hidden="true">
    ${f > .3 ? `<circle cx="60" cy="40" r="${30 + f * 22}" fill="#FFE066" opacity=".35" class="chestglow"/>` : ''}
    <path d="M16 44 L22 12 Q60 0 98 12 L104 44 Z" fill="url(#rxLid)" stroke="#5C3A12" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M28 40 L32 11 M88 40 L84 11" stroke="#E8A400" stroke-width="5" stroke-linecap="round"/>
    <path d="M20 44 L100 44" stroke="#5C3A12" stroke-width="2"/>
    ${f > 0 ? `<path d="M16 46 Q30 ${top - 4} 60 ${top - 2} Q90 ${top - 4} 104 46 Z" fill="url(#rxGoldA)" stroke="#B7791F" stroke-width="1.5"/>` : `<rect x="16" y="42" width="88" height="6" fill="#3A220A"/>`}
    ${coins}
    <rect x="12" y="44" width="96" height="48" rx="6" fill="url(#rxWood)" stroke="#5C3A12" stroke-width="2.5"/>
    <path d="M14 62 H106 M14 78 H106" stroke="#5C3A12" stroke-opacity=".35" stroke-width="1.5"/>
    <rect x="12" y="44" width="96" height="8" rx="3" fill="url(#rxGoldA)" stroke="#B7791F" stroke-width="1.2"/>
    <rect x="28" y="44" width="7" height="48" fill="url(#rxGoldA)" stroke="#B7791F" stroke-width="1"/><rect x="85" y="44" width="7" height="48" fill="url(#rxGoldA)" stroke="#B7791F" stroke-width="1"/>
    <rect x="50" y="52" width="20" height="22" rx="4" fill="url(#rxGoldA)" stroke="#8A5A00" stroke-width="1.5"/>
    <circle cx="60" cy="61" r="3" fill="#5C3A12"/><path d="M60 62 L60 69" stroke="#5C3A12" stroke-width="2.6" stroke-linecap="round"/>
    ${f > .2 ? `<g class="sparkles" fill="#fff"><path d="M30 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/><path d="M92 26 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z"/><path d="M62 ${top - 10} l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z"/></g>` : ''}
  </svg>`;
}
const chestFill = coins => Math.min(1, coins / 700);

/* 4 niveles por medallas: se sube cada vez que junta el MÁXIMO de monedas de una semana */
const LEVELS = [
  {n:'Bronce',  icon:'🥉', c1:'#E3A869', c2:'#A0522D'},
  {n:'Plata',   icon:'🥈', c1:'#F1F3F5', c2:'#868E96'},
  {n:'Oro',     icon:'🥇', c1:'#FFE066', c2:'#E8A400'},
  {n:'Platino', icon:'💎', c1:'#E3FAFC', c2:'#5F8FA3'}
];
const medal = lv => LEVELS[Math.max(0, Math.min(LEVELS.length, lv) - 1)];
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
/* Logo Runix: cubo tipo Rubik (cuadrícula 3×3). Mismos cuadros blancos con símbolo en degradado:
   X arriba a la izquierda · + en el centro · reloj de manecillas abajo a la derecha */
const CUBE = ['X', '#22D3C5', '#FF4D9D', '#FBBF24', 'PLUS', '#34D399', '#38BDF8', '#FF7A59', 'CLOCK'];
const CUBE_GRAD = {X:['#FF4D9D','#8B5CF6'], PLUS:['#8B5CF6','#38BDF8'], CLOCK:['#FF7A59','#FBBF24']};
let cubeSeq = 0;
function cubeSVG(size = 64){
  const id = 'cb' + (++cubeSeq), T = 27, G = 4, O = 6.5;
  const grads = Object.entries(CUBE_GRAD).map(([k, [a, b]]) => `<linearGradient id="${id}${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('');
  const tiles = CUBE.map((c, k) => {
    const x = O + (k % 3) * (T + G), y = O + Math.floor(k / 3) * (T + G), cx = x + T/2, cy = y + T/2, g = `url(#${id}${c})`;
    const shade = `<rect x="${x}" y="${y}" width="${T}" height="${T}" rx="6" fill="url(#${id}s)"/>`;
    if (c === 'X') return `<rect x="${x}" y="${y}" width="${T}" height="${T}" rx="6" fill="#FFFFFF"/>
      <path d="M${x+7.5} ${y+7.5} L${x+T-7.5} ${y+T-7.5} M${x+T-7.5} ${y+7.5} L${x+7.5} ${y+T-7.5}" stroke="${g}" stroke-width="6.5" stroke-linecap="round"/>${shade}`;
    if (c === 'PLUS') return `<rect x="${x}" y="${y}" width="${T}" height="${T}" rx="6" fill="#FFFFFF"/>
      <path d="M${cx} ${y+6.5} V${y+T-6.5} M${x+6.5} ${cy} H${x+T-6.5}" stroke="${g}" stroke-width="6.5" stroke-linecap="round"/>${shade}`;
    if (c === 'CLOCK') return `<rect x="${x}" y="${y}" width="${T}" height="${T}" rx="6" fill="#FFFFFF"/>
      <circle cx="${cx}" cy="${cy}" r="9.6" fill="none" stroke="${g}" stroke-width="3.6"/>
      <path d="M${cx} ${cy} V${cy-6.2} M${cx} ${cy} L${cx+4.6} ${cy+2.6}" stroke="${g}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="1.7" fill="#FF7A59"/>${shade}`;
    return `<rect x="${x}" y="${y}" width="${T}" height="${T}" rx="6" fill="${c}"/>${shade}
      <rect x="${x+4}" y="${y+3.5}" width="${T-8}" height="5" rx="2.5" fill="#fff" opacity=".35"/>`;
  }).join('');
  return `<svg class="cube" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><defs>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>${grads}</defs>
    <rect x="1" y="3" width="98" height="98" rx="18" fill="#120C2E" opacity=".25"/><rect x="1" y="1" width="98" height="98" rx="18" fill="#1E1B3A"/>${tiles}</svg>`;
}
const LOGO = (big) => `<div class="logo ${big ? 'big' : ''}" aria-label="Runix">${cubeSVG(big ? 64 : 44)}<div class="letters">${'RUNIX'.split('').map((c,i) => `<span style="--i:${i}">${c}</span>`).join('')}</div></div>`;
Object.values(PARTS).forEach(list => list.forEach(o => { o.l = {1:1, 2:2, 3:2, 4:3, 5:3, 6:4, 7:4}[o.l] || o.l; }));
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
/* Poderes (gadgets): 2 al empezar y 2 más en cada nivel. Gratis: solo se ganan subiendo de nivel.
   En cada misión se puede usar cada poder una vez. Son para divertirse: no cambian las monedas. */
const GADGETS = [
  {id:'escudo',  l:1, i:'🛡️', n:'Escudo',            d:'Todo lo que te lancen rebota', ms:8000},
  {id:'turbo',   l:1, i:'👟', n:'Tenis turbo',       d:'Corres tan rápido que el villano se queda atrás', ms:7000},
  {id:'hielo',   l:2, i:'❄️', n:'Rayo congelador',   d:'Congela al villano: no puede lanzar nada', ms:8000},
  {id:'iman',    l:2, i:'🧲', n:'Imán',              d:'Atrapa lo que te lanzan y lo vuelve brillitos', ms:8000},
  {id:'jet',     l:3, i:'🚀', n:'Jetpack',           d:'Vuelas por encima de todo', ms:8000},
  {id:'burbuja', l:3, i:'🫧', n:'Burbuja encogedora', d:'Encierra al villano y lo hace chiquito', ms:8000},
  {id:'rayo',    l:4, i:'⚡', n:'Súper rayo',        d:'Un rayo de luz marea al villano', ms:7000},
  {id:'mascota', l:4, i:'🐲', n:'Dragoncito',        d:'Tu mascota te acompaña y te cuida', ms:10000}
];
/* Transformaciones: una nueva en cada nivel desde Plata. También gratis. */
const FORMS = [
  {id:'',        l:1, i:'🧒', n:'Normal',             d:'Tu avatar de siempre'},
  {id:'robot',   l:2, i:'🤖', n:'Robot',              d:'Armadura de metal con antena'},
  {id:'heroe',   l:3, i:'🦸', n:'Súper héroe',        d:'Capa, antifaz y rayo en el pecho'},
  {id:'cristal', l:4, i:'💎', n:'Guerrero de cristal', d:'Corona, alas y brillo de diamante'}
];
const gadgetsFor = lv => GADGETS.filter(g => g.l <= lv);
const formOk = (f, lv) => { const F = FORMS.find(x => x.id === (f || '')); return F && F.l <= lv; };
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
  const ALL = [1,2,3,4,5,6,7], LV = [1,2,3,4,5];
  const T = (e,n,time,min,w,days = ALL) => ({id:uid(), emoji:e, name:n, time, days, minutes:min, weight:w, who:[]});
  const R = (e,n,c) => ({id:uid(), emoji:e, name:n, cost:c, who:[]});
  return {
    cfg:{
      cfgAt:0, pin:'1234',
      tasks:[
        T('🛏️','Tender la cama','07:00',5,1), T('🚿','Bañarse','07:10',15,2), T('👕','Cambiarse de ropa','07:30',7,1),
        T('🥣','Desayunar','07:40',20,1), T('🪥','Lavarse los dientes','08:00',3,1),
        T('🍽️','Comer','14:30',30,1), T('📚','Hacer la tarea','16:00',40,3,LV), T('🧸','Recoger juguetes','18:00',10,1),
        T('🍲','Cenar','19:30',25,1), T('🪥','Lavarse los dientes','20:00',3,1), T('🌙','Ponerse la pijama','20:15',5,1), T('🎒','Preparar la mochila','20:30',5,1,[7,1,2,3,4])
      ],
      rewards:[R('📺','Tarde de caricaturas',200), R('🍦','Un helado',350), R('🏞️','Salida al parque',500), R('🎬','Noche de película',600), R('🧸','Juguete sorpresa',680),
               R('🎮','Videojuego nuevo',1500), R('🚲','Bicicleta',2500), R('🎢','Día en parque de diversiones',3000)],
      cycle:{start:todayStr(), rewards:{}},
      history:[]
    },
    profiles:[], updatedAt:0
  };
}
function loadJSON(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }
let S = loadJSON(KEY); if (!S || !S.cfg) S = defaults();
const CONF = window.RUNIX_CONFIG || window.RUNKI_CONFIG || window.HEROES_CONFIG || {};
let D = Object.assign({current:null, sound:true, voice:true, server:{url:'', key:''}, skipAuth:false, lastSync:0}, loadJSON(DKEY) || {});
delete D.cloud;   // versión anterior (código de familia): ya no se usa
const serverUrl = () => (CONF.supabaseUrl || D.server.url || '').trim();
const serverKey = () => (CONF.supabaseAnonKey || D.server.key || '').trim();

/* Migración: tareas de versiones anteriores (mañana/tarde/noche) → hora y días */
function migrate(){
  const def = {manana:'07:00', tarde:'15:00', noche:'20:00'};
  (S.cfg.tasks || []).forEach(t => {
    if (!t.time) t.time = def[t.period] || '08:00';
    if (!Array.isArray(t.days) || !t.days.length) t.days = [1,2,3,4,5,6,7];
    if (!Array.isArray(t.who)) t.who = [];
    delete t.period;
  });
  (S.cfg.rewards || []).forEach(r => { if (!Array.isArray(r.who)) r.who = []; });
  (S.profiles || []).forEach(p => Object.values(p.log || {}).forEach(l => Object.values(l).forEach(x => { if (x.s === 'reqprize'){ x.s = 'redeem'; x.delivered = false; } })));
}
migrate();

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
const DAYS_ES = ['L','M','M','J','V','S','D'];
const DAYS_LONG = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const wdOf = d => ((parse(d).getDay() + 6) % 7) + 1;                     // 1 = lunes … 7 = domingo
const minOf = hhmm => { const [h, m] = (hhmm || '00:00').split(':').map(Number); return h*60 + m; };
const periodOf = t => { const h = minOf(t.time) / 60; return h < 12 ? 'manana' : h < 19 ? 'tarde' : 'noche'; };
const forKid = (t, p) => !p || !t.who || !t.who.length || t.who.includes(p.id);
/* tareas que le tocan a un hijo en una fecha, ordenadas por hora */
const tasksFor = (d = todayStr(), p = null) => tasks().filter(t => t.days.includes(wdOf(d)) && forKid(t, p)).sort((a,b) => minOf(a.time) - minOf(b.time));
const daysText = days => { const k = [...days].sort().join(''); return k === '1234567' ? 'Todos los días' : k === '12345' ? 'Lunes a viernes' : k === '67' ? 'Fin de semana' : [...days].sort().map(d => DAYS_ES[d-1]).join(' '); };
const nowMin = () => { const n = new Date(); return n.getHours()*60 + n.getMinutes(); };

/* registro: p.log[fecha][clave] = {s:'pending'|'ok'|'lost'|'rejected', pts, name, emoji, at, ...} */
const dayLog = (p, d = todayStr()) => { p.log = p.log || {}; return p.log[d] = p.log[d] || {}; };
const status = (p, tid, d = todayStr()) => { const x = ((p.log || {})[d] || {})[tid]; return x && x.s !== 'rejected' ? x : null; };
const counts = x => x && (x.s === 'ok' || x.s === 'lost');
function pointsBetween(p, from, to){
  let n = 0; Object.entries(p.log || {}).forEach(([d, l]) => { if (d >= from && (!to || d <= to)) Object.values(l).forEach(x => { if (counts(x)) n += x.pts; }); });
  return Math.max(0, n);
}
const xp = p => pointsBetween(p, '0000-00-00');
/* máximo de la semana para ESE niño = 100 monedas × días con tareas */
const weekMaxFor = (p, start) => [...Array(7)].reduce((a, _, i) => a + (tasksFor(addDays(start, i), p).length ? 100 : 0), 0);
const weekCycles = () => [{start:cyc().start, end:null}].concat((S.cfg.history || []).map(h => ({start:h.start, end:h.end})));
const fullWeek = (p, w) => { const mx = weekMaxFor(p, w.start); return mx > 0 && pointsBetween(p, w.start, w.end || addDays(w.start, 6)) >= mx; };
const perfectWeeks = p => weekCycles().filter(w => fullWeek(p, w)).length;
const level = p => Math.min(LEVELS.length, 1 + perfectWeeks(p));
const dayPoints = (p, d = todayStr()) => Object.entries((p.log || {})[d] || {}).filter(([k, x]) => counts(x) && !k.startsWith('adj-')).reduce((a, [, x]) => a + x.pts, 0);   // monedas de misiones del día (sin ajustes de papás)
const dayFull = (p, d) => { const ts = tasksFor(d, p); return ts.length > 0 && ts.every(t => (status(p, t.id, d) || {}).s === 'ok'); };
const freeDay = (p, d) => tasksFor(d, p).length === 0;
function streak(p){
  let d = todayStr(), n = 0, guard = 0;
  if (!dayFull(p, d)) d = addDays(d, -1);
  while (guard++ < 400){ if (freeDay(p, d)){ d = addDays(d, -1); continue; } if (!dayFull(p, d)) break; n++; d = addDays(d, -1); }
  return n;
}
/* Cada día vale 100 monedas, repartidos entre las tareas que le tocan a ese hijo ese día */
function shares(p = cur(), d = todayStr()){
  const ts = tasksFor(d, p);
  const W = ts.reduce((a,t) => a + (t.weight || 1), 0), out = {}; if (!W) return out;
  const raw = ts.map(t => ({id:t.id, v:100 * (t.weight || 1) / W}));
  let sum = 0; raw.forEach(r => { out[r.id] = Math.floor(r.v); sum += out[r.id]; });
  raw.slice().sort((a,b) => (b.v % 1) - (a.v % 1)).slice(0, 100 - sum).forEach(r => out[r.id]++);
  return out;
}

/* ---------- premios y cofre ----------
   · Cada moneda aprobada entra al cofre del niño y se queda ahí semana tras semana.
   · Cuando el niño cambia monedas por un premio, salen del cofre (registro "redeem").
   · Las monedas que no se usan se siguen juntando para premios grandes (más de 700 🪙 = más de una semana).
   · El nivel no baja al canjear: se calcula con todas las monedas ganadas. */
const WEEK_MAX = 700;
const allEntries = p => Object.entries(p.log || {}).flatMap(([d, l]) => Object.entries(l).map(([k, x]) => ({d, k, x})));
const spent = p => allEntries(p).filter(e => e.x.s === 'redeem').reduce((a, e) => a + (e.x.cost || 0), 0);
const toDeliver = p => allEntries(p).filter(e => e.x.s === 'redeem' && e.x.delivered === false);   // canjeados, falta que se los den
const wallet = p => Math.max(0, xp(p) - spent(p));                 // monedas en el cofre
const pendingCoins = p => allEntries(p).filter(e => e.x.s === 'pending').reduce((a, e) => a + (e.x.pts || 0), 0);
const available = p => wallet(p);
const rewardsFor = p => S.cfg.rewards.filter(r => forKid(r, p)).sort((a, b) => a.cost - b.cost);
const redeemed = p => allEntries(p).filter(e => e.x.s === 'redeem' && e.x.delivered !== false).sort((a, b) => (b.x.at || 0) - (a.x.at || 0));
function weeklyAvg(p){      // monedas por semana que suele juntar (últimas 4 semanas; mínimo realista para no prometer de más)
  const from = addDays(todayStr(), -27), days = Math.min(28, Math.max(7, diffDays(p.created || from, todayStr()) + 1));
  return Math.max(100, Math.round(pointsBetween(p, from) / days * 7));
}
const weeksFor = (p, need) => Math.max(1, Math.ceil(need / weeklyAvg(p)));
const plural = (n, a, b) => n === 1 ? a : b;
function spendCoins(p, r){       // el niño cambia monedas por un premio: se descuentan ya y queda "por entregar"
  dayLog(p)['red-' + uid()] = {s:'redeem', delivered:false, rewardId:r.id, name:r.name, emoji:r.emoji, cost:r.cost, at:now(), date:todayStr()};
}
function deliverPrize(p, r, fromReq){
  if (fromReq){ fromReq.delivered = true; fromReq.at = now(); fromReq.dateDelivered = todayStr(); }
  else dayLog(p)['red-' + uid()] = {s:'redeem', delivered:true, rewardId:r.id || null, name:r.name, emoji:r.emoji, cost:r.cost, at:now(), date:todayStr()};
  cyc().rewards = cyc().rewards || {}; cyc().rewards[p.id] = {emoji:r.emoji, name:r.name, date:todayStr()}; touchCfg();
}
let lastDel = null;   // para "Deshacer"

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
let svgSeq = 0;
function avatarSVG(a, h = 120){
  a = a || defaultAvatar();
  const form = a.form || '';
  if (form === 'robot') a = {...a, skin:'#CED4DA', face:'robot', hair:'casco', hairC:'#868E96', shirt:'#495057', print:'⚙️', pants:'#343A40', bottom:'pantalon', shoes:'#212529', extra:'none'};
  if (form === 'heroe') a = {...a, shirt:'#1C7ED6', print:'⚡', pants:'#1C7ED6', bottom:'pantalon', shoes:'#E03131', extra:'capa', extraC:'#E03131', face:['robot','lentes'].includes(a.face) ? 'valiente' : a.face};
  if (form === 'cristal') a = {...a, shirt:'#74C0FC', print:'💎', pants:'#4DABF7', bottom:a.bottom === 'falda' || a.bottom === 'vestido' ? a.bottom : 'pantalon', shoes:'#E3FAFC', hair:'corona', extra:'alas', face:a.face === 'robot' ? 'feliz' : a.face};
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
  if (form === 'robot'){ hairF += `<path d="M50 5 V1" stroke="#495057" stroke-width="2.5"/><circle cx="50" cy="2.5" r="2.6" fill="#FF4D9D"/>`; front += `<circle cx="20.5" cy="70" r="2" fill="#868E96"/><circle cx="79.5" cy="70" r="2" fill="#868E96"/><rect x="40" y="56" width="20" height="5" rx="2.5" fill="#22D3EE" opacity=".9"/>`; }
  if (form === 'heroe') face = `<rect x="34" y="24" width="32" height="11" rx="5.5" fill="#E03131" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/><circle cx="42" cy="29.5" r="3.6" fill="#fff"/><circle cx="58" cy="29.5" r="3.6" fill="#fff"/><circle cx="42" cy="30" r="2.2" fill="#222"/><circle cx="58" cy="30" r="2.2" fill="#222"/><path d="M42 39 Q50 46 58 39" stroke="#222" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  if (form === 'cristal') back = `<ellipse cx="50" cy="66" rx="49" ry="62" fill="#A5D8FF" opacity=".35"/><text x="10" y="22" font-size="11">✨</text><text x="84" y="46" font-size="10">✨</text>` + back;
  const gid = 'rk' + (++svgSeq), L = `fill="url(#${gid})"`;
  // luz de arriba y sombra abajo en cada bloque: se ve como un muñeco 3D, nítido en cualquier resolución (es vectorial)
  const shade = (x, y, w, hh, rx = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx}" ${L}/>`;
  const shine = !['robot','lentes','chapitas'].includes(a.face) ? `<circle cx="43.3" cy="28.9" r="1.1" fill="#fff"/><circle cx="59.3" cy="28.9" r="1.1" fill="#fff"/>` : '';
  return `<svg viewBox="0 0 100 130" height="${h}" width="${Math.round(h*100/130)}" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient></defs>
    <ellipse cx="50" cy="127" rx="30" ry="3" fill="#000" opacity=".16"/>${back}
    ${legs}${shade(30,88,19,32,2)}${shade(51,88,19,32,2)}
    <rect x="28" y="116" width="22" height="10" rx="3" fill="${a.shoes}" ${sw}/><rect x="50" y="116" width="22" height="10" rx="3" fill="${a.shoes}" ${sw}/>${shade(28,116,22,10)}${shade(50,116,22,10)}
    <rect x="13" y="50" width="15" height="37" rx="4" fill="${s}" ${sw}/><rect x="72" y="50" width="15" height="37" rx="4" fill="${s}" ${sw}/>
    <rect x="13" y="50" width="15" height="15" rx="4" fill="${a.shirt}" ${sw}/><rect x="72" y="50" width="15" height="15" rx="4" fill="${a.shirt}" ${sw}/>${shade(13,50,15,37,4)}${shade(72,50,15,37,4)}
    <rect x="28" y="50" width="44" height="40" rx="4" fill="${a.shirt}" ${sw}/>${shade(28,50,44,40,4)}<rect x="31" y="53" width="4" height="30" rx="2" fill="#fff" opacity=".18"/>${skirt}${skirt ? `<path d="M28 84 L72 84 L80 106 L20 106 Z" ${L} opacity=".8"/>` : ''}${front}
    ${a.print ? `<text x="50" y="77" font-size="18" text-anchor="middle">${a.print}</text>` : ''}
    <rect x="31" y="14" width="38" height="36" rx="10" fill="${s}" ${sw}/>${shade(31,14,38,36,10)}<rect x="34" y="18" width="4" height="24" rx="2" fill="#fff" opacity=".22"/>${face}${shine}${hairF}</svg>`;
}

/* ---------- sonido, voz, efectos ---------- */
let AC;
function sfx(kind){
  if (!D.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const N = {coin:[1319,1760,2637], ok:[523,659,784], pop:[880], lvl:[523,659,784,1047,1319], bad:[196,147,110], end:[659,784,988,1319], tick:[1200]}[kind] || [440];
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
    const s = document.createElement('span'); s.className = 'cf'; if (i % 2 === 0) s.innerHTML = COIN; else s.textContent = ['✨','💫'][i % 4 === 1 ? 0 : 1];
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

/* ================= CUENTA DE PAPÁS Y NUBE (Supabase Auth) =================
   · Papá o mamá crea su cuenta con correo y contraseña; Supabase manda un correo para confirmarla.
   · Con esa cuenta se inicia sesión en cualquier celular, tablet o computadora.
   · El juego de la familia se guarda en la tabla runix_juegos (una fila por cuenta, protegida con RLS). */
let sb = null, authUser = null, authReady = false, syncing = false, syncMsg = '', recovery = false;
const SITE = () => location.origin + location.pathname;
function initAuth(){
  if (!serverUrl() || !serverKey() || !window.supabase) { authReady = true; return; }
  try {
    sb = window.supabase.createClient(serverUrl(), serverKey(), {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, flowType:'implicit', storageKey:'runix-auth'}});
  } catch(e){ sb = null; authReady = true; return; }
  sb.auth.onAuthStateChange((ev, session) => {
    const was = authUser && authUser.id;
    authUser = session ? session.user : null; authReady = true;
    if (ev === 'PASSWORD_RECOVERY'){ recovery = true; view = 'auth'; authMode = 'newpass'; }
    if (authUser && authUser.id !== was && !recovery){
      if (D.owner && D.owner !== authUser.id){ S = defaults(); saveLocal(); D.current = null; D.lastSync = 0; }   // otra familia: no mezclar datos
      D.owner = authUser.id; saveDevice();
      if (view === 'auth') view = cur() ? 'home' : 'profiles'; setTimeout(() => sync(), 0);
    }
    if (!game && !editor && !busyUI()) render();
  });
  // llegó desde el correo de confirmación
  if (/type=signup|type=email/.test(location.hash)) authMsg = '✅ ¡Correo confirmado! Ya puedes iniciar sesión.';
  if (/error_description=/.test(location.hash)) authErr = decodeURIComponent((location.hash.match(/error_description=([^&]+)/) || [])[1] || '').replace(/\+/g, ' ');
}
const cloudOn = () => !!(sb && authUser);
const needAuth = () => sb && authReady && !authUser && !D.skipAuth;
function esError(e){
  const m = (e && e.message) || String(e || '');
  const map = [
    [/Invalid login credentials/i, 'Correo o contraseña incorrectos.'],
    [/Email not confirmed/i, 'Primero confirma tu correo: abre el enlace que te enviamos (revisa también Spam).'],
    [/already registered|already been registered/i, 'Ese correo ya tiene cuenta. Inicia sesión o recupera tu contraseña.'],
    [/Password should be at least/i, 'La contraseña debe tener al menos 8 caracteres.'],
    [/weak|pwned/i, 'Esa contraseña es muy fácil de adivinar. Usa otra.'],
    [/rate limit|too many|security purposes/i, 'Demasiados intentos. Espera un minuto e inténtalo otra vez.'],
    [/invalid.*email|email.*invalid/i, 'Ese correo no es válido.'],
    [/Failed to fetch|NetworkError|Load failed/i, 'Sin internet. Inténtalo cuando tengas conexión.'],
    [/same.*password|should be different/i, 'La nueva contraseña debe ser distinta a la anterior.']
  ];
  for (const [re, t] of map) if (re.test(m)) return t;
  return m || 'Algo salió mal. Inténtalo de nuevo.';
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
const busyUI = () => { const el = document.activeElement; return game || editor || (modal && (modal.type === 'taskedit' || modal.type === 'rwedit')) || (el && /INPUT|SELECT|TEXTAREA/.test(el.tagName)); };
async function sync(manual){
  if (!cloudOn() || syncing) return;
  syncing = true; syncMsg = '🔄 Sincronizando…'; updSync();
  try {
    const {data:row, error:e1} = await sb.from('runix_juegos').select('data').eq('user_id', authUser.id).maybeSingle();
    if (e1) throw e1;
    const before = JSON.stringify(S);
    if (row && row.data && row.data.cfg){ S = merge(S, row.data); migrate(); }
    saveLocal();
    const {error:e2} = await sb.from('runix_juegos').upsert({user_id:authUser.id, data:S, updated_at:new Date().toISOString()});
    if (e2) throw e2;
    D.lastSync = now(); syncMsg = ''; saveDevice();
    if (JSON.stringify(S) !== before && !busyUI()) render();
    if (manual) flash('☁️ Guardado en tu cuenta');
  } catch(e){ syncMsg = '⚠️ Sin conexión a la nube: ' + esError(e); }
  syncing = false; updSync();
}
function syncText(){
  if (!sb) return '📱 Solo en este dispositivo';
  if (!authUser) return '📱 Sin cuenta: solo en este dispositivo';
  if (syncMsg) return syncMsg;
  return D.lastSync ? '☁️ Guardado ' + new Date(D.lastSync).toLocaleTimeString('es-MX', {hour:'2-digit', minute:'2-digit'}) : '☁️ Conectado';
}
function updSync(){ document.querySelectorAll('.sync').forEach(el => el.textContent = syncText()); }

/* ================= NOTIFICACIONES PUSH =================
   · Funcionan en iPhone (iOS 16.4+) solo con Runix abierto desde el ícono de la pantalla de inicio.
   · Cada celular elige: avisos para papás y/o recordatorios de tareas de uno o más hijos.
   · La función runix-push de Supabase manda los avisos; las claves se generan allá. */
D.push = D.push || {parent:false, kids:[]};
const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function pushBlocker(){
  if (!sb || !authUser) return 'Primero inicien sesión con la cuenta de papá o mamá.';
  if (isIOS() && !isStandalone()) return 'En iPhone los avisos solo funcionan si abres Runix desde su ícono en la pantalla de inicio (Compartir → Agregar a pantalla de inicio).';
  if (!pushSupported()) return 'Este navegador no permite notificaciones. En iPhone se necesita iOS 16.4 o más nuevo.';
  if (Notification.permission === 'denied') return 'Los avisos están bloqueados. Actívalos en Ajustes → Notificaciones → Runix.';
  return '';
}
const urlB64 = b => { const s = b.replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(s + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(bin, c => c.charCodeAt(0)); };
async function vapidKey(){
  if (D.vapid) return D.vapid;
  const r = await fetch(serverUrl().replace(/\/+$/, '') + '/functions/v1/runix-push', {headers:{apikey:serverKey()}});
  const j = await r.json(); if (!j.publicKey) throw new Error(j.error || 'sin clave'); D.vapid = j.publicKey; saveDevice(); return j.publicKey;
}
async function pushSave(){              // guarda en Supabase qué avisos quiere este celular
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  const want = D.push.parent || D.push.kids.length;
  if (!want){ if (sub){ try { await sb.rpc('runix_push_unregister', {p_endpoint:sub.endpoint}); } catch(e){} await sub.unsubscribe().catch(() => {}); } return null; }
  if (!sub) sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:urlB64(await vapidKey())});
  const k = sub.toJSON().keys || {};
  const {error} = await sb.rpc('runix_push_register', {p_endpoint:sub.endpoint, p_p256dh:k.p256dh, p_auth:k.auth, p_is_parent:!!D.push.parent,
    p_profile_ids:D.push.kids, p_tz:Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Mexico_City'});
  if (error) throw error;
  return sub;
}
async function pushToggle(kind, id, on){   // kind: 'parent' | 'kid'
  const block = pushBlocker(); if (block){ flash('🔔 ' + block.split('.')[0]); return {ok:false, msg:block}; }
  if (on && Notification.permission !== 'granted'){
    const perm = await Notification.requestPermission();           // iOS: solo funciona al tocar un botón
    if (perm !== 'granted') return {ok:false, msg:'No se dio permiso para los avisos. Se puede activar en Ajustes → Notificaciones → Runix.'};
  }
  if (kind === 'parent') D.push.parent = on;
  else D.push.kids = on ? [...new Set([...D.push.kids, id])] : D.push.kids.filter(x => x !== id);
  saveDevice();
  try {
    const sub = await pushSave();
    if (on && sub) notify('test', {endpoint:sub.endpoint, role:kind});
    return {ok:true, msg: on ? '🔔 ¡Avisos activados! Llegará uno de prueba.' : '🔕 Avisos desactivados en este celular'};
  } catch(e){ return {ok:false, msg:'No se pudieron activar los avisos: ' + esError(e)}; }
}
function notify(type, data){          // avisa a los otros celulares de la familia
  if (!sb || !authUser) return;
  sb.functions.invoke('runix-push', {body:{type, ...data}}).catch(() => {});
}
function updateBadge(){
  if (!('setAppBadge' in navigator)) return;
  const n = D.push.parent ? pendingList().length + profiles().reduce((a, p) => a + toDeliver(p).length, 0) : 0;
  (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
}
function pushPanelHTML(){
  const block = pushBlocker(), kids = profiles();
  const row = (label, on, a, id = '') => `<button class="toggle" data-a="${a}" data-id="${id}"><span>${label}</span><span>${on ? '✅' : '⬜'}</span></button>`;
  return `<h4>🔔 Avisos en este celular</h4>
  ${block ? `<p class="warn">${block}</p>` : `<p class="muted" style="font-size:13px">Las notificaciones llegan aunque Runix esté cerrado.</p>`}
  ${row('Avisos para papás: misiones por aprobar, premios cambiados y fin de semana', D.push.parent, 'push-parent')}
  ${kids.map(p => row(`Recordatorios de tareas de ${esc(p.name)} (a su hora y cuando se acaba el tiempo)`, D.push.kids.includes(p.id), 'push-kid', p.id)).join('')}`;
}

/* ---------- cerrar sesión ---------- */
async function logout(){
  modal = {type:'logout', busy:true}; render();
  try { await sync(); } catch(e){}                       // sube lo último antes de salir
  try { if (pushSupported()){ const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if (sub){ await sb.rpc('runix_push_unregister', {p_endpoint:sub.endpoint}); await sub.unsubscribe(); } } } catch(e){}
  D.push = {parent:false, kids:[]};
  try { await sb.auth.signOut(); } catch(e){}
  authUser = null; S = defaults(); saveLocal();          // el juego queda guardado en la cuenta, no en este dispositivo
  D.current = null; D.owner = null; D.lastSync = 0; D.skipAuth = false; saveDevice();
  modal = null; game = null; editor = null; view = 'auth'; authMode = 'login'; authErr = ''; authMsg = '👋 Sesión cerrada. Tu juego quedó guardado en tu cuenta.';
  render();
}

/* ---------- pantalla de cuenta (iniciar sesión / crear cuenta / recuperar) ---------- */
let authMode = 'login', authMsg = '', authErr = '', authBusy = false;
function authHTML(){
  const m = authMode;
  const title = {login:'Inicia sesión', signup:'Crea tu cuenta', forgot:'Recupera tu contraseña', newpass:'Nueva contraseña', check:'Revisa tu correo'}[m];
  let body = '';
  if (m === 'check') body = `<div class="giant" style="font-size:64px">📬</div>
      <p class="muted center">Te enviamos un correo a <b>${esc(authEmail)}</b>. Ábrelo y toca el enlace para confirmar tu cuenta (revisa también <b>Spam</b>). Después vuelve aquí e inicia sesión.</p>
      <button class="btn big" data-a="auth-mode" data-id="login">Ya lo confirmé: iniciar sesión</button>
      <button class="link" data-a="auth-resend">Reenviar correo</button>`;
  else if (m === 'newpass') body = `<input id="au-pass" type="password" autocomplete="new-password" placeholder="Nueva contraseña (mín. 8)">
      <input id="au-pass2" type="password" autocomplete="new-password" placeholder="Repite la contraseña">
      <button class="btn big" data-a="auth-newpass" ${authBusy ? 'disabled' : ''}>Guardar contraseña</button>`;
  else body = `<input id="au-email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" placeholder="Correo de papá o mamá" value="${esc(authEmail)}">
      ${m !== 'forgot' ? `<input id="au-pass" type="password" autocomplete="${m === 'signup' ? 'new-password' : 'current-password'}" placeholder="${m === 'signup' ? 'Contraseña (mín. 8)' : 'Contraseña'}">` : ''}
      ${m === 'signup' ? `<input id="au-pass2" type="password" autocomplete="new-password" placeholder="Repite la contraseña">` : ''}
      <button class="btn big" data-a="auth-${m}" ${authBusy ? 'disabled' : ''}>${authBusy ? 'Un momento…' : {login:'Entrar', signup:'Crear cuenta', forgot:'Enviarme el enlace'}[m]}</button>
      ${m === 'login' ? `<button class="link" data-a="auth-mode" data-id="forgot">¿Olvidaste tu contraseña?</button>
        <div class="or">¿Primera vez?</div><button class="btn ok big" data-a="auth-mode" data-id="signup">Crear cuenta nueva</button>` :
        `<button class="link" data-a="auth-mode" data-id="login">Ya tengo cuenta: iniciar sesión</button>`}`;
  return `${LOGO(true)}
  <div class="card authcard">
    <h2>👨‍👩‍👧 ${title}</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 12px">${m === 'signup' ? 'La cuenta es para papá o mamá. Con ella abres el juego de tu familia en cualquier dispositivo.' : m === 'forgot' ? 'Te mandaremos un correo con un enlace para elegir una nueva contraseña.' : m === 'login' ? 'Con tu cuenta, el juego, los niveles y las tareas se guardan en la nube.' : ''}</p>
    ${authMsg ? `<p class="good">${authMsg}</p>` : ''}${authErr ? `<p class="warn">${esc(authErr)}</p>` : ''}
    ${body}
  </div>
  ${m !== 'newpass' ? `<button class="link center" style="display:block;margin:6px auto" data-a="auth-skip">Jugar sin cuenta (solo en este dispositivo)</button>` : ''}`;
}
let authEmail = '';
async function authAction(a){
  const email = (val('au-email') || authEmail).trim().toLowerCase(), pass = val('au-pass'), pass2 = val('au-pass2');
  if (email) authEmail = email;
  authErr = ''; authMsg = '';
  const fail = t => { authErr = t; authBusy = false; render(); };
  if (a !== 'newpass' && a !== 'resend' && !/^\S+@\S+\.\S+$/.test(email)) return fail('Escribe un correo válido.');
  if ((a === 'signup' || a === 'newpass') && pass.length < 8) return fail('La contraseña debe tener al menos 8 caracteres.');
  if ((a === 'signup' || a === 'newpass') && pass !== pass2) return fail('Las contraseñas no coinciden.');
  if (a === 'login' && !pass) return fail('Escribe tu contraseña.');
  authBusy = true; render();
  try {
    if (a === 'login'){
      const {error} = await sb.auth.signInWithPassword({email, password:pass}); if (error) throw error;
      D.skipAuth = false; saveDevice(); flash('👋 ¡Hola! Sesión iniciada');
    } else if (a === 'signup'){
      const {data, error} = await sb.auth.signUp({email, password:pass, options:{emailRedirectTo:SITE()}}); if (error) throw error;
      if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw new Error('already registered');
      if (!data.session) authMode = 'check';
    } else if (a === 'forgot'){
      const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo:SITE()}); if (error) throw error;
      authMsg = '📬 Listo. Revisa tu correo y abre el enlace para elegir una nueva contraseña.'; authMode = 'login';
    } else if (a === 'resend'){
      const {error} = await sb.auth.resend({type:'signup', email:authEmail, options:{emailRedirectTo:SITE()}}); if (error) throw error;
      authMsg = '📬 Te reenviamos el correo.';
    } else if (a === 'newpass'){
      const {error} = await sb.auth.updateUser({password:pass}); if (error) throw error;
      recovery = false; authMsg = ''; flash('🔑 Contraseña actualizada'); view = cur() ? 'home' : 'profiles';
      history.replaceState(null, '', SITE()); sync();
    }
  } catch(e){ authErr = esError(e); }
  authBusy = false; render();
}

/* ---------- selector tipo rueda (se desliza arriba y abajo) ---------- */
const WH = 44;                       // alto de cada renglón de la rueda
const wheelVals = {};
const pad2 = n => String(n).padStart(2, '0');
function wheel(id, values, sel, label = v => v){
  let i = values.indexOf(sel); if (i < 0) i = values.reduce((b, v, k) => Math.abs(v - sel) < Math.abs(values[b] - sel) ? k : b, 0);
  wheelVals[id] = values[i];
  return `<div class="wheelbox"><div class="wheel" id="${id}" data-i="${i}"><div class="wpad"></div>${values.map((v, k) => `<div class="witem ${k === i ? 'on' : ''}" data-v="${v}">${label(v)}</div>`).join('')}<div class="wpad"></div></div></div>`;
}
function initWheels(){
  document.querySelectorAll('.wheel').forEach(w => {
    if (w._ok) return; w._ok = true;
    const items = [...w.querySelectorAll('.witem')];
    w.scrollTop = (+w.dataset.i) * WH;
    let last = +w.dataset.i, t;
    w.addEventListener('scroll', () => {
      const i = Math.max(0, Math.min(items.length - 1, Math.round(w.scrollTop / WH)));
      if (i !== last){ items[last] && items[last].classList.remove('on'); items[i].classList.add('on'); last = i; sfx('tick'); if (navigator.vibrate) navigator.vibrate(4); }
      clearTimeout(t); t = setTimeout(() => { const v = +items[i].dataset.v; if (wheelVals[w.id] !== v){ wheelVals[w.id] = v; onWheel(w.id, v); } }, 90);
    }, {passive:true});
    w.addEventListener('click', e => { const it = e.target.closest('.witem'); if (it) w.scrollTo({top:items.indexOf(it) * WH, behavior:'smooth'}); });
  });
}
function onWheel(id, v){
  if (!modal) return;
  if (modal.type === 'taskedit'){
    const t = modal.t;
    if (id === 'w-h') t.time = pad2(v) + ':' + t.time.split(':')[1];
    if (id === 'w-m') t.time = t.time.split(':')[0] + ':' + pad2(v);
    if (id === 'w-dur') t.minutes = v;
    const el = document.getElementById('te-sum'); if (el) el.innerHTML = teSummary(t);
  }
  if (modal.type === 'rwedit' && id === 'w-cost'){
    modal.r.cost = v; const el = document.getElementById('rw-sum'); if (el) el.innerHTML = rwSummary(modal.r);
  }
  if (modal.type === 'adjust'){
    modal.newMin = v;
    const el = document.getElementById('adj-info'), p = cur(); if (el && p && p.run) el.innerHTML = adjInfo(p, v);
  }
}

/* ---------- editor de tareas (papás) ---------- */
const TASK_EMOJIS = ['🛏️','🚿','🛁','👕','🥣','🍽️','🍲','🍎','🥛','🪥','🧼','💧','📚','✏️','🎒','🧸','🧹','🗑️','🐶','🌱','🎹','⚽','🏃','📖','💤','🌙','🧴','👟','🧺','🙏'];
const newTask = () => ({id:null, emoji:'⭐', name:'', time:'08:00', days:[1,2,3,4,5,6,7], minutes:10, weight:1, who:[]});
const whoText = who => !who || !who.length ? 'Todos los hijos' : who.map(id => (findP(id) || {}).name).filter(Boolean).join(', ') || 'Todos los hijos';
const teSummary = t => `⏰ <b>${t.time}</b> · ⏱️ <b>${t.minutes} min</b> · ${daysText(t.days)}`;
function taskEditHTML(){
  const t = modal.t, isNew = !t.id, [hh, mm] = t.time.split(':').map(Number);
  return `<div class="mhead"><h2>${isNew ? '➕ Nueva tarea' : '✏️ Editar tarea'}</h2><button class="icon" data-a="te-back" aria-label="Cerrar">✖️</button></div>
  <div class="tepreview"><span class="te">${t.emoji}</span><div><b>${esc(t.name) || 'Nombre de la tarea'}</b><br><small id="te-sum" class="muted">${teSummary(t)}</small></div></div>
  ${modal.err ? `<p class="warn">${modal.err}</p>` : ''}
  <div class="lbl">Nombre</div>
  <input id="te-name" maxlength="30" placeholder="Ej. Bañarse, Leer 20 minutos…" value="${esc(t.name)}" style="width:100%">
  <div class="lbl">Ícono</div>
  <div class="emojis">${TASK_EMOJIS.map(e => `<button class="${t.emoji === e ? 'on' : ''}" data-a="te-emoji" data-id="${e}">${e}</button>`).join('')}</div>
  <div class="lbl">⏰ ¿A qué hora? <small class="muted">desliza arriba o abajo</small></div>
  <div class="wheels">${wheel('w-h', [...Array(24).keys()], hh, pad2)}<span class="colon">:</span>${wheel('w-m', [...Array(12).keys()].map(k => k*5), mm, pad2)}</div>
  <div class="lbl">⏱️ ¿Cuánto tiempo tiene para hacerla?</div>
  <div class="wheels">${wheel('w-dur', [...Array(120).keys()].map(k => k + 1), t.minutes, v => v + ' min')}</div>
  <div class="lbl">📅 ¿Qué días?</div>
  <div class="chips">${DAYS_LONG.map((n, i) => `<button class="chipb ${t.days.includes(i+1) ? 'on' : ''}" data-a="te-day" data-id="${i+1}" title="${n}">${DAYS_ES[i]}</button>`).join('')}</div>
  <div class="chips small">${[['all','Todos'],['lv','Lun a Vie'],['fs','Fin de semana']].map(([k, n]) => `<button class="chipb" data-a="te-days" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lbl">⭐ Importancia <small class="muted">(las más importantes valen más de las 100 monedas del día)</small></div>
  <div class="chips">${[1,2,3].map(w => `<button class="chipb ${t.weight === w ? 'on' : ''}" data-a="te-w" data-id="${w}">${'★'.repeat(w)}</button>`).join('')}</div>
  <div class="lbl">🧒 ¿Para quién?</div>
  <div class="chips"><button class="chipb ${!t.who.length ? 'on' : ''}" data-a="te-who" data-id="all">Todos</button>${profiles().map(p => `<button class="chipb ${t.who.includes(p.id) ? 'on' : ''}" data-a="te-who" data-id="${p.id}">${avatarSVG(p.av, 22)} ${esc(p.name)}</button>`).join('')}</div>
  <button class="btn ok big" style="margin-top:16px" data-a="te-save">💾 Guardar tarea</button>
  ${isNew ? '' : `<button class="btn red small" style="width:100%;margin-top:10px" data-a="te-del">${armed === 'tedel' ? 'Toca otra vez para borrar la tarea' : '🗑️ Borrar tarea'}</button>`}`;
}
const REWARD_EMOJIS = ['🎁','🍦','🍕','🍫','📺','🎮','🎬','🧸','🏞️','🎢','🚲','⚽','🏊','🎨','📚','🛹','🎧','🦄','🐶','👟','🏕️','✈️','🎂','💵'];
const COST_VALUES = [...Array(70).keys()].map(k => (k + 1) * 10).concat([...Array(86).keys()].map(k => 750 + k * 50));
const newReward = () => ({id:null, emoji:'🎁', name:'', cost:300, who:[]});
const rwSummary = r => { const d = Math.ceil(r.cost / 100), w = Math.ceil(r.cost / WEEK_MAX);
  return `${COIN} <b>${r.cost}</b> · ${r.cost <= WEEK_MAX ? `🎁 premio de la semana` : `🏆 premio grande`} · al menos <b>${d}</b> ${plural(d, 'día perfecto', 'días perfectos')}${w > 1 ? ` (~${w} semanas)` : ''}`; };
function rewardEditHTML(){
  const r = modal.r, isNew = !r.id;
  return `<div class="mhead"><h2>${isNew ? '➕ Nuevo premio' : '✏️ Editar premio'}</h2><button class="icon" data-a="rw-back" aria-label="Cerrar">✖️</button></div>
  <div class="tepreview"><span class="te">${r.emoji}</span><div><b>${esc(r.name) || 'Nombre del premio'}</b><br><small id="rw-sum" class="muted">${rwSummary(r)}</small></div></div>
  ${modal.err ? `<p class="warn">${modal.err}</p>` : ''}
  <div class="lbl">Nombre</div>
  <input id="rw-name" maxlength="30" placeholder="Ej. Ir al cine, Bicicleta…" value="${esc(r.name)}" style="width:100%">
  <div class="lbl">Ícono</div>
  <div class="emojis">${REWARD_EMOJIS.map(e => `<button class="${r.emoji === e ? 'on' : ''}" data-a="rw-emoji" data-id="${e}">${e}</button>`).join('')}</div>
  <div class="lbl">${COIN} ¿Cuántas monedas cuesta? <small class="muted">desliza · un día perfecto da 100 ${COIN} y una semana hasta 700 ${COIN}</small></div>
  <div class="wheels">${wheel('w-cost', COST_VALUES, r.cost, v => v + ' ' + COIN)}</div>
  <p class="muted" style="font-size:13px">Si cuesta más de 700 ${COIN} es un <b>premio grande</b>: el niño junta las monedas de varias semanas en su cofre.</p>
  <div class="lbl">🧒 ¿Para quién?</div>
  <div class="chips"><button class="chipb ${!r.who.length ? 'on' : ''}" data-a="rw-who" data-id="all">Todos</button>${profiles().map(p => `<button class="chipb ${r.who.includes(p.id) ? 'on' : ''}" data-a="rw-who" data-id="${p.id}">${avatarSVG(p.av, 22)} ${esc(p.name)}</button>`).join('')}</div>
  <button class="btn ok big" style="margin-top:16px" data-a="rw-save">💾 Guardar premio</button>
  ${isNew ? '' : `<button class="btn red small" style="width:100%;margin-top:10px" data-a="rw-del">${armed === 'rwdel' ? 'Toca otra vez para borrar el premio' : '🗑️ Borrar premio'}</button>`}`;
}
/* ---------- deslizar a la izquierda para eliminar ---------- */
const swipeRow = (kind, id, content, openAction) => `<li class="swipe" data-kind="${kind}" data-id="${id}">
  <div class="sw-actions"><button class="sw-del" data-a="sw-del" data-id="${kind}|${id}">🗑️<br>Eliminar</button></div>
  <div class="sw-content" data-a="${openAction}" data-id="${id}">${content}</div></li>`;
let swp = null, swSuppress = false;
const closeSwipes = keep => document.querySelectorAll('.swipe.open').forEach(li => { if (li !== keep) li.classList.remove('open'); });
document.addEventListener('pointerdown', e => {
  const c = e.target.closest('.sw-content');
  if (!c){ if (!e.target.closest('.sw-del')) closeSwipes(); return; }
  swp = {c, li:c.parentElement, x:e.clientX, y:e.clientY, dx:0, moved:false, wasOpen:c.parentElement.classList.contains('open')};
});
document.addEventListener('pointermove', e => {
  if (!swp) return;
  const dx = e.clientX - swp.x, dy = e.clientY - swp.y;
  if (!swp.moved){ if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dy) > Math.abs(dx)){ swp = null; return; } swp.moved = true; closeSwipes(swp.li); swp.c.style.transition = 'none'; }
  const t = Math.max(-130, Math.min(0, (swp.wasOpen ? -104 : 0) + dx)); swp.dx = t; swp.c.style.transform = `translateX(${t}px)`;
});
const endSwipe = () => {
  if (!swp) return; const s = swp; swp = null;
  if (!s.moved) return;
  s.c.style.transition = ''; s.c.style.transform = '';
  s.li.classList.toggle('open', s.dx < -50); if (s.dx < -50) sfx('pop');
  swSuppress = true; setTimeout(() => swSuppress = false, 80);
};
document.addEventListener('pointerup', endSwipe);
document.addEventListener('pointercancel', endSwipe);
const adjInfo = (p, v) => { const el = now() - p.run.start, left = Math.max(60000, v*60000 - el); return `Nuevo tiempo total: <b>${v} min</b> · quedarán <b>${mmss(left)}</b>`; };

/* ================= PANTALLAS ================= */
function profilesHTML(){
  return `${LOGO(true)}<p class="sub">${niceDate(todayStr(), {weekday:'long', day:'numeric', month:'long'})} · ¿Quién va a jugar hoy?</p>
  <div class="pgrid">
    ${profiles().map(p => `<button class="pcard" data-a="pick-profile" data-id="${p.id}">
      ${avatarSVG(p.av, 110)}<b>${esc(p.name)}</b><small>${medal(level(p)).icon} ${medal(level(p)).n} · ${COIN} ${wallet(p)}</small></button>`).join('')}
    <button class="pcard add" data-a="new-profile">🧱<b>Crear héroe</b></button>
  </div>
  <footer><button class="link" data-a="parent">🔒 Papás</button><span class="link sync">${syncText()}</span></footer>
  ${authUser ? `<div class="acct"><span>👤 ${esc(authUser.email)}</span><button class="btn small grey" data-a="logout">🚪 Cerrar sesión</button></div>`
    : sb ? `<div class="acct"><span>📱 Sin cuenta</span><button class="btn small" data-a="go-auth">Iniciar sesión</button></div>` : ''}`;
}

function pendingList(){
  const out = [];
  profiles().forEach(p => Object.entries(p.log || {}).forEach(([d, l]) => Object.entries(l).forEach(([tid, x]) => { if (x.s === 'pending') out.push({p, d, tid, x}); })));
  return out.sort((a,b) => a.d.localeCompare(b.d));
}

function homeHTML(){
  const p = cur(), th = theme(p), lv = level(p), sh = shares(), X = xp(p);
  const md = medal(lv), nx = LEVELS[lv], wmax = weekMaxFor(p, cyc().start), wpts = cyclePoints(p), thisFull = fullWeek(p, {start:cyc().start});
  const myPend = pendingList().filter(x => x.p.id === p.id);
  const todays = tasksFor(todayStr(), p), done = todays.filter(t => (status(p, t.id) || {}).s === 'ok').length;
  const pts = dayPoints(p), n = dayN(), days = cycleDays();
  const full = days.filter(d => dayFull(p, d)).length;
  return `
  ${LOGO(false)}
  <header class="top">
    <button class="icon" data-a="go-profiles" aria-label="Cambiar héroe">👥</button>
    <div class="who"><button class="avbtn" data-a="edit-avatar" aria-label="Editar avatar">${avatarSVG(p.av, 46)}</button><b>${esc(p.name)}</b></div>
    <span class="chip">${COIN} ${wallet(p)}</span>
  </header>
  <div class="date"><span>📅 ${niceDate(todayStr(), {weekday:'long', day:'numeric', month:'long'})} · ${n < 1 ? 'la semana empieza mañana' : n <= 7 ? `Día ${n} de 7` : 'semana terminada'}</span><span class="sync">${syncText()}</span></div>
  ${n > 7 ? `<button class="banner" data-a="parent">🏁 ¡La semana terminó!<br><small class="muted">Papá o mamá: den el premio y empiecen una nueva semana</small></button>` : ''}
  ${myPend.length ? `<button class="pend" data-a="parent">⏳ ${myPend.length} ${myPend.length === 1 ? 'misión espera' : 'misiones esperan'} aprobación<br><small class="muted">Papá o mamá: toquen aquí para aprobar</small></button>` : ''}
  <section class="card hero">
    ${avatarSVG(p.av, 120)}
    <div style="flex:1">
      <div class="lvl">${th.icon} Nivel ${lv} de ${LEVELS.length}</div>
      <div class="hname medal" style="--m1:${md.c1};--m2:${md.c2}"><span class="mbadge">${md.icon}</span>${md.n}</div>
      ${nx ? `<div class="bar"><i style="width:${wmax ? Math.min(100, wpts / wmax * 100) : 0}%"></i></div>
        <small>${thisFull ? `¡Semana completa! 🏆 La próxima semana completa te sube a ${nx.icon} ${nx.n}` : `Junta ${wmax} ${COIN} esta semana (llevas ${wpts}) para subir a ${nx.icon} ${nx.n}`}</small>` : `<small>¡Llegaste al nivel máximo: Platino! 💎</small>`}
      <div class="lvdots">${LEVELS.map((L, i) => `<span class="${i < lv ? 'on' : ''}" title="${L.n}">${L.icon}</span>`).join('')}</div>
    </div>
  </section>
  ${powersCardHTML(p, lv)}
  <section class="card">
    <div class="row"><b>Monedas de hoy</b><b>${pts} / 100 ${COIN}</b></div>
    <div class="bar"><i style="width:${Math.max(0, Math.min(100, pts))}%"></i></div>
    <small class="muted">${done}/${todays.length} misiones aprobadas${myPend.length ? ` · ${myPend.reduce((a,x) => a + x.x.pts, 0)} ${COIN} por aprobar` : ''}</small>
  </section>
  <section class="card">
    <div class="row"><b>🔥 Racha de la semana</b><b>${full}/7</b></div>
    <div class="week">${days.map(d => { const t = todayStr(), f = dayFull(p, d), free = freeDay(p, d);
      return `<div class="day ${f ? 'full' : ''} ${d === t ? 'today' : ''} ${d > t ? 'future' : ''}"><div class="dot">${f ? '🔥' : free ? '🌴' : d > t ? '' : d === t ? '⏳' : '💤'}</div>${niceDate(d, {weekday:'narrow'}).toUpperCase()}<small style="font-size:10px">${parse(d).getDate()}</small></div>`; }).join('')}</div>
    <small class="muted">${full === 7 ? '🏆 ¡Semana perfecta!' : `Semana del ${niceDate(cyc().start, {day:'numeric', month:'short'})} al ${niceDate(cycleEnd(), {day:'numeric', month:'short'})} · Racha: ${streak(p)} ${streak(p) === 1 ? 'día' : 'días'} seguidos`}</small>
  </section>
  <nav class="tabs">
    <button class="${tab==='misiones'?'on':''}" data-a="tab" data-id="misiones">⏱️ Misiones</button>
    <button class="${tab==='premios'?'on':''}" data-a="tab" data-id="premios">${COIN} Premios</button>
  </nav>
  ${tab === 'misiones' ? missionsHTML(p, sh) : chestHTML(p)}
  <footer>
    <button class="link" data-a="parent">🔒 Papás</button>
    <button class="link" data-a="pick-theme">🎨 Tema</button>
    <button class="link" data-a="edit-avatar">🧱 Avatar</button>
    <button class="link" data-a="toggle-sound">${D.sound ? '🔊' : '🔈'} Sonido</button>
    ${sb && authUser ? `<button class="link" data-a="push-me">${D.push.kids.includes(p.id) ? '🔔' : '🔕'} Avisos</button>` : ''}
  </footer>`;
}

function missionsHTML(p, sh){
  const all = tasksFor(todayStr(), p), nm = nowMin();
  if (!all.length) return `<div class="card" style="text-align:center"><div style="font-size:48px">🌴</div><b>¡Hoy es día libre!</b><br><small class="muted">No hay misiones para hoy. Papá o mamá las pueden agregar en 🔒 Papás.</small></div>`;
  return PERIODS.map(per => {
    const ts = all.filter(t => periodOf(t) === per.id); if (!ts.length) return '';
    return `<h3 class="per">${per.emoji} ${per.name}</h3>
    <div class="tasks">${ts.map(t => { const st = status(p, t.id), s = st ? st.s : '';
      const start = minOf(t.time), isNow = !s && nm >= start && nm < start + t.minutes + 15, late = !s && nm >= start + t.minutes + 15;
      const right = s === 'ok' ? `✅ +${st.pts}` : s === 'pending' ? '⏳ Por aprobar' : s === 'lost' ? `${theme(p).villain} ${st.pts}` : `▶️ ${sh[t.id]} ${COIN}`;
      return `<div class="task ${s} ${isNow ? 'isnow' : ''}">
        <button class="tmain" data-a="task" data-id="${t.id}">
          <span class="te">${t.emoji}</span>
          <span class="tn"><span>${esc(t.name)}</span><small><b class="tclock">${t.time}</b> · ⏱️ ${t.minutes} min${isNow ? ' · <b class="nowtxt">¡Es hora!</b>' : late ? ' · ⌛ tarde' : ''}</small></span>
          <span class="tc">${right}</span>
        </button>
        <button class="say" data-a="say" data-id="${t.id}" aria-label="Escuchar">🔊</button>
      </div>`; }).join('')}</div>`;
  }).join('');
}

function chestHTML(p){
  const avail = wallet(p), wk = cyclePoints(p), rs = rewardsFor(p), pend = toDeliver(p);
  const small = rs.filter(r => r.cost <= WEEK_MAX), big = rs.filter(r => r.cost > WEEK_MAX), goal = rs.find(r => r.id === p.goal);
  const left = Math.max(0, 7 - Math.max(dayN(), 0)), got = redeemed(p).slice(0, 6), canAny = rs.some(r => avail >= r.cost);
  const card = r => {
    const ok = avail >= r.cost, need = r.cost - avail, wks = weeksFor(p, need), isGoal = goal && goal.id === r.id;
    return `<div class="tier ${ok ? 'got' : ''} ${isGoal ? 'goal' : ''}"><span class="re">${r.emoji}</span>
      <div><b>${esc(r.name)}</b> <small class="muted">· ${COIN} ${r.cost}</small>
        <div class="bar gold"><i style="width:${Math.min(100, avail / r.cost * 100)}%"></i></div>
        <small class="muted">${ok ? '¡Ya te alcanza! ✅' : `Te faltan ${need} ${COIN} · ~${wks} ${plural(wks, 'semana', 'semanas')}`}</small></div>
      <div class="tact">${ok ? `<button class="btn small gold" data-a="spend-pick" data-id="${r.id}">Cambiar</button>` : ''}
        ${!ok && !isGoal ? `<button class="chipb small" data-a="set-goal" data-id="${r.id}">🎯 Meta</button>` : ''}</div></div>`;
  };
  const pc = pendingCoins(p);
  return `<section class="card chest"><div class="chestwrap">${chestSVG(170, chestFill(avail))}</div><div>Mi cofre</div><b class="bigcoins">${COIN} ${avail}</b>
    ${pc ? `<div class="pendcoins">⏳ +${pc} ${COIN} por aprobar</div>` : ''}
    <div style="font-weight:700;margin-top:6px">Esta semana ganaste ${COIN} ${wk} · ${left ? `faltan ${left} ${plural(left, 'día', 'días')}` : 'la semana terminó'}</div>
    <div style="font-size:13px;margin-top:4px">Las monedas que no uses se guardan para premios más grandes 🏆</div>
    <button class="btn gold big usebtn" data-a="spend" ${rs.length ? '' : 'disabled'}>${COIN} Usar monedas</button></section>
  ${pend.length ? `<h3 class="per">⏳ Por recibir</h3>${pend.map(e => `<div class="tier waiting"><span class="re">${e.x.emoji}</span><div><b>${esc(e.x.name)}</b><br>
    <small class="muted">Lo cambiaste por ${e.x.cost} ${COIN}. Muéstraselo a papá o mamá para que te lo den 🎉</small></div></div>`).join('')}` : ''}
  ${goal ? `<section class="card goalcard"><div class="row"><b>🎯 Mi meta: ${goal.emoji} ${esc(goal.name)}</b><button class="link" data-a="set-goal" data-id="">Quitar</button></div>
    <div class="bar big gold"><i style="width:${Math.min(100, avail / goal.cost * 100)}%"></i></div>
    <small class="muted">${avail >= goal.cost ? '¡Ya juntaste todas las monedas! Toca Usar monedas 🎉' : `${avail} de ${goal.cost} ${COIN} · te faltan ${goal.cost - avail} (~${weeksFor(p, goal.cost - avail)} ${plural(weeksFor(p, goal.cost - avail), 'semana', 'semanas')})`}</small></section>` : ''}
  ${small.length ? `<h3 class="per">🎁 Premios de la semana <small class="muted">(hasta 700 ${COIN})</small></h3>${small.map(card).join('')}` : ''}
  ${big.length ? `<h3 class="per">🏆 Premios grandes <small class="muted">(se juntan en varias semanas)</small></h3>${big.map(card).join('')}` : ''}
  ${!rs.length ? `<div class="card">Aún no hay premios. Papá o mamá los pueden crear en 🔒 Papás.</div>` : ''}
  ${got.length ? `<h3 class="per">📜 Premios recibidos</h3>${got.map(e => `<div class="tier got"><span class="re">${e.x.emoji}</span><div><b>${esc(e.x.name)}</b><br><small class="muted">${niceDate(e.x.date || e.d, {day:'numeric', month:'short'})} · usó ${e.x.cost} ${COIN}</small></div></div>`).join('')}` : ''}`;
}

function powersCardHTML(p, lv){
  const f = (p.av && p.av.form) || '';
  return `<section class="card powers">
    <div class="row"><b>⚡ Mis poderes</b><small class="muted">${gadgetsFor(lv).length} de ${GADGETS.length} · gratis al subir de nivel</small></div>
    <div class="pwgrid">${GADGETS.map(g => `<div class="pwi ${g.l > lv ? 'lock' : ''}" title="${g.d}"><span>${g.l > lv ? '🔒' : g.i}</span><small>${g.l > lv ? medal(g.l).icon + ' ' + medal(g.l).n : g.n}</small></div>`).join('')}</div>
    <div class="lbl" style="margin-top:10px">🦾 Transformarme</div>
    <div class="formrow">${FORMS.map(F => `<button class="fbtn ${f === F.id ? 'on' : ''} ${F.l > lv ? 'lock' : ''}" data-a="form" data-id="${F.id}">${F.l > lv ? `<span class="lk">🔒</span>` : avatarSVG({...p.av, form:F.id}, 54)}<small>${F.l > lv ? medal(F.l).icon + ' ' + medal(F.l).n : F.n}</small></button>`).join('')}</div>
    <small class="muted">Úsalos en cada misión: toca un poder mientras corres.</small>
  </section>`;
}

/* ---------- editor de avatar ---------- */
function editorHTML(){
  const e = editor, a = e.a, lv = e.pid ? level(profiles().find(p => p.id === e.pid)) : 1;
  const tabs = [['listos','⭐ Estilos'],['piel','🖐️ Piel'],['cara','🙂 Cara'],['pelo','💇 Pelo'],['camisa','👕 Camisa'],['piernas','👖 Piernas'],['extra','✨ Extra'],['forma','🦾 Transformación']];
  const sw = (key, list) => `<div class="sw">${list.map(c => `<button class="${a[key] === c ? 'on' : ''}" style="background:${c}" data-a="ed-set" data-id="${key}|${c}" aria-label="color"></button>`).join('')}</div>`;
  const parts = (field, prev) => `<div class="opts">${PARTS[field].map(o => `<button class="opt ${a[field] === o.id ? 'on' : ''} ${o.l > lv ? 'lock' : ''}" data-a="ed-set" data-id="${field}|${o.id}">
      ${prev ? avatarSVG({...a, [field]:o.id}, 58) : (o.id || '▫️')}<small>${o.l > lv ? medal(o.l).icon + ' ' + medal(o.l).n : o.n}</small></button>`).join('')}</div>`;
  let body = '';
  switch (e.tab){
    case 'piel': body = `<div class="lbl">Color de piel</div>${sw('skin', SKIN)}`; break;
    case 'cara': body = `<div class="lbl">Cara</div>${parts('face', true)}`; break;
    case 'pelo': body = `<div class="lbl">Peinado o sombrero</div>${parts('hair', true)}<div class="lbl">Color</div>${sw('hairC', HAIRC)}`; break;
    case 'camisa': body = `<div class="lbl">Color de camisa</div>${sw('shirt', COLORS)}<div class="lbl">Dibujo</div>${parts('print', false)}`; break;
    case 'piernas': body = `<div class="lbl">Pantalón, falda, vestido o short</div>${parts('bottom', true)}<div class="lbl">${(a.bottom||'pantalon') === 'vestido' ? 'El vestido usa el color de la camisa · Color de' : 'Color'} abajo</div>${sw('pants', COLORS)}<div class="lbl">Zapatos</div>${sw('shoes', COLORS)}`; break;
    case 'listos': body = `<div class="lbl">Elige un estilo y luego personalízalo</div><div class="opts">${PRESETS.map((pr,i) => `<button class="opt" data-a="ed-preset" data-id="${i}">${avatarSVG(pr.a, 64)}<small>${pr.n}</small></button>`).join('')}</div>`; break;
    case 'forma': body = `<div class="lbl">Transfórmate (gratis, se ganan subiendo de nivel)</div><div class="opts">${FORMS.map(F => `<button class="opt ${(a.form || '') === F.id ? 'on' : ''} ${F.l > lv ? 'lock' : ''}" data-a="ed-set" data-id="form|${F.id}">${avatarSVG({...a, form:F.id}, 58)}<small>${F.l > lv ? medal(F.l).icon + ' ' + medal(F.l).n : F.i + ' ' + F.n}</small></button>`).join('')}</div>`; break;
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
  return `<div class="scene">${sceneBG(th)}
    <div class="mtitle"><span style="font-size:36px">${t.emoji}</span>${esc(t.name)}</div>
    <div class="clock" id="clock">${mmss(p.run.limit)}</div>
    <div class="muted">⏱️ Llevas <b id="elapsed">0:00</b> de <span id="limit">${mmss(p.run.limit)}</span></div>
    <div class="bar"><i id="tbar" style="width:0%"></i></div>
    <div class="stage" id="stage">
      <div class="deco">${th.deco}</div>
      <div class="runner" id="runner"><div class="bob">${avatarSVG(p.av, 130)}</div><span class="pet">🐲</span><span class="jetfire">🔥</span></div>
      <div class="boss" id="boss">${th.villain}</div>
    </div>
    ${powerBarHTML(p)}
    <div class="warn2" id="warn">${vEl(th)} está dormido… ¡termina antes de que despierte!</div>
    <button class="btn ok big" data-a="run-done">✅ ¡Terminé!</button>
    <div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap">
      <button class="link adjbtn" data-a="adjust">🔒 Papás: ajustar tiempo</button>
      <button class="link adjbtn" data-a="run-cancel">${armed === 'cancel' ? 'Toca otra vez para cancelar' : 'Cancelar misión'}</button>
    </div>
  </div>`;
}

/* ---------- poderes en la misión ---------- */
const pwOn = (p, id) => !!(p && p.run && p.run.pw && p.run.pw[id] > now());
function powerBarHTML(p){
  const gs = gadgetsFor(level(p)), used = (p.run && p.run.used) || [];
  return `<div class="pwbar"><div class="pwlbl">⚡ Tus poderes <small>(uno de cada uno por misión)</small></div><div class="pwrow">${gs.map(g =>
    `<button class="pw ${pwOn(p, g.id) ? 'act' : used.includes(g.id) ? 'used' : ''}" data-a="power" data-id="${g.id}" data-g="${g.id}" aria-label="${g.n}"><span>${g.i}</span><small>${g.n}</small></button>`).join('')}</div></div>`;
}
function usePower(p, id){
  const g = GADGETS.find(x => x.id === id); if (!p.run || !g) return;
  if (g.l > level(p)) return flash('🔒 Se gana en ' + medal(g.l).n);
  p.run.used = p.run.used || []; p.run.pw = p.run.pw || {};
  if (p.run.used.includes(id)) return flash('Ya usaste ' + g.n + ' en esta misión');
  p.run.used.push(id); p.run.pw[id] = now() + g.ms; save();
  sfx('lvl'); speak('¡' + g.n + '!');
  if (id === 'hielo' || id === 'rayo' || id === 'burbuja') document.querySelectorAll('.proj').forEach(el => el.remove());
  const b = document.querySelector(`[data-g="${id}"]`); if (b){ const r = b.getBoundingClientRect(); burst(r.left + r.width/2, r.top, 8); }
  tickRun();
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
  const shrink = pwOn(p, 'burbuja') ? .45 : pwOn(p, 'turbo') ? .75 : 1;
  $('boss').style.transform = `scale(${(0.6 + frac*2.2) * shrink})`; $('boss').classList.toggle('angry', frac > 0.75 && !pwOn(p, 'hielo') && !pwOn(p, 'rayo'));
  const st = $('stage'); if (st) GADGETS.forEach(g => { const on = pwOn(p, g.id); st.classList.toggle('pw-' + g.id, on); const b = document.querySelector(`[data-g="${g.id}"]`); if (b){ b.classList.toggle('act', on); b.classList.toggle('used', !on && (p.run.used || []).includes(g.id)); } });
  $('warn').textContent = frac < 0.5 ? `${vEl(th)} está dormido… ¡termina antes de que despierte!` : frac < 0.8 ? `¡Apúrate! ${vEl(th)} está creciendo` : `¡Cuidado! ${vEl(th)} casi te alcanza`;
  said[k] = said[k] || {};
  if (frac >= 0.5 && !said[k].a){ said[k].a = 1; speak('¡Apúrate! ' + vEl(th) + ' está creciendo'); }
  if (frac >= 0.8 && !said[k].b){ said[k].b = 1; speak('¡Cuidado! ' + vEl(th) + ' casi te alcanza'); }
  if (left <= 10000) sfx('tick');
  // el villano le lanza cosas al avatar: más seguido mientras más crece
  if (!document.hidden && now() >= nextShot && !pwOn(p, 'hielo') && !pwOn(p, 'rayo')){ nextShot = now() + Math.max(900, 2600 - frac * 1700) + Math.random() * 600; shoot(th, frac); }
}
let nextShot = 0;
function shoot(th, frac){
  const stage = document.getElementById('stage'), boss = document.getElementById('boss'), run = document.getElementById('runner');
  if (!stage || !boss || !run) return;
  const P = cur(), block = pwOn(P, 'escudo') ? 'escudo' : pwOn(P, 'mascota') ? 'mascota' : pwOn(P, 'iman') ? 'iman' : '', fly = pwOn(P, 'jet');
  const S0 = stage.getBoundingClientRect(), B = boss.getBoundingClientRect(), R = run.getBoundingClientRect();
  const low = Math.random() < .55;                                      // bajo → salta · alto → se agacha
  const x0 = B.left - S0.left + B.width * .2, y0 = B.top - S0.top + B.height * .45;
  const yHit = low ? R.bottom - S0.top - 28 : R.top - S0.top + 26;
  const x1 = R.left - S0.left + R.width / 2, xEnd = x1 - 120;
  const el = document.createElement('div'); el.className = 'proj'; el.textContent = pick(PROJ[themeKey(th)] || ['💥']);
  el.style.left = x0 + 'px'; el.style.top = y0 + 'px'; stage.appendChild(el);
  const dur = Math.max(800, 1350 - frac * 500), arc = low ? -40 : -90;
  const anim = el.animate([
    {transform:'translate(-50%,-50%) rotate(0deg)', opacity:1},
    {transform:`translate(calc(-50% + ${(x1 - x0) / 2}px), calc(-50% + ${(yHit - y0) / 2 + arc}px)) rotate(240deg)`, offset:.45},
    {transform:`translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${yHit - y0}px)) rotate(480deg)`, offset:.75},
    {transform:`translate(calc(-50% + ${xEnd - x0}px), calc(-50% + ${yHit - y0 + 30}px)) rotate(640deg)`, opacity:0}
  ], {duration:dur, easing:'linear'});
  anim.onfinish = () => el.remove();
  if (block){ setTimeout(() => { if (!el.isConnected) return; anim.cancel(); const r = el.getBoundingClientRect();
      el.remove(); burst(r.left + r.width/2, r.top + r.height/2, block === 'iman' ? 10 : 5); sfx(block === 'iman' ? 'coin' : 'pop'); }, dur * .6);
    boss.animate([{translate:'0 0'}, {translate:'-14px -8px'}, {translate:'0 0'}], {duration:300}); return; }
  if (fly){ boss.animate([{translate:'0 0'}, {translate:'-14px -8px'}, {translate:'0 0'}], {duration:300}); return; }
  boss.animate([{translate:'0 0'}, {translate:'-14px -8px'}, {translate:'0 0'}], {duration:300});
  setTimeout(() => { if (!run.isConnected) return; run.classList.remove('jump', 'duck'); void run.offsetWidth; run.classList.add(low ? 'jump' : 'duck');
    setTimeout(() => run.classList.remove('jump', 'duck'), 650); }, dur * .5);
}

function lose(p, t){
  const pen = Math.ceil((shares()[t.id] || 0) / 2), d = todayStr();
  dayLog(p, d)[t.id] = {s:'lost', pts:-pen, name:t.name, emoji:t.emoji, at:now()};
  p.run = null; touchP(p); save(); keepAwake(false);
  modal = {type:'lost', pen, th:theme(p), t};
  sfx('bad'); speak(vEl(theme(p)) + ' te ganó. Pierdes ' + pen + ' monedas');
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
  if (g.phase === 'result'){ const r = g.res, p = cur(), inChest = wallet(p) + pendingCoins(p) - r.pts;
    return `<div class="scene result" style="justify-content:center">${sceneBG(th)}${r.win ? '<canvas id="fw" class="fw"></canvas>' : ''}
    <h2 class="wintitle">${r.win ? '¡Venciste ' + vAl(th) + '! 🎉' : '¡' + vEl(th) + ' escapó, pero cumpliste tu misión!'}</h2>
    <div class="earn" id="earn"><span id="earnN">+${r.win ? 0 : r.pts}</span> ${COIN}</div>
    <div class="muted">⏱️ "${esc(g.t.name)}" en ${mmss(g.usedMs)} de ${mmss(g.limitMs)}</div>
    <div class="chestT" id="chestT">${chestSVG(150, chestFill(inChest), 'chestTsvg')}<div class="chestcount"><span id="chestN">${inChest}</span> ${COIN}</div></div>
    <div class="muted" style="font-size:14px">⏳ Las monedas se quedan en tu cofre cuando papá o mamá aprueben tu misión</div>
    <button class="btn ok big" data-a="g-exit">Continuar</button></div>`; }
  return `<div class="scene">${sceneBG(th)}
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
  notify('mission_done', {kid:p.name, task:t.name, emoji:t.emoji, pts, badge:pendingList().length + profiles().reduce((a, q) => a + toDeliver(q).length, 0)});
  sfx('end'); speak((win ? pick(PRAISE) + ' ' : '') + 'Ganaste ' + pts + ' monedas. Ahora pídele a papá o mamá que apruebe tu misión');
  render();
  if (win) celebrate(pts); else setTimeout(() => sfx('coin'), 450);
}

/* ---------- celebración: fuegos artificiales + monedas que vuelan al cofre ---------- */
function fireworks(ms = 5000){
  const cv = document.getElementById('fw'); if (!cv) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr; const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  const COLORS_FW = ['#FFD43B','#FF4D9D','#22D3C5','#8B5CF6','#A3E635','#FF7A59','#38BDF8','#ffffff'];
  const rockets = [], sparks = [], t0 = performance.now(); let last = 0;
  const launch = () => rockets.push({x:W * (.15 + Math.random() * .7), y:H, vy:-(H * .011 + Math.random() * H * .004), c:pick(COLORS_FW), ty:H * (.12 + Math.random() * .3)});
  const boom = r => { const n = 46 + (Math.random() * 20 | 0), c2 = pick(COLORS_FW);
    for (let i = 0; i < n; i++){ const a = Math.PI * 2 * i / n, v = 2 + Math.random() * 3.2; sparks.push({x:r.x, y:r.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:1, c:i % 3 ? r.c : c2}); }
    sfx('pop'); };
  (function frame(t){
    if (!cv.isConnected) return;
    const el = t - t0;
    if (el < ms - 1200 && t - last > 320){ last = t; launch(); if (Math.random() < .4) launch(); }
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--){ const r = rockets[i]; r.y += r.vy; r.vy *= .985;
      ctx.fillStyle = r.c; ctx.beginPath(); ctx.arc(r.x, r.y, 2.6, 0, 7); ctx.fill();
      if (r.y <= r.ty || r.vy > -1){ boom(r); rockets.splice(i, 1); } }
    for (let i = sparks.length - 1; i >= 0; i--){ const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += .06; s.vx *= .985; s.life -= .014;
      if (s.life <= 0){ sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.life; ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, 2.2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (el < ms || sparks.length) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
  })(t0);
}
function celebrate(pts){
  fireworks();
  const nEl = document.getElementById('earnN'), cN = document.getElementById('chestN'), earn = document.getElementById('earn'), chest = document.getElementById('chestT');
  if (!nEl || !earn || !chest) return;
  const start = performance.now(), base = +(cN ? cN.textContent : 0);
  (function count(t){ const k = Math.min(1, (t - start) / 1100); nEl.textContent = '+' + Math.round(pts * k); if (k < 1 && nEl.isConnected) requestAnimationFrame(count); })(start);
  const n = Math.min(14, Math.max(5, Math.round(pts / 2))), per = pts / n;
  setTimeout(() => {
    for (let i = 0; i < n; i++) setTimeout(() => {
      if (!earn.isConnected) return;
      const A = earn.getBoundingClientRect(), B = chest.getBoundingClientRect();
      const c = document.createElement('div'); c.className = 'flycoin'; c.innerHTML = COIN; document.body.appendChild(c);
      const x0 = A.left + A.width / 2, y0 = A.top + A.height / 2, x1 = B.left + B.width / 2, y1 = B.top + B.height * .35, mx = (x0 + x1) / 2 + (Math.random() - .5) * 160;
      c.style.left = x0 + 'px'; c.style.top = y0 + 'px';
      c.animate([{transform:'translate(-50%,-50%) scale(1)'}, {transform:`translate(calc(-50% + ${mx - x0}px), calc(-50% + ${(y1 - y0) * .35 - 90}px)) scale(1.3)`},
                 {transform:`translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0}px)) scale(.5)`}], {duration:750, easing:'ease-in'}).onfinish = () => {
        c.remove(); sfx('coin'); chest.animate([{transform:'scale(1)'}, {transform:'scale(1.12)'}, {transform:'scale(1)'}], {duration:220});
        if (cN) cN.textContent = Math.round(base + per * (i + 1));
        if (i === n - 1){ const sv = document.getElementById('chestTsvg'); if (sv) sv.outerHTML = chestSVG(150, chestFill(base + pts), 'chestTsvg'); }
      };
    }, i * 110);
  }, 900);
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
        <p>Tienes <b>${t.minutes} min</b>. Si el cronómetro llega a cero, ${vel(th)} ${th.villain} crecerá, te ganará y perderás ${Math.ceil((shares()[t.id]||0)/2)} ${COIN}.</p>
        <p>Si terminas a tiempo, peleas contra ${vel(th)} y ganas <b>${shares()[t.id]} ${COIN}</b>.</p>
        <button class="btn ok big" data-a="run-start">▶️ ¡Empezar!</button>
        <button class="link" data-a="close">Ahora no</button>`;
      break;
    }
    case 'lost':
      inner = `<div class="giant" style="font-size:130px">${modal.th.villain}</div><h2>¡${vEl(modal.th)} te ganó!</h2>
        <p>Se acabó el tiempo de "${esc(modal.t.name)}". Pierdes ${modal.pen} ${COIN}. ¡Mañana lo vences!</p>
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
      const t = tasks().find(x => x.id === p.run.taskId), v = modal.newMin || Math.round(p.run.limit/60000);
      inner = `<div class="giant" style="font-size:54px">⏱️</div><h2>Ajustar tiempo</h2>
        <p>${esc(t.name)} · lleva <b>${mmss(now() - p.run.start)}</b> de <b>${mmss(p.run.limit)}</b></p>
        <div class="lbl">Desliza para elegir el tiempo total</div>
        <div class="wheels">${wheel('w-adj', [...Array(180).keys()].map(k => k + 1), v, x => x + ' min')}</div>
        <p id="adj-info" class="muted">${adjInfo(p, v)}</p>
        <button class="btn ok big" data-a="adj-apply">Aplicar a esta misión</button>
        <button class="btn small" style="width:100%;margin-top:8px" data-a="adj-save">Aplicar y guardar como tiempo fijo de "${esc(t.name)}"</button>
        ${modal.msg ? `<p class="good">${modal.msg}</p>` : ''}
        <button class="link" data-a="close">Cerrar</button>`;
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
      inner = `${avatarSVG(p.av, 150)}<div class="giant" style="font-size:64px">${medal(modal.lv).icon}</div><h2>¡${esc(p.name)} subió a ${medal(modal.lv).n}!</h2><p>Juntó todas las monedas de la semana 🏆 Ahora los enemigos son más rápidos ⚡</p>
        ${(() => { const ng = GADGETS.filter(g => g.l === modal.lv), nf = FORMS.find(F => F.l === modal.lv && F.id);
          return `${ng.length ? `<div class="lvnew"><b>🎁 ¡Ganaste ${ng.length} poderes nuevos!</b>${ng.map(g => `<div class="pwcard"><span>${g.i}</span><div><b>${g.n}</b><br><small>${g.d}</small></div></div>`).join('')}</div>` : ''}
          ${nf ? `<div class="lvnew"><b>🦾 Nueva transformación</b><div class="pwcard">${avatarSVG({...p.av, form:nf.id}, 70)}<div><b>${nf.i} ${nf.n}</b><br><small>${nf.d}</small></div></div><button class="btn" data-a="form-now" data-id="${nf.id}">✨ ¡Transformarme!</button></div>` : ''}`; })()}
        ${un.length ? `<p>🔓 Nuevas piezas para el avatar: ${un.join(', ')}</p>` : ''}
        <button class="btn ok" data-a="close">¡Genial!</button>`;
      break;
    }
    case 'parent': mid = false; inner = parentHTML(); break;
    case 'logout':
      inner = `<div class="giant" style="font-size:56px">🚪</div><h2>¿Cerrar sesión?</h2>
        <p>${authUser ? `Cuenta: <b>${esc(authUser.email)}</b><br>` : ''}Tu juego, niveles y tareas quedan guardados en tu cuenta. Para volver a jugar en este dispositivo hay que iniciar sesión otra vez.</p>
        ${modal.busy ? `<p class="muted">Guardando y cerrando sesión…</p>` : `<button class="btn red big" data-a="logout-yes">Sí, cerrar sesión</button>
        <button class="link" data-a="close">Cancelar</button>`}`;
      break;
    case 'taskedit': mid = false; inner = taskEditHTML(); break;
    case 'rwedit': mid = false; inner = rewardEditHTML(); break;
    case 'spend': {
      const p = cur(), avail = wallet(p), rs = rewardsFor(p);
      mid = false;
      inner = `<div class="mhead"><h2>${COIN} Usar monedas</h2><button class="icon" data-a="close" aria-label="Cerrar">✖️</button></div>
        <p class="muted center" style="margin:4px 0 12px">Tienes <b class="bigcoins" style="font-size:22px">${COIN} ${avail}</b> · elige un premio que eligieron papá o mamá</p>
        <div class="spendgrid">${rs.map(r => { const ok = avail >= r.cost; return `<button class="spendcard ${ok ? '' : 'no'}" data-a="${ok ? 'spend-pick' : 'spend-no'}" data-id="${r.id}">
          <span class="re">${r.emoji}</span><b>${esc(r.name)}</b><span class="price">${COIN} ${r.cost}</span>
          <small>${ok ? 'Cambiar' : `Faltan ${r.cost - avail}`}</small></button>`; }).join('')}</div>`;
      break;
    }
    case 'spendok': {
      const r = modal.r, p = cur();
      inner = `<div class="giant">${r.emoji}</div><h2>¿Cambiar ${r.cost} monedas por ${esc(r.name)}?</h2>
        <p>Te quedarán <b>${COIN} ${wallet(p) - r.cost}</b> en tu cofre.</p>
        <button class="btn gold big" data-a="spend-yes">${COIN} Sí, cambiar</button>
        <button class="link" data-a="spend">No, ver otros premios</button>`;
      break;
    }
    case 'pushkid': {
      const p = cur(), on = D.push.kids.includes(p.id), block = pushBlocker();
      inner = `<div class="giant" style="font-size:64px">🔔</div><h2>Avisos de mis misiones</h2>
        <p>Te avisamos a la hora de cada tarea y cuando se te está acabando el tiempo, aunque Runix esté cerrado.</p>
        ${block ? `<p class="warn">${block}</p>` : on || modal.done ? `<p class="good">✅ Avisos activados en este celular</p>` :
          `<button class="btn gold big" data-a="push-me-on">🔔 Activar avisos</button>`}
        ${modal.msg && !modal.done ? `<p class="muted">${modal.msg}</p>` : ''}
        <button class="link" data-a="close">Cerrar</button>`;
      break;
    }
    case 'spent':
      inner = `<div class="giant">${modal.r.emoji}</div><h2>¡Cambiaste tus monedas por ${esc(modal.r.name)}! 🎉</h2>
        <p>Muéstrale esta pantalla a papá o mamá para que te lo den.</p>
        <button class="btn ok big" data-a="close">¡Súper!</button>`;
      break;
  }
  const still = modal.type === lastModalType ? 'still' : '';
  return `<div class="overlay ${mid ? 'mid' : ''} ${still}"><div class="modal ${mid ? 'center' : ''}">${inner}</div></div>`;
}

function parentHTML(){
  const conf = k => armed === k, pend = pendingList(), n = dayN();
  return `<div class="mhead"><h2>🔒 Panel de papás</h2><button class="icon" data-a="close">✖️</button></div>
  ${modal.msg ? `<p class="good">${modal.msg}</p>` : ''}

  <h4>✅ Misiones por aprobar (${pend.length})</h4>
  ${pend.length ? `<ul class="plist">${pend.map(({p,d,tid,x}) => `<li><span>${avatarSVG(p.av, 30)} <b>${esc(p.name)}</b>: ${x.emoji} ${esc(x.name)}
      <small>· ${niceDate(d)} · ${mmss(x.used)} de ${mmss(x.limit)} · +${x.pts}${COIN}</small></span>
      <button class="btn small ok" data-a="approve" data-id="${p.id}|${d}|${tid}">Aprobar</button>
      <button class="btn small grey" data-a="reject" data-id="${p.id}|${d}|${tid}">No la hizo</button></li>`).join('')}</ul>
    <div class="form"><button class="btn ok small" data-a="approve-all">Aprobar todas</button></div>` : '<p class="muted">No hay misiones pendientes.</p>'}

  ${(() => { const rq = profiles().flatMap(p => toDeliver(p).map(e => ({p, ...e}))); return rq.length ? `<h4>🎁 Premios canjeados por entregar (${rq.length})</h4>
    <ul class="plist">${rq.map(({p, d, k, x}) => `<li><span>${avatarSVG(p.av, 30)} <b>${esc(p.name)}</b> cambió ${x.cost} ${COIN} por ${x.emoji} <b>${esc(x.name)}</b> <small>· ${niceDate(x.date || d)}</small></span>
      <button class="btn small ok" data-a="req-ok" data-id="${p.id}|${d}|${k}">Entregado ✅</button><button class="btn small grey" data-a="req-no" data-id="${p.id}|${d}|${k}">Devolver monedas</button></li>`).join('')}</ul>` : ''; })()}

  <h4>📅 Semana: ${niceDate(cyc().start, {day:'numeric', month:'short'})} – ${niceDate(cycleEnd(), {day:'numeric', month:'short'})} · ${n < 1 ? 'empieza mañana' : n <= 7 ? `día ${n} de 7` : `terminó hace ${n - 7} ${n - 7 === 1 ? 'día' : 'días'}`}</h4>
  ${profiles().length ? profiles().map(p => { const full = cycleDays().filter(d => dayFull(p, d)).length, av = available(p);
    return `<div class="weekbox"><div class="row" style="font-size:15px"><b>${esc(p.name)}</b><span>${COIN} ${cyclePoints(p)}  esta semana · 💰 ${av} en el cofre · 🔥 ${full}/7</span></div>
      <div class="form"><select id="rw-${p.id}"><option value="">Entregar un premio…</option>${rewardsFor(p).map(r => `<option value="${r.id}">${r.emoji} ${esc(r.name)} (${r.cost}🪙)${av >= r.cost ? ' ✅' : ` — faltan ${r.cost - av}`}</option>`).join('')}</select>
      <input id="rc-${p.id}" placeholder="…u otro premio"><input id="rs-${p.id}" class="num" type="number" min="0" max="9999" placeholder="🪙">
      <button class="btn small ok" data-a="give" data-id="${p.id}">Entregar</button></div></div>`; }).join('') : '<p class="muted">Aún no hay héroes.</p>'}
  ${canReset() ? `<button class="btn small" style="width:100%" data-a="reset-week">${conf('week') ? 'Toca otra vez: nueva semana (los niveles se conservan)' : '🔁 Reiniciar: empezar nueva semana'}</button>`
    : `<p class="muted" style="font-size:13px">🔁 Podrán reiniciar la semana a partir del ${niceDate(cycleEnd(), {weekday:'long', day:'numeric', month:'short'})} (cada 7 días). Al reiniciar se conservan los niveles y el avatar.</p>`}
  ${S.cfg.history.length ? `<p class="muted" style="font-size:13px">Semanas anteriores: ${S.cfg.history.slice(0,4).map(h => `${niceDate(h.start, {day:'numeric', month:'short'})}–${niceDate(h.end, {day:'numeric', month:'short'})}`).join(' · ')}</p>` : ''}

  <h4>📋 Tareas y horarios (cada día suma 100 ${COIN} por hijo)</h4>
  <p class="muted" style="font-size:13px">Toca una tarea para cambiar su nombre, hora, días, tiempo o para quién es.</p>
  <p class="muted" style="font-size:13px">👈 Desliza una tarea a la izquierda para eliminarla.</p>
  <ul class="plist tlist">${tasks().slice().sort((a,b) => minOf(a.time) - minOf(b.time)).map(t => swipeRow('task', t.id, `
    <div class="trow"><span><b class="ttime">${t.time}</b> ${t.emoji} <b>${esc(t.name)}</b></span><span class="chip small">⏱️ ${t.minutes} min ✏️</span></div>
    <small>${daysText(t.days)} · ${'★'.repeat(t.weight || 1)} · ${esc(whoText(t.who))}</small>`, 'te-open')).join('')}</ul>
  <button class="btn ok" style="width:100%;margin-top:8px" data-a="te-new">➕ Nueva tarea</button>
  <p class="muted" style="font-size:13px">Si se acaba el tiempo, el monstruo quita la mitad de las monedas de esa misión. Durante una misión también pueden ajustar el tiempo con "🔒 Papás: ajustar tiempo".</p>

  <h4>🎁 Premios y monedas</h4>
  <p class="muted" style="font-size:13px">Ustedes deciden cuántas monedas cuesta cada premio. Las que el niño no usa se juntan en su cofre para premios grandes. Toca un premio para editarlo o deslízalo a la izquierda para eliminarlo.</p>
  <ul class="plist tlist">${S.cfg.rewards.slice().sort((a,b) => a.cost - b.cost).map(r => swipeRow('reward', r.id, `
    <div class="trow"><span>${r.emoji} <b>${esc(r.name)}</b></span><span class="chip small">${COIN} ${r.cost} ✏️</span></div>
    <small>${r.cost <= WEEK_MAX ? '🎁 De la semana' : `🏆 Grande · ~${Math.ceil(r.cost / WEEK_MAX)} semanas o más`} · ${esc(whoText(r.who))}</small>`, 'rw-open')).join('')}</ul>
  <button class="btn ok" style="width:100%;margin-top:8px" data-a="rw-new">➕ Nuevo premio</button>

  <h4>🧒 Héroes</h4>
  <ul class="plist">${profiles().length ? profiles().map(p => `<li><span>${avatarSVG(p.av, 30)} ${esc(p.name)}  <small>· ${medal(level(p)).icon} ${medal(level(p)).n} · ${xp(p)}${COIN} ganadas · 💰 ${wallet(p)}</small></span>
    <button class="btn small ok" data-a="pts" data-id="${p.id}|10">+10</button><button class="btn small grey" data-a="pts" data-id="${p.id}|-10">−10</button>
    <button class="del" data-a="del-prof" data-id="${p.id}">${conf('prof'+p.id) ? '¿Seguro? 🗑️' : '🗑️'}</button></li>`).join('') : '<li><span>Aún no hay héroes</span></li>'}</ul>

  <h4>👤 Cuenta de papá o mamá</h4>
  ${!sb ? `<p class="muted" style="font-size:13px">Para crear cuentas y guardar en la nube falta conectar el servidor (Supabase). Pega aquí los datos de tu proyecto una sola vez (o ponlos en <code>config.js</code>).</p>
    <div class="form cloudf"><input id="sv-url" placeholder="Project URL (https://xxxx.supabase.co)" value="${esc(D.server.url)}"><input id="sv-key" placeholder="anon public key" value="${esc(D.server.key)}"><button class="btn small ok" data-a="server-save">Guardar servidor</button></div>`
  : authUser ? `<p class="good">✅ Sesión iniciada como <b>${esc(authUser.email)}</b></p><p class="muted sync" style="font-size:13px">${syncText()}</p>
    <div class="form"><button class="btn small" data-a="cloud-now">☁️ Sincronizar ahora</button><button class="btn small grey" data-a="auth-change">🔑 Cambiar contraseña</button>
    <button class="btn small grey" data-a="logout">🚪 Cerrar sesión</button></div>`
  : `<p class="muted" style="font-size:13px">Sin cuenta: el juego solo se guarda en este dispositivo.</p><button class="btn small ok" style="width:100%" data-a="go-auth">Iniciar sesión o crear cuenta</button>`}

  ${pushPanelHTML()}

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
  const thNow = editor ? (THEMES[editor.theme] || THEMES.monstruos) : theme(p);
  applyTheme(thNow); paintBG(thNow);
  if (game){ app.innerHTML = fightHTML(); return; }
  if (editor){ app.innerHTML = editorHTML(); return; }
  if (view === 'auth' || needAuth()){ app.innerHTML = authHTML(); return; }
  if (!modal && queued.length) modal = queued.shift();
  if (modal && modal.type === 'levelup' && !modal.played){ modal.played = 1; setTimeout(() => { sfx('lvl'); speak('¡Subiste de nivel!'); }, 200); }
  app.innerHTML = (p && p.run ? runHTML(p) : view === 'home' ? homeHTML() : profilesHTML()) + modalHTML();
  lastModalType = modal ? modal.type : null;
  keepAwake(!!(p && p.run));
  if (p && p.run) tickRun();
  if (modal && modal.type === 'pin'){ const i = document.getElementById('pin'); if (i) i.focus(); }
  initWheels();
  updateBadge();
}

const val = id => (document.getElementById(id) || {}).value || '';
const openEditor = p => { editor = p ? {a:{...p.av}, pid:p.id, tab:'piel', theme:p.theme} : {a:defaultAvatar(), pid:null, name:'', theme:'monstruos', tab:'listos'}; };
const findP = id => profiles().find(x => x.id === id);

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id;
  if (swSuppress){ e.preventDefault(); return; }                                   // venía de deslizar, no es un toque
  const openRow = el.closest('.swipe.open'); if (openRow && a !== 'sw-del'){ openRow.classList.remove('open'); return; }
  if (!['del-prof','reset','run-cancel','reset-week','te-del','rw-del'].includes(a)) armed = null;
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
      const lv = editor.pid ? level(findP(editor.pid)) : 1, part = k === 'form' ? FORMS.find(o => o.id === v) : PARTS[k] && PARTS[k].find(o => o.id === v);
      if (part && part.l > lv){ editor.err = `🔒 Se desbloquea en nivel ${medal(part.l).icon} ${medal(part.l).n}`; sfx('bad'); break; }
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
    case 'power': usePower(p, id); return;
    case 'form-now': { const q = findP(modal.pid); if (q){ q.av = {...q.av, form:id}; touchP(q); save(); } modal = null; sfx('lvl'); speak('¡Transformación!'); break; }
    case 'form': {
      const F = FORMS.find(x => x.id === id), lv = level(p);
      if (!F) break; if (F.l > lv){ flash('🔒 Se gana en ' + medal(F.l).icon + ' ' + medal(F.l).n); sfx('bad'); return; }
      p.av = {...p.av, form:id}; touchP(p); save(); sfx('lvl'); speak(id ? '¡Transformación! ' + F.n : 'Volviste a la normalidad');
      const r = document.querySelector('.hero svg'); if (r){ const b = r.getBoundingClientRect(); burst(b.left + b.width/2, b.top + b.height/2, 14); }
      break;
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
    case 'adj-apply': case 'adj-save': {
      if (!p || !p.run) break;
      const v = wheelVals['w-adj'] || Math.round(p.run.limit/60000), el = now() - p.run.start;
      p.run.limit = Math.max(el + 60000, v*60000); touchP(p);
      if (a === 'adj-save'){ const t = tasks().find(x => x.id === p.run.taskId); if (t){ t.minutes = v; touchCfg(); } }
      save(); modal.newMin = v; modal.msg = a === 'adj-save' ? `Listo: ${v} min, guardado como tiempo fijo ✅` : `Listo: ahora son ${v} min ✅`; sfx('ok'); break;
    }
    case 'say': { const t = tasks().find(k => k.id === id); if (t) speak(t.name + '. Tienes ' + t.minutes + ' minutos', true); return; }
    case 'g-exit': game = null; break;
    case 'parent': modal = {type:'pin', next:'parent'}; break;
    case 'pin-ok': modal = val('pin') === S.cfg.pin ? {type:modal.next || 'parent'} : {type:'pin', next:modal.next, err:true}; break;
    case 'close': modal = null; break;
    case 'approve': { const [pid,d,tid] = id.split('|'), q = findP(pid), x = q && ((q.log || {})[d] || {})[tid];
      approve(pid, d, tid); modal.msg = `Misión aprobada: monedas al cofre ${COIN}✅`; save(); sfx('coin');
      if (x) notify('approved', {profileId:pid, task:x.name, emoji:x.emoji, pts:x.pts}); updateBadge(); break; }
    case 'approve-all': pendingList().forEach(({p:q,d,tid,x}) => { approve(q.id, d, tid); notify('approved', {profileId:q.id, task:x.name, emoji:x.emoji, pts:x.pts}); });
      modal.msg = 'Todas aprobadas ✅'; save(); sfx('ok'); updateBadge(); break;
    case 'reject': { const [pid,d,tid] = id.split('|'); reject(pid, d, tid); modal.msg = 'Misión regresada: el niño puede volver a intentarla'; save(); break; }
    case 'give': {
      const q = findP(id); if (!q) return;
      const r = S.cfg.rewards.find(k => k.id === val('rw-'+id)), custom = val('rc-'+id).trim(), cst = Math.max(0, parseInt(val('rs-'+id)) || 0);
      const prize = custom ? {emoji:'🎁', name:custom, cost:cst} : r ? {id:r.id, emoji:r.emoji, name:r.name, cost:r.cost} : null;
      if (!prize){ flash('Elijan un premio o escriban otro'); return; }
      if (available(q) < prize.cost){ modal.msg = `⚠️ A ${esc(q.name)} le faltan ${prize.cost - available(q)} ${COIN} para ${prize.emoji} ${esc(prize.name)}.`; break; }
      deliverPrize(q, prize); save(); sfx('ok');
      modal.msg = `🎁 Entregado a ${esc(q.name)}: ${prize.emoji} ${esc(prize.name)} (−${prize.cost} ${COIN}) ✅`; break;
    }
    case 'push-parent': case 'push-kid': {
      const on = a === 'push-parent' ? !D.push.parent : !D.push.kids.includes(id);
      modal.msg = '⏳ Un momento…'; render();
      pushToggle(a === 'push-parent' ? 'parent' : 'kid', id, on).then(r => { if (modal){ modal.msg = r.msg; render(); } updateBadge(); });
      return;
    }
    case 'push-me': modal = {type:'pushkid'}; break;
    case 'push-me-on': {
      modal.msg = '⏳ Un momento…'; render();
      pushToggle('kid', p.id, true).then(r => { if (modal){ modal.msg = r.msg; modal.done = r.ok; render(); } });
      return;
    }
    case 'req-ok': case 'req-no': {
      const [pid, d, k] = id.split('|'), q = findP(pid), x = q && ((q.log || {})[d] || {})[k]; if (!x) break;
      if (a === 'req-no'){ x.s = 'rejected'; x.at = now(); modal.msg = `↩️ Se devolvieron ${x.cost} monedas al cofre de ${esc(q.name)}`; }
      else { deliverPrize(q, x, x); sfx('ok'); modal.msg = `🎁 ${x.emoji} ${esc(x.name)} entregado a ${esc(q.name)} ✅`; }
      save(); break;
    }
    case 'spend': modal = {type:'spend'}; break;
    case 'spend-no': { const r = S.cfg.rewards.find(k => k.id === id); if (r) flash(`Te faltan ${r.cost - wallet(p)} monedas`); sfx('bad'); return; }
    case 'spend-pick': { const r = S.cfg.rewards.find(k => k.id === id); if (r && wallet(p) >= r.cost){ modal = {type:'spendok', r}; sfx('pop'); } break; }
    case 'spend-yes': {
      const r = modal.r; if (!r || wallet(p) < r.cost){ modal = {type:'spend'}; break; }
      spendCoins(p, r); if (p.goal === r.id) p.goal = null; touchP(p); save();
      notify('spent', {kid:p.name, reward:r.name, emoji:r.emoji, cost:r.cost, badge:pendingList().length + profiles().reduce((a, q) => a + toDeliver(q).length, 0)});
      modal = {type:'spent', r}; sfx('coin'); setTimeout(() => sfx('end'), 250); burst(innerWidth/2, innerHeight/2, 24);
      speak('¡Cambiaste tus monedas por ' + r.name + '! Muéstrale a papá o mamá'); break;
    }
    case 'set-goal': p.goal = id || null; touchP(p); save(); if (id) sfx('pop'); break;
    case 'reset-week':
      if (!canReset()) break;
      if (armed !== 'week'){ armed = 'week'; break; }
      armed = null; resetCycle(); save(); modal.msg = `Nueva semana: ${niceDate(cyc().start, {day:'numeric', month:'short'})} – ${niceDate(cycleEnd(), {day:'numeric', month:'short'})} ✅`; break;
    case 'te-new': modal = {type:'taskedit', t:newTask()}; break;
    case 'te-open': { const t = tasks().find(x => x.id === id); if (t) modal = {type:'taskedit', t:clone(t)}; break; }
    case 'te-back': modal = {type:'parent'}; break;
    case 'te-emoji': modal.t.emoji = id; sfx('pop'); break;
    case 'te-day': { const d = +id, ds = modal.t.days; modal.t.days = ds.includes(d) ? ds.filter(x => x !== d) : [...ds, d].sort(); break; }
    case 'te-days': modal.t.days = id === 'all' ? [1,2,3,4,5,6,7] : id === 'lv' ? [1,2,3,4,5] : [6,7]; break;
    case 'te-w': modal.t.weight = +id; break;
    case 'te-who': { const w = modal.t.who; modal.t.who = id === 'all' ? [] : w.includes(id) ? w.filter(x => x !== id) : [...w, id]; break; }
    case 'te-save': {
      const t = modal.t; t.name = (t.name || '').trim();
      if (!t.name){ modal.err = 'Escribe el nombre de la tarea.'; break; }
      if (!t.days.length){ modal.err = 'Elige al menos un día.'; break; }
      if (t.id){ const i = tasks().findIndex(x => x.id === t.id); if (i >= 0) S.cfg.tasks[i] = t; }
      else { t.id = uid(); tasks().push(t); }
      touchCfg(); save(); sfx('ok'); modal = {type:'parent', msg:`"${t.name}" guardada: ${t.time}, ${daysText(t.days).toLowerCase()}, ${t.minutes} min ✅`}; break;
    }
    case 'te-del':
      if (armed !== 'tedel'){ armed = 'tedel'; break; }
      armed = null; S.cfg.tasks = tasks().filter(t => t.id !== modal.t.id); touchCfg(); save(); modal = {type:'parent', msg:'Tarea borrada'}; break;
    case 'rw-new': modal = {type:'rwedit', r:newReward()}; break;
    case 'rw-open': { const r = S.cfg.rewards.find(x => x.id === id); if (r) modal = {type:'rwedit', r:clone(r)}; break; }
    case 'rw-back': modal = {type:'parent'}; break;
    case 'rw-emoji': modal.r.emoji = id; sfx('pop'); break;
    case 'rw-who': { const w = modal.r.who; modal.r.who = id === 'all' ? [] : w.includes(id) ? w.filter(x => x !== id) : [...w, id]; break; }
    case 'rw-save': {
      const r = modal.r; r.name = (r.name || '').trim(); r.cost = wheelVals['w-cost'] || r.cost;
      if (!r.name){ modal.err = 'Escribe el nombre del premio.'; break; }
      if (r.id){ const i = S.cfg.rewards.findIndex(x => x.id === r.id); if (i >= 0) S.cfg.rewards[i] = r; }
      else { r.id = uid(); S.cfg.rewards.push(r); }
      touchCfg(); save(); sfx('ok'); modal = {type:'parent', msg:`${r.emoji} "${esc(r.name)}" guardado: ${r.cost} ${COIN} ✅`}; break;
    }
    case 'rw-del':
      if (armed !== 'rwdel'){ armed = 'rwdel'; break; }
      armed = null; S.cfg.rewards = S.cfg.rewards.filter(x => x.id !== modal.r.id); touchCfg(); save(); modal = {type:'parent', msg:'Premio borrado'}; break;
    case 'sw-del': {
      const [kind, did] = id.split('|'), list = kind === 'task' ? S.cfg.tasks : S.cfg.rewards, i = list.findIndex(x => x.id === did); if (i < 0) break;
      const item = list[i]; list.splice(i, 1); lastDel = {kind, item, i}; touchCfg(); save(); sfx('bad');
      modal.msg = `🗑️ ${kind === 'task' ? 'Tarea' : 'Premio'} "${esc(item.name)}" ${kind === 'task' ? 'eliminada' : 'eliminado'} <button class="link undo" data-a="undo-del">↩️ Deshacer</button>`; break;
    }
    case 'undo-del': {
      if (!lastDel) break; const list = lastDel.kind === 'task' ? S.cfg.tasks : S.cfg.rewards;
      list.splice(Math.min(lastDel.i, list.length), 0, lastDel.item); modal.msg = `↩️ "${esc(lastDel.item.name)}" recuperado`; lastDel = null; touchCfg(); save(); break;
    }
    case 'pts': { const [pid, n] = id.split('|'), q = findP(pid); if (q){ adjustPoints(q, +n); save(); } break; }
    case 'del-prof':
      if (armed !== 'prof'+id){ armed = 'prof'+id; break; }
      armed = null; { const q = findP(id); if (q){ q.deleted = true; touchP(q); } } if (D.current === id){ D.current = null; saveDevice(); view = 'profiles'; } save(); break;
    case 'toggle-sound': D.sound = !D.sound; saveDevice(); break;
    case 'toggle-voice': D.voice = !D.voice; saveDevice(); break;
    case 'set-pin': { const np = val('new-pin').trim(); modal.msg = np.length >= 4 ? (S.cfg.pin = np, touchCfg(), save(), 'PIN actualizado ✅') : 'El PIN debe tener al menos 4 números'; break; }
    case 'cloud-now': sync(true); return;
    case 'go-auth': modal = null; view = 'auth'; authMode = 'login'; authErr = ''; authMsg = ''; break;
    case 'auth-change': modal = null; view = 'auth'; authMode = 'newpass'; authErr = ''; authMsg = ''; break;
    case 'auth-mode': authMode = id; authErr = ''; if (id !== 'login') authMsg = ''; break;
    case 'auth-login': case 'auth-signup': case 'auth-forgot': case 'auth-newpass': case 'auth-resend': authAction(a.slice(5)); return;
    case 'auth-skip': D.skipAuth = true; saveDevice(); view = cur() ? 'home' : 'profiles'; break;
    case 'logout': modal = {type:'logout'}; break;
    case 'logout-yes': logout(); return;
    case 'server-save': {
      const url = val('sv-url').trim(), key = val('sv-key').trim();
      if (!/^https:\/\/.+/.test(url) || key.length < 20){ modal.msg = '⚠️ Revisa la URL (https://…) y la anon key'; break; }
      D.server = {url, key}; saveDevice(); initAuth(); modal = null; view = 'auth'; authMode = 'signup'; break;
    }
    case 'reset':
      if (armed !== 'reset'){ armed = 'reset'; break; }
      armed = null; S = defaults(); touchCfg(); D.current = null; saveDevice(); view = 'profiles'; modal = null; save(); break;
  }
  render();
});

document.addEventListener('input', e => {
  if (e.target.id === 'ed-name' && editor) editor.name = e.target.value;
  if (e.target.id === 'te-name' && modal && modal.type === 'taskedit') modal.t.name = e.target.value;
  if (e.target.id === 'rw-name' && modal && modal.type === 'rwedit') modal.r.name = e.target.value;
  if (e.target.id === 'au-email') authEmail = e.target.value.trim();
});
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.e; if (!k) return;
  const [field, id] = k.split('|'), t = tasks().find(x => x.id === id); if (!t) return;
  t[field] = Math.max(1, Math.min(3, parseInt(e.target.value) || 1)); touchCfg();
  modal.msg = 'Cambios guardados ✅'; save(); render();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (view === 'auth' || needAuth()) && !authBusy){ const b = document.querySelector('.authcard .btn.big'); if (b) b.click(); return; }
  if (e.key === 'Enter' && modal && modal.type === 'pin'){ modal = val('pin') === S.cfg.pin ? {type:modal.next || 'parent'} : {type:'pin', next:modal.next, err:true}; render(); }
});

// Cronómetro: sigue corriendo aunque se bloquee la pantalla o se cierre la app
setInterval(() => { tickFight(); tickRun(); }, 250);
let lastDay = todayStr();
setInterval(() => { if (todayStr() !== lastDay){ lastDay = todayStr(); if (!modal && !game && !editor) render(); } }, 60000);
setInterval(() => { if (!document.hidden) sync(); }, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden){ sync(); if (!modal && !game && !editor) render(); } });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
initAuth();
function openFromLink(href){
  const go = new URL(href, location.href).searchParams.get('go');
  if (go === 'parent'){ modal = {type:'pin', next:'parent'}; }
  if (go === 'premios' && cur()){ view = 'home'; tab = 'premios'; }
  if (go) history.replaceState(null, '', location.pathname);
}
openFromLink(location.href);
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'open'){ openFromLink(e.data.url); render(); } });
render();
