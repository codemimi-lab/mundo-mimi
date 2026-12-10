// Sonido sintetizado con WebAudio: sin archivos, sin descargas.
let ctx = null;
let master = null;
let musica = null;
let muted = false;

export function initAudio() {
  if (ctx) { ctx.resume && ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

// un tono suave
function tono(freq, dur = 0.12, tipo = 'sine', vol = 0.18, cuando = 0) {
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime + cuando;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

// efectos
export const sfx = {
  paso() { tono(180 + Math.random() * 60, 0.05, 'triangle', 0.05); },
  click() { tono(660, 0.07, 'square', 0.08); tono(880, 0.07, 'square', 0.06, 0.05); },
  abrir() { tono(520, 0.09); tono(780, 0.1, 'sine', 0.15, 0.07); },
  dialogo() { tono(740, 0.08, 'triangle', 0.12); },
  comer() { tono(320, 0.09, 'sawtooth', 0.1); tono(400, 0.1, 'sawtooth', 0.1, 0.1); tono(520, 0.14, 'sine', 0.14, 0.2); },
  cocinar() { tono(240, 0.3, 'sawtooth', 0.06); },
  agua() { // chapoteo: ruido filtrado
    if (!ctx) return;
    const len = 0.5, rate = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len * rate, rate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    const g = ctx.createGain(); g.gain.value = 0.5;
    src.connect(f); f.connect(g); g.connect(master); src.start();
  },
  moneda() { tono(988, 0.08, 'square', 0.1); tono(1319, 0.2, 'square', 0.12, 0.08); },
  manana() { [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.35, 'sine', 0.12, i * 0.14)); },
  noche() { [784, 659, 523, 392].forEach((f, i) => tono(f, 0.4, 'sine', 0.1, i * 0.18)); },
  escribir() { tono(1200 + Math.random() * 400, 0.04, 'square', 0.03); },
  enviar() { tono(880, 0.1); tono(1174, 0.12, 'sine', 0.14, 0.08); },
  error() { tono(220, 0.15, 'sawtooth', 0.1); tono(180, 0.2, 'sawtooth', 0.1, 0.12); },
};

// música ambiente: arpegio suave en bucle, distinto de día y de noche
const ESCALA_DIA = [262, 294, 330, 392, 440, 523];
const ESCALA_NOCHE = [220, 247, 262, 330, 392];
export function startMusic(noch = false) {
  if (!ctx || musica) return;
  const escala = noch ? ESCALA_NOCHE : ESCALA_DIA;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  g.connect(master);
  let paso = 0;
  musica = setInterval(() => {
    if (muted) return;
    const t = ctx.currentTime;
    const f = escala[[0, 2, 4, 2, 5, 3][paso % 6]] * (noch ? 0.5 : 1);
    const o = ctx.createOscillator();
    const eg = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    eg.gain.setValueAtTime(0.0001, t);
    eg.gain.linearRampToValueAtTime(0.5, t + 0.05);
    eg.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    o.connect(eg); eg.connect(g);
    o.start(t); o.stop(t + 0.9);
    paso++;
  }, 900);
}
export function setMusicNight(noch) {
  if (musica) { clearInterval(musica); musica = null; }
  startMusic(noch);
}
