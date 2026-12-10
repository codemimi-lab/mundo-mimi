// Interfaz del taller de personaje (HTML nítido + preview 3D).
import { App } from './main.js';
import { GameState, CITIES } from '../game/data.js';
import { HAIR_3D, GENDER_HAIRS, HAIR_COLORS, FACES_3D, OUTFITS_3D, GENDER_OUTFITS, OUTFIT_COLORS } from './doll.js';
import { narrar, narradorDisponible } from './narrator.js';

const ROPA_HEX = OUTFIT_COLORS;

export class UI {
  constructor(root) {
    this.root = root;
    this.app = new App(document.getElementById('scene-mount'));
    window.__mimi = this.app; // referencia para depurar/probar desde la consola
    this.p = { gender: 'chica', hair: 0, face: 0, hairColor: 1, outfit: 0, color: 0 };
    GameState.player = this.p;
    this.screen('create');
  }

  screen(name) {
    this.root.querySelectorAll('.screen').forEach(s => s.classList.toggle('hidden', s.dataset.screen !== name));
    const game = name === 'game';
    for (const id of ['hud-top', 'hud-ctrl', 'hud-where']) {
      const el = document.getElementById(id);
      if (el) el.style.display = game ? '' : 'none';
    }
    if (!game) { const h = document.getElementById('hud-hint'); if (h) h.style.display = 'none'; }
    document.body.dataset.ui = name;
  }

  // ---------- TALLER ----------
  create() {
    const box = this.root.querySelector('#create-body');
    box.innerHTML = '';
    const genSel = this.seg('Género', ['chica', 'chico'], this.p.genderIdx ?? 0, (i) => {
      this.p.gender = ['chica', 'chico'][i];
      this.p.genderIdx = i;
      this.p.hair = GENDER_HAIRS[this.p.gender][0];
      this.p.outfit = 0;
      this.create();
    });
    box.append(genSel);
    // PEINADO: todas las opciones visibles como botones
    const hairs = GENDER_HAIRS[this.p.gender];
    box.append(this.grid('Peinado', hairs.map(h => HAIR_3D[h]), hairs.indexOf(this.p.hair) < 0 ? 0 : hairs.indexOf(this.p.hair), (i) => { this.p.hair = hairs[i]; this.refresh(); this.create(); }));
    box.append(this.grid('Color de pelo', HAIR_COLORS.map(c => c.n), this.p.hairColor, (i) => { this.p.hairColor = i; this.refresh(); this.pick(box); }));
    box.append(this.grid('Rostro', FACES_3D, this.p.face, (i) => { this.p.face = i; this.refresh(); this.pick(box); }));
    box.append(this.grid('Ropa', GENDER_OUTFITS[this.p.gender].map(o => OUTFITS_3D[o]), GENDER_OUTFITS[this.p.gender].indexOf(this.p.outfit) < 0 ? 0 : GENDER_OUTFITS[this.p.gender].indexOf(this.p.outfit), (i) => { this.p.outfit = GENDER_OUTFITS[this.p.gender][i]; this.refresh(); this.pick(box); }));
    box.append(this.grid('Color de ropa', ROPA_HEX.map(() => ''), this.p.color, (i) => { this.p.color = i; this.refresh(); this.pick(box); }, true));
    this.pick(box);
  }

  // pinta los puntos de color y marca selección
  pick(box) {
    box.querySelectorAll('.sw').forEach((el, i) => el.classList.toggle('on', i === this.p.color));
  }

  seg(label, opts, idx, on) {
    const w = this.field(label);
    opts.forEach((o, i) => w.append(this.btn(o, i === idx, () => on(i))));
    return w;
  }

  grid(label, opts, idx, on, colorSwatches) {
    const w = this.field(label);
    const row = document.createElement('div'); row.className = 'opts';
    opts.forEach((o, i) => {
      if (colorSwatches) {
        const b = document.createElement('button');
        b.className = 'sw'; b.style.background = '#' + ROPA_HEX[i].toString(16).padStart(6, '0');
        b.onclick = () => { row.querySelectorAll('.sw').forEach((x, j) => x.classList.toggle('on', j === i)); on(i); };
        if (i === idx) b.classList.add('on');
        row.append(b);
      } else {
        row.append(this.btn(o, i === idx, () => { [...row.children].forEach((x, j) => x.classList.toggle('on', j === i)); on(i); }));
      }
    });
    w.append(row);
    return w;
  }

  btn(label, on, onclick) {
    const b = document.createElement('button');
    b.className = 'opt' + (on ? ' on' : '');
    b.textContent = label; b.onclick = onclick;
    return b;
  }

  field(label) {
    const f = document.createElement('div'); f.className = 'field';
    const h = document.createElement('div'); h.className = 'flabel'; h.textContent = label;
    f.append(h);
    return f;
  }

  // botones como "etiquetas" legibles (los campos usan .opt)

  refresh() {
    this.app.setPreview(this.root.querySelector('#preview'), {
      gender: this.p.gender, hair: this.p.hair, hairColor: HAIR_COLORS[this.p.hairColor]?.c,
      outfit: this.p.outfit, outfitColor: ROPA_HEX[this.p.color], face: this.p.face, scale: 1.25,
    });
    GameState.name = this.root.querySelector('#pname')?.value.trim() || 'Mimi';
    GameState.player = this.p;
  }

  // ---------- TORMENTA ----------
  storm() {
    this.screen('storm');
    const txt = this.root.querySelector('#storm-text');
    const lines = [
      `Esta es la historia de ${GameState.name}.`,
      'Una noche, el cielo se oscureció de golpe...',
      'El viento aullaba. La lluvia caía sin parar.',
      '¡CRACK! Un rayo partió la noche en dos.',
      'La tormenta era brutal... y tu hogar se derrumbó.',
      'Al amanecer, solo quedaban escombros.',
      'Pero no todo está perdido: puedes empezar de nuevo.',
    ];
    let i = 0;
    txt.textContent = lines[0];
    narrar(lines[0]);
    const aviso = this.root.querySelector('#storm-narrador');
    if (aviso) aviso.textContent = narradorDisponible()
      ? '🔊 El narrador está leyendo… (pulsa N para silenciar)'
      : '🔇 Este navegador no tiene voces en español todavía';
    clearInterval(this._st);
    this._st = setInterval(() => {
      i++; if (i >= lines.length) { clearInterval(this._st); this.root.querySelector('#storm-next').style.display = 'inline-block'; return; }
      txt.textContent = lines[i];
      narrar(lines[i]);
    }, 3800);
  }

  // ---------- ELIGIUDAD ----------
  choose() {
    const box = this.root.querySelector('[data-screen="choose"] .opts-cards');
    box.innerHTML = '';
    CITIES.forEach((c, i) => {
      const card = document.createElement('button');
      card.className = 'card';
      const extra = c.park ? '🌳 Gran parque con estanque' : c.statue ? '🏹 Estatua del Gran Arquero' : '⭐ La clásica: hotel, dulcería, farmacia y gimnasio';
      card.innerHTML = `<div class="cnum">${i + 1}</div><h3>${c.name}</h3><p>${extra}</p><p class="cmut">4 edificios · 12 casas con patio · tu mansión</p>`;
      card.onclick = () => { GameState.city = i; this.go(); };
      box.append(card);
    });
    this.screen('choose');
  }

  go() {
    this.screen('game');
    this.app.loadCity();
  }
}
