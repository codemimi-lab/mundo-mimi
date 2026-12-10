// Narrador: voz del navegador (speechSynthesis), sin librerías externas.
// Los perfiles reproducen las 6 voces de muestra (public/prueba-voces.html):
// la voz base es "español" del sistema; el carácter se logra con pitch y rate.
export const NARRADORES = {
  1: { nombre: 'Narrador clásico',   pitch: 1.0,  rate: 1.0,  PreferFemenina: false },
  2: { nombre: 'Cuento alegre',      pitch: 1.25, rate: 1.1,  PreferFemenina: false },
  3: { nombre: 'Cuentacuentos fem.', pitch: 1.35, rate: 0.95, PreferFemenina: true },
  4: { nombre: 'Voz joven latina',   pitch: 1.2,  rate: 1.2,  PreferFemenina: false },
  5: { nombre: 'Narrador grave',     pitch: 0.55, rate: 0.9,  PreferFemenina: false },
  6: { nombre: 'Épica de cine',      pitch: 0.35, rate: 0.78, PreferFemenina: false },
};

let perfil = Number(localStorage.getItem('mimi-narrador') || 1);
let silencioso = false;
let vozCache = null;

function elegirVoz(p) {
  const voces = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  if (!voces.length) return null;
  if (!vozCache || vozCache.length !== voces.length) vozCache = voces;
  const es = vozCache.filter(v => (v.lang || '').toLowerCase().startsWith('es'));
  if (!es.length) return null;
  const femen = v => /margarita|paulina|monica|penelope|female|marisol|laura|helena|sabina|loles|angelica|es-ES/i.test(v.name);
  const masc = v => /jorge|diego|carlos|raul|male|enrique|alvaro|pablo|juan/i.test(v.name);
  if (p.PreferFemenina) return es.find(femen) || es[0];
  return es.find(masc) || es[0];
}

export function setNarrador(n) { perfil = n; localStorage.setItem('mimi-narrador', String(n)); }
export function narradorActual() { return perfil; }
export function toggleNarrador() { silencioso = !silencioso; if (silencioso && window.speechSynthesis) speechSynthesis.cancel(); return silencioso; }
export function narradorDisponible() { return !!(window.speechSynthesis && elegirVoz(NARRADORES[perfil] || NARRADORES[1])); }

export function narrar(texto) {
  if (silencioso || !window.speechSynthesis || !texto) return;
  const p = NARRADORES[perfil] || NARRADORES[1];
  const u = new SpeechSynthesisUtterance(String(texto)
    .replace(/[⚡🌍🏙️]/g, '')
    .replace(/\.\.\.$/, '.'));
  const v = elegirVoz(p);
  if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'es-ES'; }
  u.pitch = p.pitch; u.rate = p.rate; u.volume = 1;
  speechSynthesis.speak(u);
}
export function silenciarNarrador() { if (window.speechSynthesis) speechSynthesis.cancel(); }
