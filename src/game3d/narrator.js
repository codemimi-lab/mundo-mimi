// Narrador de Mundo Mimi.
// Voz elegida por Mimi: perfil 4 "voz joven latina" (es-la, tono joven y rápido).
// Las frases fijas de la historia suenan con audios pregrabados (garantizados sin instalar nada);
// para texto dinámico se usa la voz del sistema si existe (speechSynthesis).
export const NARRADORES = {
  1: { nombre: 'Narrador clásico',   pitch: 1.0,  rate: 1.0,  femenina: false },
  2: { nombre: 'Cuento alegre',      pitch: 1.25, rate: 1.1,  femenina: false },
  3: { nombre: 'Cuentacuentos fem.', pitch: 1.35, rate: 0.95, femenina: true },
  4: { nombre: 'Voz joven latina',   pitch: 1.18, rate: 1.12, femenina: false },
  5: { nombre: 'Narrador grave',     pitch: 0.55, rate: 0.9,  femenina: false },
  6: { nombre: 'Épica de cine',      pitch: 0.35, rate: 0.78, femenina: false },
};

let perfil = Number(localStorage.getItem('mimi-narrador') || 4); // ¡Mimi eligió la 4!
let silencioso = false;
let vozCache = null;

const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

// Frases de la historia de la tormenta (la primera usa el nombre del jugador)
export function lineasTormenta(nombre) {
  return [
    `Esta es la historia de ${nombre}.`,
    'Una noche, el cielo se oscureció de golpe.',
    'El viento aullaba. La lluvia caía sin parar.',
    '¡Crac! Un rayo partió la noche en dos.',
    'La tormenta era brutal. Y tu hogar se derrumbó.',
    'Al amanecer, solo quedaban escombros.',
    'Pero no todo está perdido: puedes empezar de nuevo.',
  ];
}

// Audios pregrabados: voz 4 para chica, voz 5 para chico.
const mkClips = (dir) => { const m = {}; lineasTormenta('Mimi').forEach((t, i) => { m[norm(t)] = `/voces/${dir}/${i + 1}.wav`; }); return m; };
const CLIPS = { 4: mkClips('historia4'), 5: mkClips('historia5') };

// Regla de Mimi: si el personaje es chica → narrador 4; si es chico → narrador 5
export function setNarradorPorGenero(g) { perfil = g === 'chico' ? 5 : 4; return perfil; }

function elegirVoz(p) {
  const voces = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  if (!voces.length) return null;
  if (!vozCache || vozCache.length !== voces.length) vozCache = voces;
  const es = vozCache.filter(v => (v.lang || '').toLowerCase().startsWith('es'));
  if (!es.length) return null;
  const latam = v => /es-(41|mx|ar|co|us|pr|pe|cl)/i.test(v.lang) || /paola|monica|es-mx|google español/i.test(v.name);
  const femen = v => /margarita|paulina|penelope|female|marisol|laura|helena|sabina/i.test(v.name);
  return es.find(latam) || es.find(femen) || es[0];
}

export function setNarrador(n) { perfil = n; localStorage.setItem('mimi-narrador', String(n)); }
export function narradorActual() { return perfil; }
export function toggleNarrador() { silencioso = !silencioso; if (silencioso) silenciarNarrador(); return silencioso; }
export function narradorDisponible() {
  return !!(window.speechSynthesis && elegirVoz(NARRADORES[perfil] || NARRADORES[4])) || true; // los clips siempre funcionan
}

export function narrar(texto) {
  if (silencioso || !texto) return Promise.resolve();
  const clip = (CLIPS[perfil] && CLIPS[perfil][norm(texto)]) || CLIPS[4][norm(texto)];
  if (clip) {
    return new Promise((res) => {
      const a = new Audio(clip);
      let done = false;
      const fin = () => { if (!done) { done = true; skipFn = null; a.pause(); res(); } };
      a.onended = fin;
      a.onerror = fin;
      audioActual = a;
      skipFn = () => { try { a.pause(); } catch {} fin(); };
      a.play().catch(fin);
    });
  }
  // texto dinámico → voz del sistema si hay
  return new Promise((res) => {
    if (!window.speechSynthesis) { res(); return; }
    const p = NARRADORES[perfil] || NARRADORES[4];
    const u = new SpeechSynthesisUtterance(String(texto).replace(/[⚡🌍🏙️🪙💼☀️🌙]/g, ''));
    const v = elegirVoz(p);
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'es-419'; }
    u.pitch = p.pitch; u.rate = p.rate; u.volume = 1;
    u.onend = res; u.onerror = res;
    speechSynthesis.speak(u);
  });
}
let audioActual = null;
let skipFn = null;
export function saltarFrase() { if (skipFn) skipFn(); }
export function silenciarNarrador() {
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (audioActual) { try { audioActual.pause(); } catch {} }
  if (skipFn) skipFn();
}
