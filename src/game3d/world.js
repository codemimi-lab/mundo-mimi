import * as THREE from 'three';
import { makeDoll, makeTag } from './doll.js';

const M = (c) => new THREE.MeshLambertMaterial({ color: c });
let sceneTmp = null;
const box = (w, h, d, c, x, y, z, parent) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c));
  m.position.set(x, y, z);
  (parent || sceneTmp).add(m);
  return m;
};
const glow = (w, h, d, c, x, y, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c }));
  m.position.set(x, y, z); sceneTmp.add(m); return m;
};

// ============================================================
// PIEZAS "REALISTAS"
// ============================================================

// ventana con marco, cristal, cruz y alféizar
function ventana(x, y, z, w, h) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, h + 0.26, 0.14), M(0xf5f1e8)));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), new THREE.MeshBasicMaterial({ color: 0x9fc8e8 })));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.18), M(0xf5f1e8)));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.18), M(0xf5f1e8)));
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.14, 0.45), M(0xb9b2a4));
  sill.position.set(0, -h / 2 - 0.18, 0.14); g.add(sill);
  sceneTmp.add(g);
}

// balcón con barandilla de hierro
function balcon(x, y, z) {
  box(2.6, 0.16, 1.2, 0xb9b2a4, x, y - 0.95, z + 0.55);
  for (const o of [-1.2, -0.6, 0, 0.6, 1.2]) box(0.09, 0.85, 0.09, 0x3f3630, x + o, y - 0.48, z + 1.1);
  box(2.7, 0.12, 0.12, 0x3f3630, x, y - 0.06, z + 1.1);
}

// tejado a dos aguas con losas inclinadas + gabletes
function techoGable(x, z, w, d, rh, color) {
  const ang = Math.atan2(rh, w / 2);
  const slab = (w / 2) / Math.cos(ang) + 0.5;
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.26, slab, d + 0.9), M(color));
    m.position.set(x + s * w / 4, rh / 2, z);
    m.rotation.z = s * ang - (s > 0 ? Math.PI : 0) + (s > 0 ? Math.PI : 0); // rotación espejo
    m.rotation.z = -s * (Math.PI / 2 - ang);
    sceneTmp.add(m);
  }
  // gabletes (triángulos) en los extremos del tejado (eje z)
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 - 0.35, 0); shape.lineTo(w / 2 + 0.35, 0); shape.lineTo(0, rh + 0.1); shape.closePath();
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.ShapeGeometry(shape), M(0xe9e3d7));
    wall.position.set(x, 0.2, z + s * (d / 2 + 0.45));
    if (s < 0) wall.rotation.y = Math.PI;
    sceneTmp.add(wall);
  }
}

function chimenea(x, y, z) {
  box(0.8, 1.7, 0.8, 0x8f8577, x, y + 0.85, z);
  box(1.05, 0.22, 1.05, 0x5e5548, x, y + 1.8, z);
}

// --- puerta abatible: pivote en la bisagra, se abre al pulsar E ---
function swing(hoja, hacia, dur = 420) {
  const from = hoja.rotation.y, to = hacia;
  const t0 = performance.now();
  const step = () => {
    const p = Math.min(1, (performance.now() - t0) / dur);
    hoja.rotation.y = from + (to - from) * (1 - Math.pow(1 - p, 3));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function hojaPuerta(hingeX, z, { ancho = 1.6, alto = 2.5, color = 0x6b4a2f, mir = 0, apertura = -2.0 } = {}) {
  const piv = new THREE.Group();
  piv.position.set(hingeX, 0, z);      // bisagra izquierda de la hoja
  piv.rotation.y = mir;
  const hoja = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, 0.1), M(color));
  hoja.position.set(ancho / 2, alto / 2 + 0.2, 0);
  piv.add(hoja);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), M(0xffd97a));
  knob.position.set(ancho - 0.18, alto / 2 + 0.2, 0.09);
  piv.add(knob);
  sceneTmp.add(piv);
  piv.abrir = () => swing(piv, piv.rotation.y + apertura);
  return piv;
}

// patio vallado con puerta: returns nada, solo dibuja y bloquea
function patio(x, zFrente, w, depth, opts = {}) {
  const fh = 1.0, post = 0x7a5a35;
  // cesped del patio
  box(w + 3.4, 0.1, depth, opts.grassC ?? 0x63b45f, x, 0.06, zFrente + depth / 2 + 0.4);
  // valla: postes + listones (deja hueco de portón 1.8 al centro)
  const zs = zFrente + depth + 0.6, half = w / 2 + 1.7;
  const posts = [];
  for (let px = -half; px <= half + 0.01; px += 1.35) posts.push(px);
  for (const px of posts) {
    if (Math.abs(px) < 1.1) continue;                       // portón
    box(0.14, fh, 0.14, post, x + px, fh / 2, zs);
    box(0.14, 0.09, depth + 0.2, post, x + px, fh - 0.1, zFrente + depth / 2 + 0.5); // (no-op visual lateral)
  }
  for (const seg of [[-half, -1.1], [1.1, half]]) {
    const c = (seg[0] + seg[1]) / 2, wpx = seg[1] - seg[0];
    box(wpx, 0.12, 0.1, post, x + c, fh - 0.15, zs);
    box(wpx, 0.12, 0.1, post, x + c, fh * 0.55, zs);
  }
  for (const s of [-half, half]) {
    box(0.12, fh * 2 / 3, depth, post, x + s, fh * 0.7, zFrente + depth / 2 + 0.5);
  }
  // camino del portón a la puerta
  box(1.6, 0.12, depth * 0.6, 0xb9b2a4, x, 0.07, zFrente + depth * 0.4);
  if (!opts.skipCollide) {
    // dos tramos de valla con HUECO para el portón central
    opts.colliders?.push({ minX: x - half - 0.2, maxX: x - 1.2, minZ: zs - 0.3, maxZ: zs + 0.3 });
    opts.colliders?.push({ minX: x + 1.2, maxX: x + half + 0.2, minZ: zs - 0.3, maxZ: zs + 0.3 });
  }
}

// ============================================================
// VEHÍCULOS low-poly (morro hacia +x)
// ============================================================
function ruedas(g, pares, r, ancho) {
  const llantas = [];
  for (const [wx, wz] of pares) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, ancho, 10), M(0x14181e));
    w.rotation.x = Math.PI / 2; w.position.set(wx, r, wz); g.add(w); llantas.push(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, ancho + 0.03, 8), M(0xb9b2a4));
    hub.rotation.x = Math.PI / 2; hub.position.set(wx, r, wz); g.add(hub);
  }
  return llantas;
}

export function makeCoche(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.85, 1.9), M(color)); body.position.y = 0.62; g.add(body);
  const capot = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 1.8), M(color)); capot.position.set(1.55, 0.95, 0); g.add(capot);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 1.72), M(color)); cabin.position.set(-0.45, 1.35, 0); g.add(cabin);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.52, 1.76), new THREE.MeshBasicMaterial({ color: 0x1c2a3c }));
  glass.position.set(-0.45, 1.42, 0); g.add(glass);
  const llantas = ruedas(g, [[1.35, 0.98], [1.35, -0.98], [-1.35, 0.98], [-1.35, -0.98]], 0.42, 0.3);
  for (const hz of [0.6, -0.6]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.42), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
    hl.position.set(2.22, 0.7, hz); g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.4), new THREE.MeshBasicMaterial({ color: 0xff4d3d }));
    tl.position.set(-2.22, 0.7, hz); g.add(tl);
  }
  g.userData.llantas = llantas;
  return g;
}

export function makeMoto(color) {
  const g = new THREE.Group();
  const llantas = ruedas(g, [[1.0, 0], [-1.0, 0]], 0.46, 0.22);
  const cuadro = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.4, 0.5), M(color)); cuadro.position.y = 0.78; g.add(cuadro);
  const Deposito = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.42, 0.56), M(color)); Deposito.position.set(0.35, 1.1, 0); g.add(Deposito);
  const sad = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.44), M(0x1c2128)); sad.position.set(-0.55, 1.06, 0); g.add(sad);
  const man = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.8, 0.09), M(0x37474f)); man.position.set(0.98, 1.15, 0); g.add(man);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), M(0x37474f)); bar.position.set(1.05, 1.5, 0); g.add(bar);
  const faro = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  faro.position.set(1.06, 1.35, 0); g.add(faro);
  g.userData.llantas = llantas;
  return g;
}

export function makeBici(color) {
  const g = new THREE.Group();
  const llantas = ruedas(g, [[0.85, 0], [-0.85, 0]], 0.42, 0.1);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.09, 0.09), M(color)); t1.position.set(0.15, 0.72, 0); t1.rotation.z = 0.1; g.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.09), M(color)); t2.position.set(-0.35, 0.62, 0); t2.rotation.z = -0.55; g.add(t2);
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.09, 0.09), M(color)); t3.position.set(0.1, 0.5, 0); t3.rotation.z = 0.62; g.add(t3);
  const sillon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.22), M(0x1c2128)); sillon.position.set(-0.38, 1.0, 0); g.add(sillon);
  const pot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.75, 0.09), M(color)); pot.position.set(0.78, 0.95, 0); pot.rotation.z = -0.22; g.add(pot);
  const man3 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.62), M(0x37474f)); man3.position.set(0.92, 1.28, 0); g.add(man3);
  const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.06), M(0x37474f)); pedal.position.set(0, 0.48, 0.16); g.add(pedal);
  g.userData.llantas = llantas;
  return g;
}

// ============================================================
// EDIFICIO URBANO realista (baja comercial + pisos + azotea)
// ============================================================
function edificioReal(x, z, w, h, d, opts) {
  const { wall, trim, floors, name, awning, shopTint = 0xcfe8ff, front } = opts;
  const fz = z + d / 2;
  box(w, h - 0.3, d, wall, x, (h - 0.3) / 2 + 0.2, z);
  box(w + 0.9, 0.55, d + 0.9, trim, x, h + 0.1, z);        // cornisa volada
  box(w - 1.2, 0.45, d - 1.2, trim, x, h + 0.6, z);        // pretil
  // baja comercial
  glow(w * 0.52, 2.3, 0.12, shopTint, x - w * 0.16, 1.5, fz + 0.05);      // escaparate
  box(w * 0.52 + 0.3, 2.6, 0.16, trim, x - w * 0.16, 1.5, fz + 0.02);     // marco
  const doorX = x + w * 0.3;
  box(1.8, 2.6, 0.1, 0x1c130c, doorX, 1.5, fz + 0.03);                    // hueco oscuro de puerta
  box(2.2, 0.14, 1.2, 0xb9b2a4, doorX, 0.12, fz + 0.8);                   // peldaño
  const leaf = hojaPuerta(doorX - 0.85, fz + 0.08, { ancho: 1.7, alto: 2.5 });
  opts.onPuerta && opts.onPuerta(leaf);
  // toldo a rayas
  if (awning) {
    const aw = new THREE.Group();
    aw.position.set(x - w * 0.16, 2.9, fz + 1.0); aw.rotation.x = -0.4;
    const total = w * 0.6, n = 6;
    for (let s = 0; s < n; s++) box(total / n - 0.05, 0.12, 2.0, s % 2 ? 0xffffff : awning, -total / 2 + (s + 0.5) * (total / n), 0, 0, aw);
    sceneTmp.add(aw);
  }
  // cartel
  box(w * 0.86, 1.15, 0.35, 0x131a2a, x, 3.55, fz + 0.12);
  const tag = makeTag(name, '#ffd97a'); tag.scale.set(w * 0.66, w * 0.15, 1); tag.position.set(x, 3.55, fz + 0.45); sceneTmp.add(tag);
  // pisos: ventanas con marco, algunas con balcón
  const cols = Math.max(2, Math.round(w / 5.2));
  const rowH = (h - 4.6) / floors;
  for (let f = 0; f < floors; f++) {
    const wy = 4.4 + f * rowH + rowH / 2;
    for (let c = 0; c < cols; c++) {
      const wx = x - w / 2 + (c + 0.5) * (w / cols);
      ventana(wx, wy, fz + 0.04, 1.5, 1.8);
      if ((f * 3 + c) % 3 === 1) balcon(wx, wy, fz);
    }
  }
  // azotea: depósito, conducto, chimenea, antena
  box(1.7, 0.9, 1.7, 0x77808c, x - w / 4, h + 0.95, z - d / 6);
  box(2.4, 0.5, 1.3, 0x666e7a, x + w / 4, h + 0.8, z - d / 5);
  chimenea(x + w / 2 - 2, h + 0.5, z - d / 4);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.2, 5), M(0x445060));
  ant.position.set(x, h + 1.6, z); sceneTmp.add(ant);
  return leaf;
}

// ============================================================
// CASA realista con PATIO
// ============================================================

// material de agua: translúcido + brillante = parece de verdad
function agua(opacidad = 0.78, tinte = 0x2aa7e0) {
  return new THREE.MeshPhongMaterial({
    color: tinte, transparent: true, opacity: opacidad,
    shininess: 90, specular: 0xbfe9ff, flatShading: false, side: THREE.DoubleSide,
  });
}

function piscinaReal(x, z) {
  // ---------- VASO: suelo + paredes de azulejo (no macizo, para verse dentro) ----------
  box(9.6, 0.3, 6.6, 0x1565a8, x, 0.15, z);                      // fondo azul hondo
  box(9.8, 0.22, 6.8, 0xbfe3ef, x, 0.06, z);                     // solera clara bajo el agua
  for (const s of [[0, -3.3, 9.6, 0.25], [0, 3.3, 9.6, 0.25], [-4.7, 0, 0.25, 6.6], [4.7, 0, 0.25, 6.6]]) {
    box(s[2], 1.4, s[3], 0xaad9e8, x + s[0], 0.7, z + s[1]);     // paredes de azulejo
  }
  // ---------- AGUA translúcida y brillante ----------
  const water = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 6.5), agua(0.62, 0x35b6ec));
  water.position.set(x, 1.28, z); sceneTmp.add(water); water.userData.water = true;
  // brillos especulares fingidos (plano con ondas)
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 6.4),
    new THREE.MeshPhongMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.18, shininess: 120 }));
  sheen.rotation.x = -Math.PI / 2; sheen.position.set(x, 1.57, z); sceneTmp.add(sheen);
  // ---------- BORDE / CORPUS de cerámica ----------
  const rim = 0xf1ece1;
  box(11.4, 0.34, 0.7, rim, x, 1.66, z - 3.85);
  box(11.4, 0.34, 0.7, rim, x, 1.66, z + 3.85);
  box(0.7, 0.34, 7.6, rim, x - 5.65, 1.66, z);
  box(0.7, 0.34, 7.6, rim, x + 5.65, 1.66, z);
  // ---------- ESCALERA de acero ----------
  const steel = new THREE.MeshLambertMaterial({ color: 0xd7dde3 });
  for (const off of [-1.1, 1.1]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), steel);
    rail.position.set(x - 3 + off, 2.1, z + 3.5); sceneTmp.add(rail);
    const curve = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 6, 10, Math.PI), steel);
    curve.position.set(x - 3 + off, 3.3, z + 3.05); curve.rotation.y = Math.PI / 2; sceneTmp.add(curve);
  }
  for (let st = 0; st < 3; st++) box(2.2, 0.08, 0.2, 0xd7dde3, x - 3, 2.5 - st * 0.55, z + 3.35 - st * 0.18);
  // ---------- CASCADA de roca con agua cayendo ----------
  const rockC = 0x8d8577;
  for (let r = 0; r < 4; r++) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7 + (r % 2) * 0.35, 0), M(rockC));
    rock.position.set(x - 3.6 + r * 2.4, 0.7 + (r % 2) * 0.25, z - 4.1); rock.rotation.y = r; sceneTmp.add(rock);
  }
  const ledge = box(4.2, 0.4, 1.4, rockC, x - 0.2, 2.25, z - 4.2); ledge.rotation.x = -0.25;
  const fall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.1, 0.18), agua(0.55, 0x8fd8f5));
  fall.position.set(x - 0.2, 1.15, z - 3.95); sceneTmp.add(fall); fall.userData.water = true;
  const splash = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.1), new THREE.MeshPhongMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.5, shininess: 100 }));
  splash.rotation.x = -Math.PI / 2; splash.position.set(x - 0.2, 1.58, z - 3.2); sceneTmp.add(splash);
  glow(4, 0.25, 1.2, 0xcdeeff, x - 0.2, 2.45, z - 4.1); // cresta iluminada
  // ---------- JACUZZI con agua y burbujas (vaso hondo: te puedes meter) ----------
  const jz = z + 1;
  box(3.4, 0.25, 3.4, 0x0e6e93, x + 8.2, 0.35, jz);        // fondo
  box(3.7, 1.0, 0.28, 0xb9b2a4, x + 8.2, 0.6, jz - 1.7);
  box(3.7, 1.0, 0.28, 0xb9b2a4, x + 8.2, 0.6, jz + 1.7);
  box(0.28, 1.0, 3.7, 0xb9b2a4, x + 8.2 - 1.7, 0.6, jz);
  box(0.28, 1.0, 3.7, 0xb9b2a4, x + 8.2 + 1.7, 0.6, jz);
  const jwater = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.18, 18), agua(0.7, 0x36c1e8));
  jwater.position.set(x + 8.2, 0.95, jz); sceneTmp.add(jwater); jwater.userData.water = true;
  for (let b = 0; b < 7; b++) {
    const bu = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
    bu.position.set(x + 8.2 + Math.cos(b) * 0.9, 1.0 + (b % 3) * 0.08, jz + Math.sin(b) * 0.9); sceneTmp.add(bu);
    bu.userData.bubble = b;
  }
  // ---------- TARIMA de madera alrededor ----------
  const deck = 0xb5793f;
  box(20, 0.12, 12.5, deck, x + 1, 0.06, z + 0.6);
  // líneas de la tarima
  for (let lx = -8; lx <= 10; lx += 1.6) box(0.06, 0.13, 12.5, 0x8a5a2b, x + 1 + lx, 0.07, z + 0.6);
  // ---------- TUMBONAS + SOMBRILLA ----------
  for (const tx of [x - 7.6, x - 7.6]) {
    box(1.1, 0.35, 2.3, 0xf5f1e8, tx, 0.5, z + 1.4);
    const back = box(1.1, 0.12, 1.1, 0xf5f1e8, tx, 0.95, z + 0.35); back.rotation.x = -0.6;
    box(1.1, 0.1, 0.6, 0xef5350, tx, 0.66, z + 2.3); // toalla
  }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3, 6), M(0x8a5a2b));
  pole.position.set(x - 7.6, 1.5, z + 5); sceneTmp.add(pole);
  const umb = new THREE.Mesh(new THREE.ConeGeometry(2, 0.9, 10), M(0xffffff)); umb.position.set(x - 7.6, 3.1, z + 5); sceneTmp.add(umb);
  const umb2 = new THREE.Mesh(new THREE.ConeGeometry(1.86, 0.72, 5), M(0xef5350)); umb2.position.set(x - 7.6, 3.16, z + 5); sceneTmp.add(umb2);
}

function casaReal(x, z, w, h, d, wall, roofC, opts = {}) {
  const bodyH = h * 0.6, roofH = h * 0.4;
  box(w, bodyH, d, wall, x, bodyH / 2 + 0.2, z);
  box(w + 0.26, 0.55, d + 0.26, 0xb9b2a4, x, 0.38, z);          // zócalo de piedra
  techoGable(x, z, w, d, roofH, roofC);
  chimenea(x + w * 0.32, bodyH + roofH * 0.25, z - d * 0.2);
  const fz = z + d / 2;
  // buhardilla
  box(2.1, 1.5, 1.5, 0xe9e3d7, x, bodyH + roofH * 0.45, fz - 0.1);
  glow(1.2, 1.1, 0.12, 0x9fc8e8, x, bodyH + roofH * 0.45, fz + 0.72);
  // porche
  box(w * 0.74, 0.18, 2.3, 0xa4784e, x, 0.32, fz + 1.15);
  for (const px of [-w * 0.31, w * 0.31]) box(0.24, 2.5, 0.24, 0xf5f1e8, x + px, 1.5, fz + 2);
  box(w * 0.8, 0.22, 2.7, roofC, x, 2.85, fz + 1.15);
  for (const px of [-w * 0.31, w * 0.31]) box(0.07, 0.7, 0.07, 0x3f3630, x + px, 2.4, fz + 2.25);
  box(2.1, 0.2, 1.1, 0xb9b2a4, x, 0.12, fz + 2.9);              // escalón
  // puerta + ventanas
  box(1.5, 2.3, 0.1, 0x1c130c, x, 1.55, fz + 0.04);                       // hueco de puerta
  const leaf = hojaPuerta(x - 0.7, fz + 0.1, { ancho: 1.4, alto: 2.2, color: 0x4a3626 });
  if (opts.onPuerta) opts.onPuerta(leaf);
  ventana(x - w * 0.3, bodyH * 0.62, fz + 0.06, 1.5, 1.7);
  ventana(x + w * 0.3, bodyH * 0.62, fz + 0.06, 1.5, 1.7);
  if (opts.mansion) {                                           // 2ª fila de ventanales (3 hab con baño)
    glow(1.4, 1.5, 0.12, 0xffe9b8, x - w * 0.3, bodyH - 0.9, fz + 0.07);
    glow(1.4, 1.5, 0.12, 0xffe9b8, x + w * 0.3, bodyH - 0.9, fz + 0.07);
    ventana(x, bodyH + 1.6, fz - 0.05, 1.4, 1.4);               // ojo de buey frontal alto
  }
  // seto + buzón
  for (let s = 0; s < 3; s++) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.6, 6, 5), M(0x2e7d32));
    bush.position.set(x - w * 0.52 + s * 1.45, 0.55, fz + 4.6); sceneTmp.add(bush);
  }
  box(0.15, 1.0, 0.15, 0x444a55, x + w * 0.58, 0.7, fz + 5);
  box(0.44, 0.36, 0.3, 0xc0392b, x + w * 0.58, 1.25, fz + 5);
  return leaf;
}

// ============================================================
// CIUDAD — edificios y CASAS Mezclados a lo largo de la avenida,
// cada casa con su PATIO vallado.
// ============================================================
export function buildCity(scene, cityIdx, opts) {
  sceneTmp = scene;
  const colliders = [];
  const interactables = [];
  const neighbors = [];
  const blk = (x, z, w, d) => colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });

  // ---------- SUELO ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 200), M(0x55a05e));
  ground.rotation.x = -Math.PI / 2; ground.position.y = 0.02; scene.add(ground);

  // ---------- CALLES ----------
  const road = (x, z, w, d) => box(w, 0.12, d, 0x333a42, x, 0.06, z);
  road(0, -2, 240, 13);                                   // avenida principal
  for (let x = -118; x < 120; x += 7) box(3.2, 0.14, 0.35, 0xf7d774, x, 0.075, -2);
  road(-84, 34, 8, 86); road(84, 34, 8, 86);              // calles verticales
  for (let z = -4; z < 74; z += 7) { box(0.35, 0.14, 2.8, 0xf7d774, -84, 0.075, z); box(0.35, 0.14, 2.8, 0xf7d774, 84, 0.075, z); }
  road(0, 74, 240, 8);                                     // calle trasera
  for (const cx of [-84, 84]) for (let s = -4; s <= 4; s++) box(7.4, 0.14, 0.8, 0xdde3ea, cx, 0.08, -2 + s * 1.4); // pasos de cebra
  // aceras
  {
    box(240, 0.22, 4.6, 0x9aa2ad, 0, 0.11, -10.6);
    box(240, 0.22, 4.6, 0x9aa2ad, 0, 0.11, 6.6);
    box(240, 0.22, 4.2, 0x9aa2ad, 0, 0.11, 69.4);
  }
  for (let x = -108; x <= 112; x += 24) for (const sz of [-12.4, 8.4]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 4.4, 6), M(0x444a55));
    pole.position.set(x, 2.2, sz); scene.add(pole);
    glow(0.45, 0.3, 0.45, 0xffe9a8, x, 4.55, sz);
    blk(x, sz, 0.7, 0.7);
  }
  // líneas blancas de borde en la avenida (por encima del asfalto)
  box(240, 0.05, 0.4, 0xe8edf2, 0, 0.135, -8.2);
  box(240, 0.05, 0.4, 0xe8edf2, 0, 0.135, 4.2);
  // SEMÁFOROS en los cruces de la avenida
  for (const sx of [-88.5, -79.5, 79.5, 88.5]) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 4.6, 6), M(0x2d3440));
    sp.position.set(sx, 2.3, -9.8); scene.add(sp);
    box(0.7, 1.9, 0.55, 0x1a2028, sx, 4.6, -9.8);
    glow(0.42, 0.42, 0.1, 0xff4d4d, sx, 5.2, -10.1);
    glow(0.42, 0.42, 0.1, 0xffd24d, sx, 4.6, -10.1);
    glow(0.42, 0.42, 0.1, 0x4dff88, sx, 4.0, -10.1);
    blk(sx, -9.8, 0.7, 0.7);
  }
  // paso de cebra frente al camino de la mansión (calle trasera)
  for (let s = -3; s <= 3; s++) box(1, 0.05, 5.4, 0xdde3ea, -16 + s * 1.7, 0.135, 74);
  // stop pintado en la calle trasera
  box(4.5, 0.05, 1.1, 0xffffff, -16, 0.135, 69.2);

  // ---------- SOLERA NORTE: edificios y casas ALTERNADOS ----------
  const DOORZ_N = -21 + 9;   // frente norte (z de la calle -15); fachadas miran a +z hacia la avenida
  const hotel = { x: -96, w: 26, d: 18, h: 9.6 };
  const tHotel = { type: 'door', key: 'hotel-lobby', label: 'Entrar al Hotel "La Estrella"', pos: new THREE.Vector3(hotel.x + hotel.w * 0.3, 0, -19.2),
    info: 'Hotel de 2 pisos con 8 habitaciones (una por hermana). Planta baja: recepción y 4 cuartos. Sube las escaleras para las otras 4.' };
  edificioReal(hotel.x, -30, hotel.w, hotel.h, hotel.d, { wall: 0xd98ca6, trim: 0x8e4a63, floors: 2, name: 'Hotel La Estrella', awning: 0xb71c1c, onPuerta: (l) => { tHotel.abrir = () => l.abrir(); } });
  blk(hotel.x, -30, hotel.w + 1, hotel.d + 1);
  interactables.push(tHotel);

  let hC0 = casaReal(-66, -30, 12, 8.5, 11, 0xc9b8a3, 0x6d4037); patio(-66, -24.2, 15, 10, { colliders });
  blk(-66, -30, 12.5, 11.5);
  interactables.push({ type: 'door', key: 'casa-0', label: 'Entrar a casa de ' + ((opts.casas || [])[0]?.name || 'la familia'), pos: new THREE.Vector3(-66, 0, -22.6), info: 'Una casa del barrio con su patio.', abrir: () => hC0.abrir() });

  const dulce = { x: -36, w: 18, d: 16, h: 14 };
  const hDulce = edificioReal(dulce.x, -30, dulce.w, dulce.h, dulce.d, { wall: 0xffc9e3, trim: 0xd1567f, floors: 3, name: 'Dulcería', awning: 0xef5350, shopTint: 0xffd9e8 });
  blk(dulce.x, -30, dulce.w + 1, dulce.d + 1);
  interactables.push({ type: 'door', key: 'dulceria', label: 'Entrar a la Dulcería', pos: new THREE.Vector3(dulce.x + dulce.w * 0.3, 0, -20.4), info: 'Tienda de dulces de 3 pisos: caramelos, chocolates y nubes de azúcar.', abrir: () => hDulce.abrir() });

  let hC1 = casaReal(-6, -30, 12, 8.5, 11, 0xa3b8c9, 0x4a617c); patio(-6, -24.2, 15, 10, { colliders });
  blk(-6, -30, 12.5, 11.5);
  interactables.push({ type: 'door', key: 'casa-1', label: 'Entrar a casa de ' + ((opts.casas || [])[1]?.name || 'la familia'), pos: new THREE.Vector3(-6, 0, -22.6), info: 'Una casa del barrio con su patio.', abrir: () => hC1.abrir() });

  const farma = { x: 24, w: 22, d: 16, h: 9.8 };
  const hFarma = edificioReal(farma.x, -30, farma.w, farma.h, farma.d, { wall: 0x9ad1c8, trim: 0x2f6d63, floors: 2, name: 'Farmacia de Otro Mundo', awning: 0x2e7d32, shopTint: 0xc8f0e8 });
  blk(farma.x, -30, farma.w + 1, farma.d + 1);
  interactables.push({ type: 'door', key: 'farmacia', label: 'Entrar a la Farmacia', pos: new THREE.Vector3(farma.x + farma.w * 0.3, 0, -20.4), info: 'Pociones, hierbas imposibles y medicinas de otro mundo.', abrir: () => hFarma.abrir() });

  let hC2 = casaReal(52, -30, 12, 8.5, 11, 0xc9a3a3, 0x8a4a4a); patio(52, -24.2, 15, 10, { colliders });
  blk(52, -30, 12.5, 11.5);
  interactables.push({ type: 'door', key: 'casa-2', label: 'Entrar a casa de ' + ((opts.casas || [])[2]?.name || 'la familia'), pos: new THREE.Vector3(52, 0, -22.6), info: 'Una casa del barrio con su patio.', abrir: () => hC2.abrir() });

  const gym = { x: 78, w: 22, d: 18, h: 9.6 };
  const hGym = edificioReal(gym.x, -30, gym.w, gym.h, gym.d, { wall: 0xb0b7c4, trim: 0x5b6472, floors: 2, name: 'Gimnasio', awning: 0xef8c3a });
  blk(gym.x, -30, gym.w + 1, gym.d + 1);
  interactables.push({ type: 'door', key: 'gimnasio', label: 'Entrar al Gimnasio', pos: new THREE.Vector3(gym.x + gym.w * 0.3, 0, -19.2), info: 'Gimnasio de 2 pisos: pesas, ring y clases.', abrir: () => hGym.abrir() });

  let hC3 = casaReal(104, -30, 12, 8.5, 11, 0xb0c9a3, 0x4f7a44); patio(104, -24.2, 15, 10, { colliders });
  blk(104, -30, 12.5, 11.5);
  interactables.push({ type: 'door', key: 'casa-3', label: 'Entrar a casa de ' + ((opts.casas || [])[3]?.name || 'la familia'), pos: new THREE.Vector3(104, 0, -22.6), info: 'Una casa del barrio con su patio.', abrir: () => hC3.abrir() });

  // ---------- SOLERA SUR: casas + TU mansión en el medio ----------
  const southXs = [-88, -64, -40, -16, 8, 32, 56, 80];
  const swim = [];   // zonas de agua en las que se puede NADAR
  let casaN = 4;     // numeración de residentes de casa (0-3 son las del norte)
  southXs.forEach((sx, i) => {
    const isM = i === 3; // mansión del medio
    if (isM) {
      const hMan = casaReal(sx, 40, 17, 10.5, 13.5, 0xa4744e, 0x5d4037, { mansion: true });
      const tag = makeTag('TU MANSION', '#ffd97a'); tag.scale.set(4.6, 1, 1); tag.position.set(sx, 11.4, 40); scene.add(tag);
      blk(sx, 40, 17.5, 14);
      // patio grande de la mansión (más ancho): PISCINA REALISTA con cascada + jacuzzi
      patio(sx, 47.4, 21, 17, { colliders, grassC: 0x63b45f });
      piscinaReal(sx - 1.5, 57);
      swim.push({ x: sx - 1.5, z: 57, w: 9, d: 6, feet: 0.5, pool: true });      // ¡piscina!
      swim.push({ x: sx + 6.7, z: 58, w: 2.9, d: 2.9, feet: 0.45 });              // jacuzzi
      blk(sx - 2.5, 52.8, 4.4, 1.2);       // rocas de la cascada
      interactables.push({ type: 'door', key: 'mansion', label: 'Entrar a tu mansión', pos: new THREE.Vector3(sx, 0, 49.4), abrir: () => hMan.abrir(),
        info: '¡Tu mansión de madera! Patio con piscina y cascada, jacuzzi, 3 habitaciones con baño y vestidor, sala de juegos, 2 cocinas, 3 comedores, 4 salas de estar y 4 pisos para invitados.' });
    } else {
      const ci = casaN++;
      const vecino = (opts.casas || [])[ci] || null;
      const hS = casaReal(sx, 40, 11, 8, 10.5, [0xc9c1a3, 0xc9a3c2, 0xc9b8a3, 0xa3b8c9][i % 4], [0x6d4037, 0x4a617c, 0x8a4a4a, 0x4f7a44][i % 4]);
      patio(sx, 45.8, 13, 10, { colliders });
      blk(sx, 40, 11.5, 11);
      interactables.push({ type: 'door', key: 'casa-' + ci, label: vecino ? 'Entrar a casa de ' + vecino.name : 'Entrar a la casa',
        pos: new THREE.Vector3(sx, 0, 49), info: vecino ? 'Vivienda de ' + vecino.name + '.' : 'Una casita del barrio.', abrir: () => hS.abrir() });
    }
  });

  // ---------- PARQUE (Ciudad 2) ----------
  if (cityIdx === 1) {
    box(26, 0.16, 50, 0x3d9a52, 104, 0.09, 30);
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 0.5, 20), M(0x39a0e8)); pond.position.set(104, 0.3, 36); scene.add(pond); blk(104, 36, 10.5, 10.5);
    box(3.6, 0.9, 1.1, 0x8a5f3e, 98, 0.6, 24); box(3.6, 0.9, 1.1, 0x8a5f3e, 110, 0.6, 44);
    for (let i = 0; i < 5; i++) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.2, 6), M(0x6d4c2f)); tr.position.set(97 + (i % 3) * 7, 1.2, 12 + i * 9); scene.add(tr);
      const lv = new THREE.Mesh(new THREE.SphereGeometry(2, 7, 6), M(0x2e8b40)); lv.position.set(97 + (i % 3) * 7, 3.4, 12 + i * 9); scene.add(lv);
    }
    const t = makeTag('Parque', '#b8f0c0'); t.scale.set(3.4, 0.9, 1); t.position.set(104, 5, 12); scene.add(t);
    interactables.push({ type: 'info', label: 'Parque de la Ciudad', pos: new THREE.Vector3(96, 0, 16), text: 'Un parque con estanque, bancos y árboles. El paseo perfecto para relajarte en tu nueva ciudad.' });
  }

  // ---------- ESTATUA DEL ARQUERO (Ciudad 3) ----------
  if (cityIdx === 2) {
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(8, 8.4, 0.24, 26), M(0x9aa7b8)); plaza.position.set(-104, 0.13, 26); scene.add(plaza);
    box(2.4, 1.3, 2.4, 0x6b7c8c, -104, 0.75, 26);
    const archer = makeDoll({ gender: 'chico', hair: 0, outfit: 1, outfitColor: 0xd9c26a, hairColor: 0xc9a84a, scale: 1.8 });
    archer.position.set(-104, 1.4, 26); scene.add(archer);
    const bowR = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 6, 18, Math.PI), M(0xd9c26a));
    bowR.position.set(-104, 3.6, 28.4); bowR.rotation.x = Math.PI / 2; scene.add(bowR);
    box(0.16, 0.16, 3.2, 0xffd97a, -104, 3.6, 28.6);
    const t = makeTag('El Gran Arquero', '#ffe9a8'); t.scale.set(4.2, 1, 1); t.position.set(-104, 7, 26); scene.add(t);
    blk(-104, 26, 3, 3);
    interactables.push({ type: 'info', label: 'Estatua del Gran Arquero', pos: new THREE.Vector3(-104, 0, 32), text: 'La leyenda dice que el Gran Arquero protegió esta ciudad con su última flecha. Nunca falla un deseo hecho frente a ella.' });
  }

  // ---------- COCHES DE TRÁFICO (circulan por la avenida y calles) ----------
  const mansionX = -16;                       // centro de tu mansión (surXs[3])
  const COCHE_COL = [0xef5350, 0x42a5f5, 0xfdd835, 0x66bb6a, 0xab47bc, 0xff7043, 0x26c6da, 0xec407a];
  const cochesTrafico = [];
  for (let i = 0; i < 5; i++) {
    const sentido = i % 2 === 0 ? 1 : -1;
    const carril = sentido === 1 ? 1.1 : -5.1;
    const c = (i === 2 ? makeMoto : makeCoche)(COCHE_COL[i % COCHE_COL.length]);
    c.position.set(-210 + i * 84, 0, carril);
    if (sentido === -1) c.rotation.y = Math.PI;
    scene.add(c);
    cochesTrafico.push({ mesh: c, eje: 'x', dir: sentido, vel: 8 + (i % 3) * 3.5, min: -128, max: 128 });
  }
  for (let i = 0; i < 2; i++) {                                   // calles verticales
    const xi = i === 0 ? -84 : 84;
    const dir = i === 0 ? 1 : -1;
    const c = makeCoche(COCHE_COL[(i + 5) % COCHE_COL.length]);
    c.rotation.y = dir === 1 ? -Math.PI / 2 : Math.PI / 2;         // hacia +z / -z
    c.position.set(xi + dir * -1.5, 0, -30 + i * 40);
    scene.add(c);
    cochesTrafico.push({ mesh: c, eje: 'z', dir, vel: 7 + i * 3, min: -58, max: 66 });
  }
  // ---------- TU GARAJE: coche, moto y bici frente a la mansión ----------
  const vehiculos = [];
  const auto = makeCoche(0xffd97a); auto.position.set(mansionX + 13, 0, 67); scene.add(auto);
  const moto = makeMoto(0xe53935); moto.position.set(mansionX + 20, 0, 67); scene.add(moto);
  const bici = makeBici(0x26c6da); bici.position.set(mansionX + 24.5, 0, 67.5); scene.add(bici);
  const vStats = {
    coche: { max: 13, rev: -5, acc: 9, giro: 1.7, radio: 1.5, icono: '🚗' },
    moto: { max: 18, rev: -4, acc: 12, giro: 2.2, radio: 1.0, icono: '🏍️', inclina: true },
    bici: { max: 6.5, rev: -2.5, acc: 5, giro: 2.6, radio: 0.7, icono: '🚲', inclina: true },
  };
  const vehTag = (mesh, txt) => { const t = makeTag(txt, '#ffe9a8'); t.scale.set(3, 0.7, 1); t.position.set(0, 2.6, 0); mesh.add(t); };
  vehTag(auto, 'TU COCHE'); vehTag(moto, 'TU MOTO'); vehTag(bici, 'TU BICI');
  vehiculos.push({ mesh: auto, tipo: 'coche', stats: vStats.coche, nombre: 'tu coche 🚗' });
  vehiculos.push({ mesh: moto, tipo: 'moto', stats: vStats.moto, nombre: 'tu moto 🏍️' });
  vehiculos.push({ mesh: bici, tipo: 'bici', stats: vStats.bici, nombre: 'tu bici 🚲' });
  for (const v of vehiculos) {
    interactables.push({ type: 'vehiculo', label: 'Subir a ' + v.nombre, pos: new THREE.Vector3(v.mesh.position.x, 0, v.mesh.position.z - 2.4), veh: v });
  }

  // ---------- ÁRBOLES ----------
  const rand = mulberry32(cityIdx * 7 + 23);
  const blocked = (x, z) => {
    if (z > -42 && z < 12) return true;             // franja de edificios/avenida
    if (z > 32 && z < 58 && x > -112) return true;  // franja de casas sur + patios
    if (Math.abs(x) < 8 && z > 58) return true;     // camino mansión
    if (cityIdx === 1 && x > 90 && z > 4) return true;
    if (cityIdx === 2 && Math.hypot(x + 104, z - 26) < 11) return true;
    return false;
  };
  for (let i = 0; i < 46; i++) {
    const x = -116 + rand() * 232, z = -64 + rand() * 156;
    if (blocked(x, z)) continue;
    if (Math.hypot(x + 40, z - 13) < 14) continue;         // clearing del punto de partida
    if (Math.abs(x + 16) < 26 && z > 46 && z < 86) continue; // dejar libre el frente de la mansión
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.6, 6), M(0x6d4c2f)); tr.position.set(x, 1.3, z); scene.add(tr);
    const lv = new THREE.Mesh(new THREE.ConeGeometry(2.2, 4.4, 7), M(0x2e8b40)); lv.position.set(x, 4.4, z); scene.add(lv);
    blk(x, z, 1, 1);
  }

  // ---------- VECINOS paseando por la acera sur ----------
  (opts.vecinos || []).forEach((v, i) => {
    const doll = makeDoll({ gender: v.gender ?? 'chica', hair: v.hair, hairColor: v.hairColor ?? 0x3b2b20, outfit: v.outfit, outfitColor: v.color, face: v.face });
    const x0 = -60 + i * 42, z = 8.2;
    doll.position.set(x0, 0.24, z); scene.add(doll);
    const tag = makeTag(v.name, '#cfe3ff'); tag.scale.set(2.2, 0.55, 1); tag.position.y = 2.5; doll.add(tag);
    neighbors.push({ doll, from: x0 - 15, to: x0 + 15, t: rand(), speed: 0.35 + rand() * 0.4 });
    interactables.push({ type: 'npc', label: v.name, pos: doll.position, getText: () => {
      v.__n = (v.__n ?? -1) + 1;
      return v.__n === 0 ? v.line : (opts.saludos[v.__n % opts.saludos.length] ?? v.line);
    } });
  });

  // límites del mundo (solo si esta ciudad es TODO el mundo; en mundo abierto los pone buildWorld)
  if (opts.bounds !== false) {
    blk(0, -99, 240, 1.2); blk(0, 99, 240, 1.2); blk(-119.4, 0, 1.2, 200); blk(119.4, 0, 1.2, 200);
  }

  return { colliders, interactables, neighbors, swim, cochesTrafico, vehiculos, spawn: { x: -40, z: 13, yaw: Math.PI } };
}

// ============================================================
// MUNDO ABIERTO: las TRES ciudades en el mismo mapa, unidas
// por una gran autopista, con campos, árboles y colinas entre ellas.
// ============================================================
export function buildWorld(scene, chosenIdx, opts) {
  sceneTmp = scene;
  const SLOT = [-420, 0, 420]; // centro en X de cada ciudad

  // suelo gigante del mundo
  const world = new THREE.Mesh(new THREE.PlaneGeometry(1500, 900), M(0x5fae6a));
  world.rotation.x = -Math.PI / 2; scene.add(world);

  // gran autopista que recorre todo (misma línea que las avenidas)
  box(1250, 0.1, 12.5, 0x3a4048, 0, 0.11, -2);
  for (let x = -620; x < 625; x += 9) box(4, 0.06, 0.4, 0xf7d774, x, 0.18, -2);
  box(1250, 0.06, 0.35, 0xe8edf2, 0, 0.17, -8.1);
  box(1250, 0.06, 0.35, 0xe8edf2, 0, 0.17, 4.1);

  const colliders = [];
  const interactables = [];
  const neighbors = [];
  const swim = [];   // zonas de agua transitables (piscinas) en coords de mundo
  const coches = []; // tráfico rodando (sigue en coords locales de su ciudad)
  const vehiculos = []; // utilizables por el jugador (en coords de mundo)
  const blkW = (x, z, w, d) => colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });

  // campo entre ciudades: árboles, colinas, granjas sueltas
  const rand = mulberry32(chosenIdx * 7 + 101);
  const nearCity = (x, z) => SLOT.some((sx) => Math.abs(x - sx) < 128 && z > -78 && z < 102);
  for (let i = 0; i < 170; i++) {
    const x = -700 + rand() * 1400, z = -160 + rand() * 340;
    if (Math.abs(z + 2) < 10 || nearCity(x, z)) continue;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.8, 6), M(0x6d4c2f));
    tr.position.set(x, 1.4, z); scene.add(tr);
    const lv = new THREE.Mesh(new THREE.ConeGeometry(2.3, 4.6, 7), M(0x2e8b40));
    lv.position.set(x, 4.7, z); scene.add(lv);
    blkW(x, z, 1, 1);
  }
  for (let i = 0; i < 9; i++) {
    const x = -680 + rand() * 1360, z = (rand() > 0.5 ? 1 : -1) * (150 + rand() * 120);
    const hill = new THREE.Mesh(new THREE.SphereGeometry(34 + rand() * 26, 10, 6), M(0x4e9a5a));
    hill.scale.y = 0.28; hill.position.set(x, 0, z); scene.add(hill);
    if (Math.abs(x) > 140) blkW(x, z, 40, 20);
  }
  // alguna granja aislada entre ciudades
  for (const fx of [-215, 205]) {
    box(10, 5, 8, 0xc9a3a3, fx, 2.7, 60);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 3.4, 4), M(0x8a4a4a));
    roof.position.set(fx, 6.8, 60); roof.rotation.y = Math.PI / 4; scene.add(roof);
    box(1.6, 2.6, 0.2, 0x4a3626, fx, 1.5, 64.1);
    blkW(fx, 60, 10.5, 8.5);
    for (let s = 0; s < 7; s++) {
      const f = box(0.14, 1.1, 0.14, 0x7a5a35, fx - 6.5 + s * 2.2, 0.6, 70);
      if (s < 6) box(2.2, 0.1, 0.1, 0x7a5a35, fx - 5.4 + s * 2.2, 0.95, 70);
    }
    interactables.push({ type: 'info', label: 'Granja del Camino', pos: new THREE.Vector3(fx, 0, 66), text: 'Una granja entre ciudades. El granjero te regala naranjas si pasas a saludar. El mundo es más grande que tu ciudad: ¡explora!' });
  }

  // las 3 ciudades
  let spawn = null;
  (opts.names || ['Ciudad 1', 'Ciudad 2', 'Ciudad 3']);
  const names = opts.names || ['Ciudad 1', 'Ciudad 2', 'Ciudad 3'];
  for (let i = 0; i < 3; i++) {
    const off = SLOT[i];
    const g = new THREE.Group();
    g.position.set(off, 0, 0);
    scene.add(g);
    const misVecinos = (opts.vecinos || []).filter((_, k) => k % 3 === i);
    const d = buildCity(g, i, { vecinos: misVecinos, saludos: opts.saludos, casas: opts.casas, bounds: false });
    d.colliders.forEach((c) => { c.minX += off; c.maxX += off; });
    (d.swim || []).forEach((s) => swim.push({ x: s.x + off, z: s.z, w: s.w, d: s.d, feet: s.feet, pool: s.pool }));
    d.interactables.forEach((t) => {
      t.pos = new THREE.Vector3(t.pos.x + off, 0, t.pos.z);
      if (t.follow) t.off = off; // vecino paseante: su zona se actualiza cada fotograma
    });
    colliders.push(...d.colliders);
    interactables.push(...d.interactables);
    neighbors.push(...d.neighbors);
    coches.push(...d.cochesTrafico);
    // los vehículos del jugador pasan al nivel del mundo (coordenadas absolutas)
    for (const v of d.vehiculos) {
      g.remove(v.mesh);
      scene.add(v.mesh);
      v.mesh.position.x += off;
      const it = d.interactables.find(t => t.veh === v);
      if (it) it.pos.set(v.mesh.position.x, 0, v.mesh.position.z - 2.4);
      vehiculos.push(v);
    }

    // cartel de BIENVENIDA al borde sur de cada ciudad (se ve desde la calle)
    const pue = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.8, 7), new THREE.MeshLambertMaterial({ color: 0x6d4c2f }));
    pue.position.set(off, 1.4, 79); scene.add(pue);
    box(11, 1.9, 0.35, 0x245c33, off, 3.6, 79);
    const wt = makeTag(names[i], '#ffffff');
    wt.scale.set(7.5, 1.8, 1); wt.position.set(off, 3.6, 79.4); scene.add(wt);
    const dt = makeTag('Estás en: ' + names[i], '#b8f0c0');
    dt.scale.set(6, 1.4, 1); dt.position.set(off, 5.4, 79); scene.add(dt);

    if (i === chosenIdx) spawn = { x: d.spawn.x + off, z: d.spawn.z, yaw: d.spawn.yaw };
  }
  if (!spawn) spawn = { x: SLOT[chosenIdx] - 40, z: 13, yaw: Math.PI };

  // límites del mundo abierto
  blkW(0, -420, 1500, 2); blkW(0, 420, 1500, 2); blkW(-740, 0, 2, 900); blkW(740, 0, 2, 900);

  return { colliders, interactables, neighbors, swim, coches, vehiculos, spawn, cityCenters: SLOT, names };
}

// ============================================================
// HOTEL (interior): RECEPCIÓN + PASILLO + 4 HABITACIONES por piso
// ============================================================
export function buildHotelFloor(scene, floor) {
  sceneTmp = scene;
  const colliders = [];
  const interactables = [];
  const blk = (x, z, w, d) => colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const W = 44, D = floor === 0 ? 36 : 26;

  // suelo + alfombra
  box(W, 0.2, D, floor === 0 ? 0x8a6a52 : 0x7a5c48, 0, 0.1, 0);
  box(W - 6, 0.06, 26, 0xb71c1c, 0, 0.22, floor === 0 ? 4 : 0); // pasillo/albrera central
  box(14, 0.06, 10, 0x93414f, 0, 0.23, floor === 0 ? 12.5 : 7);
  // paredes exteriores
  box(W, 4.6, 0.7, 0x9b7d63, 0, 2.3, -D / 2);
  box(0.7, 4.6, D, 0x9b7d63, -W / 2, 2.3, 0);
  box(0.7, 4.6, D, 0x9b7d63, W / 2, 2.3, 0);
  if (floor === 0) {
    box(W / 2 - 2.4, 4.6, 0.7, 0x9b7d63, -W / 4 - 1.2, 2.3, D / 2);
    box(W / 2 - 2.4, 4.6, 0.7, 0x9b7d63, W / 4 + 1.2, 2.3, D / 2);
    const ex = makeTag('SALIDA a la calle (E)', '#b8f0c0'); ex.scale.set(4, 0.8, 1); ex.position.set(0, 3.1, D / 2 - 0.7); scene.add(ex);
    interactables.push({ type: 'exit', label: 'Salir del hotel', pos: new THREE.Vector3(0, 0, D / 2 - 1.6) });
  } else {
    box(W, 4.6, 0.7, 0x9b7d63, 0, 2.3, D / 2);
    // hueco de la escalera
    box(4, 4.6, 0.7, 0x9b7d63, -6, 2.3, D / 2);
    box(W / 2 - 4, 4.6, 0.7, 0x9b7d63, W / 4 + 2, 2.3, D / 2);
    const dn = makeTag('Bajar a recepcion (E)', '#ffe9a8'); dn.scale.set(3.6, 0.75, 1); dn.position.set(2, 3.1, D / 2 - 0.7); scene.add(dn);
    interactables.push({ type: 'stairs-down', label: 'Bajar a recepción', pos: new THREE.Vector3(2, 0, D / 2 - 1.6) });
    box(3.6, 0.06, 3, 0x6b4a2f, 2, 0.24, D / 2 - 1.2);
  }
  blk(0, -D / 2 - 1, W, 2); blk(-W / 2 - 1, 0, 2, D); blk(W / 2 + 1, 0, 2, D);
  if (floor === 1) { blk(-W / 4 - 1, D / 2, W / 2 - 4, 1.5); blk(W / 4 + 2, D / 2, W / 2 - 2, 1.5); }

  // techo + lámparas de techo
  box(W, 0.3, D, 0x4a3c30, 0, 4.9, 0);
  for (let lx = -16; lx <= 16; lx += 8) glow(1.2, 0.24, 1.2, 0xffe9a8, lx, 4.55, floor === 0 ? 5 : -2);

  const ROOMS = floor === 0
    ? [['Zamira', '¡Hola! Soy Zamira, la mayor. Esta es mi habitación, bienvenido/a.'],
       ['Alomino', 'Soy Alomino. Me gusta coser junto a la ventana de mi cuarto.'],
       ['Rodolfo', 'Rodolfo, encantada. Desde mi patio interior se ve la piscina de tu mansión.'],
       ['Razamia', '¡Razamia! Si necesitas algo de noche, llama a mi puerta.']]
    : [['Crosomio', 'De noche escucho la lluvia desde aquí. Siéntate, tengo galletas.'],
       ['Oracia', 'Oracia. Mi habitación es la del piano: siéntate y toca conmigo.'],
       ['Hotaru', '¡Hotaru! Esta cama es la más mullida de las ocho, ¿eh?'],
       ['Hikuari', 'Soy Hikuari, la más pequeña. ¡Mi cuarto tiene juguetes!']]
  const centers = [-16.5, -5.5, 5.5, 16.5], partXs = [-11, 0, 11];
  const backZ = -D / 2 + 5.5;               // centro de las habitaciones
  const wallZ = -D / 2 + 11;                // pared del pasillo

  // tabiques de habitaciones
  for (const px of partXs) { box(0.5, 4.2, 11, 0xb08a5a, px, 2.2, backZ); blk(px, backZ, 0.6, 11); }
  // pared del pasillo con 4 puertas abiertas (huecos de 3.2)
  const segs = [[-W / 2, centers[0] - 1.6], [centers[0] + 1.6, centers[1] - 1.6], [centers[1] + 1.6, centers[2] - 1.6], [centers[2] + 1.6, centers[3] - 1.6], [centers[3] + 1.6, W / 2]];
  for (const [a, b] of segs) { box(b - a, 4.2, 0.5, 0xb08a5a, (a + b) / 2, 2.2, wallZ); blk((a + b) / 2, wallZ, b - a, 0.7); }
  // marcos de puerta
  for (const c of centers) { box(3.4, 0.25, 0.7, 0x5d4037, c, 2.9, wallZ); }

  centers.forEach((cx, r) => {
    const [nombre, frase] = ROOMS[r];
    const t = makeTag('Hab. ' + (r + 1 + floor * 4) + ' — ' + nombre, '#ffe9a8');
    t.scale.set(3.4, 0.65, 1); t.position.set(cx, 3.5, wallZ + 0.6); scene.add(t);
    // CAMA con cabecero, manta y almohada
    box(3, 0.5, 4.4, 0xf2ede4, cx - 1.2, 0.45, -D / 2 + 2.9);            // somier
    box(3, 0.3, 4.5, 0x93414f, cx - 1.2, 0.72, -D / 2 + 3.4);            // manta
    box(3, 0.22, 1.1, 0xffffff, cx - 1.2, 0.85, -D / 2 + 1.1);           // almohada
    box(3.3, 1.7, 0.35, 0x5d4037, cx - 1.2, 0.85, -D / 2 + 0.55);        // cabecero madera
    blk(cx - 1.2, -D / 2 + 2.9, 3.4, 4.8);
    // mesita de noche + lámpara
    box(0.9, 0.8, 0.9, 0x6b4a2f, cx + 1.1, 0.6, -D / 2 + 1.2);
    glow(0.4, 0.5, 0.4, 0xffd97a, cx + 1.1, 1.3, -D / 2 + 1.2);
    blk(cx + 1.1, -D / 2 + 1.2, 1, 1);
    // ventanal con cortinas
    glow(2.8, 2, 0.12, 0x8fd0f7, cx + 0.4, 2.6, -D / 2 + 0.36);
    box(0.45, 2.6, 0.16, 0xd8b4c8, cx - 1.2, 2.4, -D / 2 + 0.5);
    box(0.45, 2.6, 0.16, 0xd8b4c8, cx + 2, 2.4, -D / 2 + 0.5);
    // vestidor / armario
    box(1.6, 3.1, 1.1, 0x7a5a35, cx + 3.4, 1.75, backZ + 1.6);
    blk(cx + 3.4, backZ + 1.6, 1.8, 1.3);
    // alfombrita
    box(2, 0.05, 1.4, [0xef9a9a, 0xce93d8, 0x90caf9, 0x80cbc4][r], cx, 0.24, backZ + 1);
    // la HERMANA en su cuarto
    const doll = makeDoll({ gender: 'chica', hair: [5, 0, 2, 4][r], hairColor: [0x3b2b20, 0x141414, 0xd9a441, 0xb5533c][r], outfit: r % 2 === 0 ? 0 : 1, outfitColor: [0xef9a9a, 0xce93d8, 0x90caf9, 0x80cbc4][r], face: r % 4 });
    doll.position.set(cx, 0.2, backZ + 1.2); scene.add(doll);
    interactables.push({ type: 'npc', label: nombre, pos: doll.position, text: frase });
  });

  if (floor === 0) {
    // RECEPCIÓN
    box(6, 1.5, 1.9, 0x5d4037, -8, 1, 10);
    box(6.4, 0.25, 2.2, 0x8a5f3e, -8, 1.85, 10);
    glow(0.5, 0.4, 0.4, 0xffe9a8, -9.8, 2.2, 10);
    const tr = makeTag('Recepcion', '#ffd97a'); tr.scale.set(2.4, 0.6, 1); tr.position.set(-8, 3.2, 10); scene.add(tr);
    interactables.push({ type: 'info', label: 'Recepción', pos: new THREE.Vector3(-8, 0, 12.4), text: 'El mostrador de "La Estrella". En el libro de registro las 8 hermanas firman cada mañana. Las escaleras están a la derecha.' });
    blk(-8, 10, 6.4, 2.3);
    // macetas + candelabro
    for (const mx of [-18, 18]) { box(1.1, 1, 1.1, 0x8f5e3c, mx, 0.7, 12); const b = new THREE.Mesh(new THREE.SphereGeometry(0.8, 7, 6), M(0x2e8b40)); b.position.set(mx, 2.1, 12); scene.add(b); blk(mx, 12, 1.2, 1.2); }
    // ESCALERA a la planta alta (se sube pulsando E)
    for (let st = 0; st < 9; st++) box(4.4, 0.32, 1.05, 0x6b4a2f, 16.5, 0.4 + st * 0.44, 15.4 - st * 1.0);
    box(0.14, 1, 9.6, 0x4a4038, 14.4, 2.6, 11); box(0.14, 1, 9.6, 0x4a4038, 18.6, 2.6, 11);
    const st1 = makeTag('Escaleras al 2° piso (E)', '#ffe9a8'); st1.scale.set(4.2, 0.7, 1); st1.position.set(16.5, 3.6, 16); scene.add(st1);
    interactables.push({ type: 'stairs-up', label: 'Subir al 2° piso', pos: new THREE.Vector3(16.5, 0, 16.2) });
    blk(16.5, 12.4, 4.6, 9);
  }

  const spawn = floor === 0 ? { x: 0, z: 8, yaw: Math.PI } : { x: 2, z: 6, yaw: Math.PI };
  return { colliders, interactables, neighbors: [], spawn };
}

// ============================================================
// Interiores sencillos: dulcería / farmacia / gimnasio / mansión
// ============================================================
export function buildSimpleInterior(scene, key, npcs) {
  sceneTmp = scene;
  const colliders = [];
  const interactables = [];
  const blk = (x, z, w, d) => colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const style = {
    dulceria: { suelo: 0xf8bbd0, pared: 0xe891b0 },
    farmacia: { suelo: 0xbfe6df, pared: 0x7fbcb4 },
    gimnasio: { suelo: 0x8f9aa4, pared: 0x5f6f7a },
    mansion: { suelo: 0xb08a5a, pared: 0x8a5f3e },
  }[key] || { suelo: 0xcccccc, pared: 0x999999 };
  const W = 28, D = 22;
  box(W, 0.2, D, style.suelo, 0, 0.1, 0);
  box(W, 4.4, 0.7, style.pared, 0, 2.2, -D / 2);
  box(0.7, 4.4, D, style.pared, -W / 2, 2.2, 0);
  box(0.7, 4.4, D, style.pared, W / 2, 2.2, 0);
  box(W / 2 - 2.4, 4.4, 0.7, style.pared, -W / 4 - 1.2, 2.2, D / 2);
  box(W / 2 - 2.4, 4.4, 0.7, style.pared, W / 4 + 1.2, 2.2, D / 2);
  box(W, 0.3, D, 0x3a3230, 0, 4.7, 0);
  for (let lx = -10; lx <= 10; lx += 5) glow(1, 0.22, 1, 0xffe9a8, lx, 4.45, 0);
  blk(0, -D / 2 - 1, W, 2); blk(-W / 2 - 1, 0, 2, D); blk(W / 2 + 1, 0, 2, D);
  const ex = makeTag('SALIDA (E)', '#b8f0c0'); ex.scale.set(2.6, 0.65, 1); ex.position.set(0, 3, D / 2 - 0.8); scene.add(ex);
  const pS1 = hojaPuerta(-2.4, D / 2 - 0.4, { ancho: 2.3, alto: 4.0, color: 0x5d4037, apertura: 2.1 });
  const pS2 = hojaPuerta(2.4, D / 2 - 0.4, { ancho: 2.3, alto: 4.0, color: 0x5d4037, mir: Math.PI, apertura: -2.1 });
  interactables.push({ type: 'exit', label: 'Salir a la ciudad', pos: new THREE.Vector3(0, 0, D / 2 - 1.6), abrir: () => { pS1.abrir(); pS2.abrir(); } });

  if (key === 'dulceria') {
    // estantes llenos de dulces por la pared del fondo
    for (let sh = 0; sh < 5; sh++) {
      const sx2 = -12 + sh * 6;
      box(5.2, 3.2, 0.9, 0x8d6e63, sx2, 1.9, -9.4);                    // estantería
      for (let fila = 0; fila < 3; fila++) {
        const fy = 1.1 + fila * 1.05;
        for (let j = 0; j < 4; j++) {
          const cx3 = sx2 - 1.8 + j * 1.2;
          if ((sh + fila + j) % 4 === 0) {                             // frasco de caramelos
            const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.85, 10),
              new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
            jar.position.set(cx3, fy + 0.45, -9.25); sceneTmp.add(jar);
            const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.6, 8), M([0xef5350, 0xffee58, 0x66bb6a, 0xab47bc][(j + fila) % 4]));
            fill.position.set(cx3, fy + 0.32, -9.25); sceneTmp.add(fill);
            const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.14, 10), M(0xffb74d));
            lid.position.set(cx3, fy + 0.92, -9.25); sceneTmp.add(lid);
          } else if ((sh + fila + j) % 4 === 1) {                       // piruletas
            const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 5), M(0xffffff));
            stick.position.set(cx3, fy + 0.5, -9.25); sceneTmp.add(stick);
            const pop = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), M([0xf06292, 0x4fc3f7, 0xba68c8, 0xffb300][j % 4]));
            pop.position.set(cx3, fy + 1.05, -9.25); sceneTmp.add(pop);
          } else if ((sh + fila + j) % 4 === 2) {                        // cajas de chocolates
            box(0.9, 0.45, 0.6, [0x8d6e63, 0x5d4037, 0xa1887f][(j + fila) % 3], cx3, fy + 0.28, -9.2);
            box(0.8, 0.1, 0.5, 0xffd54f, cx3, fy + 0.55, -9.2);
          } else {                                                      // bolsas de chuches
            box(0.7, 0.75, 0.35, [0x66bb6a, 0xef5350, 0x42a5f5][j % 3], cx3, fy + 0.42, -9.2);
            box(0.7, 0.14, 0.35, 0xffffff, cx3, fy + 0.82, -9.2);
          }
        }
      }
      blk(sx2, -9.4, 5.4, 1.1);
    }
    // vitrina de tartas junto al mostrador
    box(4, 1.1, 1.6, 0xd7ccc0, 7, 0.75, 3.5);
    const glass2 = box(3.8, 1.2, 1.4, 0xffffff, 7, 1.9, 3.5);
    glass2.material = new THREE.MeshPhongMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.3 });
    for (let c = 0; c < 3; c++) {
      const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.5, 12), M([0xf48fb1, 0xffcc80, 0xa1887f][c]));
      cake.position.set(5.8 + c * 1.2, 1.55, 3.5); sceneTmp.add(cake);
      const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), M(0xe53935));
      cherry.position.set(5.8 + c * 1.2, 1.9, 3.5); sceneTmp.add(cherry);
    }
    blk(7, 3.5, 4.2, 1.8);
    box(7, 1.2, 1.8, 0xd1567f, 0, 0.8, 4); blk(0, 4, 7, 2);
    interactables.push({ type: 'comprar', objeto: 'una bolsa de caramelos 🍬', precio: 5, label: 'Comprar dulces (5 🪙)', pos: new THREE.Vector3(-1.5, 0, 5.4) });
    const reg = box(1, 0.7, 0.8, 0x4a4038, 2.4, 1.75, 4); // caja registradora
    glow(0.7, 0.2, 0.5, 0x7fd7ff, 2.4, 2.15, 4);
    glow(2, 0.6, 0.1, 0xffd9e8, 0, 4.1, D / 2 - 0.5); // cartel luminoso
    interactables.push({ type: 'info', label: 'Mostrador de dulces', pos: new THREE.Vector3(0, 0, 5.8), text: 'Caramelos de todos los colores, chocolates y nubes recién hechas. Vera te regala una bolsa de bienvenida.' });
    interactables.push({ type: 'info', label: 'Vitrina de tartas', pos: new THREE.Vector3(7, 0, 5.2), text: 'Tartas de fresa, de caramelo y de chocolate… ¡Vera hornea cada mañana!' });
  } else if (key === 'farmacia') {
    // dos hileras de estantes con frascos y pociones de otro mundo
    for (let nivel = 0; nivel < 2; nivel++) {
      const sy = 1.6 + nivel * 1.6;
      box(W - 6, 0.24, 1.1, 0x5d4037, 0, sy, -9.6);
      for (let sh = 0; sh < 11; sh++) {
        const bx2 = -10.5 + sh * 2.1 + ((nivel + sh) % 2) * 0.5;
        const tinte = [0x4fc3f7, 0xba68c8, 0xffb74d, 0x81c784, 0xf06292][(sh * 2 + nivel) % 5];
        if ((sh + nivel) % 3 === 0) {                    // botella grande
          const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.1, 9),
            new THREE.MeshPhongMaterial({ color: tinte, transparent: true, opacity: 0.8, shininess: 80 }));
          bot.position.set(bx2, sy + 0.68, -9.6); sceneTmp.add(bot);
          const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.3, 8), M(0xa1887f));
          cork.position.set(bx2, sy + 1.35, -9.6); sceneTmp.add(cork);
        } else if ((sh + nivel) % 3 === 1) {             // poción brillante
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshPhongMaterial({ color: tinte, emissive: tinte, emissiveIntensity: 0.45, transparent: true, opacity: 0.9 }));
          orb.position.set(bx2, sy + 0.56, -9.6); sceneTmp.add(orb);
        } else {                                          // libreo de ungüento
          box(0.7, 0.5, 0.5, tinte, bx2, sy + 0.38, -9.6);
          box(0.72, 0.1, 0.52, 0xd7ccc0, bx2, sy + 0.68, -9.6);
        }
      }
    }
    blk(0, -9.6, W - 6, 1.2);
    // cruz verde luminosa en la pared
    glow(0.7, 2.4, 0.16, 0x69f0ae, W / 2 - 0.4, 3.2, -3); glow(2.4, 0.7, 0.16, 0x69f0ae, W / 2 - 0.4, 3.2, -3);
    // barrica de hierbas y caldero
    const barr = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.7, 1.4, 12), M(0x8d6e63));
    barr.position.set(-11, 0.9, -2); sceneTmp.add(barr); blk(-11, -2, 1.7, 1.7);
    const caldero = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), M(0x263238));
    caldero.scale.y = 0.7; caldero.position.set(11, 0.75, -6); sceneTmp.add(caldero);
    glow(0.9, 0.12, 0.9, 0x69f0ae, 11, 1.2, -6);
    blk(11, -6, 1.6, 1.6);
    box(7, 1.2, 1.8, 0x2f6d63, 0, 0.8, 4); blk(0, 4, 7, 2);
    interactables.push({ type: 'comprar', objeto: 'una poción burbujeante 🧪', precio: 10, label: 'Comprar poción (10 🪙)', pos: new THREE.Vector3(-1.5, 0, 5.4) });
    box(1.2, 0.9, 1, 0x5d4037, 2.6, 1.6, 4);              // libro mayor
    interactables.push({ type: 'info', label: 'Estante de pociones', pos: new THREE.Vector3(0, 0, -8), text: 'Jarabe de luna para el mareo, polvo de estrella para el sueño y ungüento de fénix para los rasguños. Todo de otro mundo.' });
    interactables.push({ type: 'info', label: 'Mostrador de la farmacia', pos: new THREE.Vector3(0, 0, 5.8), text: 'Marisol te explica cada frasco con paciencia. "Si te mareas, lo que necesitas es esta poción azul", dice sonriendo.' });
  } else if (key === 'gimnasio') {
    box(11, 0.3, 11, 0xc94f4f, 6, 0.26, -1);
    for (const s of [-1, 1]) { box(11, 0.12, 0.3, 0x263238, 6, 1 + (s + 1) / 2, -1 + s * 5.4); box(0.25, 1, 11, 0x263238, 6 + s * 5.4, 1, -1); }
    blk(6, -1, 0.5, 11); blk(11.4, -1, 0.5, 11);
    // zona de pesas: banco + rack de mancuernas ordenadas
    for (let i = 0; i < 2; i++) {
      box(2.6, 0.55, 0.9, 0x263238, -10 + i * 3.2, 0.5, -8);
      box(3.4, 0.22, 0.22, 0x11141a, -10 + i * 3.2, 1.15, -8);
      box(0.5, 0.85, 0.5, 0x11141a, -11.5 + i * 3.2, 1.15, -8);
      box(0.5, 0.85, 0.5, 0x11141a, -8.5 + i * 3.2, 1.15, -8);
      blk(-10 + i * 3.2, -8, 3.6, 1);
    }
    box(5, 1.4, 0.9, 0x37474f, -9, 0.8, -3.5);                       // rack
    for (let d = 0; d < 5; d++) {
      const db = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 8), M(0x11141a));
      db.rotation.z = Math.PI / 2; db.position.set(-10.7 + d * 0.85, 1.65, -3.5); sceneTmp.add(db);
    }
    blk(-9, -3.5, 5.2, 1.1);
    interactables.push({ type: 'entrenar', label: 'Entrenar con las pesas', pos: new THREE.Vector3(-9, 0, -2.4) });
    interactables.push({ type: 'entrenar', label: 'Correr en la cinta', pos: new THREE.Vector3(-10.4, 0, 5.8) });
    // cintas de correr
    for (let i = 0; i < 2; i++) {
      const tm = box(1.6, 0.35, 3.2, 0x263238, -11.5 + i * 2.2, 0.35, 4);
      tm.rotation.x = -0.08;
      box(1.5, 0.06, 2.8, 0x11141a, -11.5 + i * 2.2, 0.56, 4);
      box(1.6, 1.2, 0.3, 0x37474f, -11.5 + i * 2.2, 1, 2.6);
      glow(1.2, 0.35, 0.08, 0x7fd7ff, -11.5 + i * 2.2, 1.45, 2.66);
      blk(-11.5 + i * 2.2, 4, 1.8, 3.4);
    }
    // saco de boxeo colgado
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 5), M(0x8d6e63));
    rope.position.set(-2.5, 3.9, 8); sceneTmp.add(rope);
    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.6, 6, 10), M(0x6d3b2b));
    bag.position.set(-2.5, 2.2, 8); sceneTmp.add(bag);
    blk(-2.5, 8, 1.4, 1.4);
    const tbag = makeTag('Saco de boxeo', '#ffe9a8'); tbag.scale.set(2.6, 0.6, 1); tbag.position.set(-2.5, 3.9, 8); sceneTmp.add(tbag);
    interactables.push({ type: 'info', label: 'Saco de boxeo', pos: new THREE.Vector3(-4, 0, 8), text: '¡Bum, bum! Das cinco golpes perfectos. Nuria aplaude desde la puerta: "¡Mañana te apunto a la clase, venga!"' });
    // espejo de pared
    const mir = box(8, 2.6, 0.12, 0xbfd4e8, -4, 2.2, -10.6);
    mir.material = new THREE.MeshPhongMaterial({ color: 0xcfe6f7, shininess: 140 });
    blk(-4, -10.6, 8, 0.4);
  } else if (key === 'mansion') {
    box(9, 0.08, 7, 0x6b4a2f, -6, 0.25, -4);
    box(4.6, 0.9, 1.7, 0x5d4037, 8, 0.75, -6); box(4.6, 1.3, 0.5, 0x5d4037, 8, 1.1, -6.8);
    const t = makeTag('Sala de estar', '#ffe9a8'); t.scale.set(3, 0.7, 1); t.position.set(8, 2.8, -6); scene.add(t);
    box(1.6, 2, 1.2, 0x33241a, -1, 1.2, -10.4);           // chimenea
    glow(1.1, 0.7, 0.2, 0xff9a3d, -1, 0.9, -9.7);
    interactables.push({ type: 'info', label: 'Sala de estar', pos: new THREE.Vector3(-1, 0, -8), text: 'Una de las 4 salas de estar de tu mansión. Tiene chimenea y vistas al patio de la piscina. (Pronto podrás recorrer más pisos.)' });
  }

  (npcs || []).forEach((p, i) => {
    const doll = makeDoll({ gender: p.gender ?? 'chica', hair: p.hair, hairColor: p.hairColor ?? 0x3b2b20, outfit: p.outfit, outfitColor: p.color, face: p.face });
    doll.position.set((i - (npcs.length - 1) / 2) * 4, 0.2, key === 'farmacia' ? 5.2 : -3); scene.add(doll);
    const t = makeTag(p.name, '#ffe9a8'); t.scale.set(2.4, 0.6, 1); t.position.y = 2.5; doll.add(t);
    interactables.push({ type: 'npc', label: p.name, pos: doll.position, text: p.line });
  });

  return { colliders, interactables, neighbors: [], spawn: { x: 0, z: 4, yaw: Math.PI } };
}

// ============================================================
// CASA DE UN VECINO: interior acogedor (salón + cocina + dormitorio)
// ============================================================
const PELO_HEX = [0x3b2b20, 0x141414, 0xd9a441, 0xb5533c];
export function buildHouseInterior(scene, idx, vecino) {
  sceneTmp = scene;
  const colliders = [];
  const interactables = [];
  const blk = (x, z, w, d) => colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const glowOn = (w, h, d, c, x, y, z) => { const m = box(w, h, d, c, x, y, z); m.material = new THREE.MeshBasicMaterial({ color: c }); return m; };
  const pared = [0xd9c3a8, 0xc9d9e8, 0xe8c9cf, 0xcfe8cf, 0xe8e0c9, 0xd9c9e8][idx % 6];
  const W = 15, D = 11;

  box(W, 0.2, D, 0xa4784e, 0, 0.1, 0);                      // suelo de madera
  for (let lx = -W / 2 + 1; lx < W / 2; lx += 1.4) box(0.05, 0.22, D, 0x8a5f3e, lx, 0.11, 0);
  box(W, 4.2, 0.6, pared, 0, 2.1, -D / 2);
  box(0.6, 4.2, D, pared, -W / 2, 2.1, 0);
  box(0.6, 4.2, D, pared, W / 2, 2.1, 0);
  box(W / 2 - 2, 4.2, 0.6, pared, -W / 4 - 1, 2.1, D / 2);  // frente con hueco de puerta
  box(W / 2 - 2, 4.2, 0.6, pared, W / 4 + 1, 2.1, D / 2);
  box(W, 0.3, D, 0x5d4a38, 0, 4.5, 0);                      // techo
  blk(0, -D / 2 - 0.8, W, 1.6); blk(-W / 2 - 0.8, 0, 1.6, D); blk(W / 2 + 0.8, 0, 1.6, D);
  glowOn(1, 0.16, 1, 0xffe9a8, -4, 4.2, 0); glowOn(1, 0.16, 1, 0xffe9a8, 4, 4.2, -2);

  // SALÓN (izquierda)
  box(4, 0.5, 1.4, [0x93414f, 0x4a617c, 0x4f7a44][idx % 3], -4.6, 0.55, 1.2);        // sofá
  box(4, 0.9, 0.4, [0x93414f, 0x4a617c, 0x4f7a44][idx % 3], -4.6, 0.9, 1.9);         // respaldo
  box(1.1, 0.14, 0.5, 0xf5f1e8, -5.6, 0.92, 1.2); box(1.1, 0.14, 0.5, 0xffd97a, -3.6, 0.92, 1.2);
  box(1.9, 0.4, 1.1, 0x6b4a2f, -4.6, 0.4, -0.6);                                     // mesa centro
  box(1.6, 0.06, 0.9, 0xd7ccc0, -4.6, 0.63, -0.6);
  box(3.2, 0.5, 0.16, 0x1a2028, -4.6, 1.5, -D / 2 + 0.5);                            // TV
  glowOn(2.9, 0.42, 0.06, 0x7fd7ff, -4.6, 1.5, -D / 2 + 0.4);
  box(3.6, 0.06, 2.6, 0x93414f, -4.6, 0.22, 0.3);                                    // alfombra
  const cuadro = box(0.1, 1.1, 1.6, [0xffb74d, 0x4fc3f7, 0xf06292][idx % 3], -W / 2 + 0.36, 2.4, -1.5);
  blk(-4.6, 1.2, 4.4, 1.6); blk(-4.6, -0.6, 2.1, 1.3);

  // COCINA (fondo derecha)
  box(4.6, 1, 1, 0xd7ccc0, 4.7, 0.7, -D / 2 + 0.9);          // encimera
  box(4.6, 0.12, 1.05, 0x8a8f99, 4.7, 1.26, -D / 2 + 0.9);
  box(0.9, 0.4, 0.16, 0x37474f, 5.6, 1.5, -D / 2 + 0.42);    // fuegos
  box(1.2, 2, 0.9, 0xe8edf2, 2.2, 1.2, -D / 2 + 0.85);       // nevera
  box(3, 0.8, 0.7, 0x8a5f3e, 4.5, 3.2, -D / 2 + 0.75);       // armarios altos
  box(1.4, 0.75, 0.8, 0x6b4a2f, 3.4, 0.6, -2.6);             // mesita
  box(1.1, 0.1, 0.7, 0xd7ccc0, 3.4, 1, -2.6);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.34, 8), M(0xef5350));
  pot.position.set(4.4, 1.45, -D / 2 + 0.9); sceneTmp.add(pot);
  blk(4.7, -D / 2 + 0.9, 4.8, 1.2); blk(2.2, -D / 2 + 0.85, 1.4, 1.1); blk(3.4, -2.6, 1.6, 1);

  // DORMITORIO (frente derecha)
  box(2.2, 0.5, 3.4, 0xe8edf2, 5.6, 0.55, 3);                 // cama
  box(2.2, 0.34, 3.5, [0x4a617c, 0x93414f, 0x4f7a44][(idx + 1) % 3], 5.6, 0.85, 3.1);
  box(2.2, 0.2, 0.9, 0xffffff, 5.6, 1.05, 1.6);               // almohada
  box(2.4, 1.3, 0.3, 0x5d4037, 5.6, 0.9, 1.2);                // cabecero
  box(0.8, 0.7, 0.8, 0x6b4a2f, 3.9, 0.55, 1.5);               // mesilla
  glowOn(0.4, 0.4, 0.4, 0xffd97a, 3.9, 1.1, 1.5);             // flexo encendido
  box(1.3, 2.6, 0.9, 0x7a5a35, 6.8, 1.5, 0.4);                // armario
  blk(5.6, 3, 2.4, 3.6); blk(6.8, 0.4, 1.5, 1.1);

  // maceta
  box(0.7, 0.7, 0.7, 0x8f5e3c, -1.2, 0.55, D / 2 - 1.4);
  const bush = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.8, 6), M(0x2e8b40));
  bush.position.set(-1.2, 1.9, D / 2 - 1.4); sceneTmp.add(bush);

  // EL/LA VECINO/A dentro de su casa
  if (vecino) {
    const doll = makeDoll({ gender: 'chica', hair: vecino.hair ?? 1, hairColor: PELO_HEX[idx % 4], outfit: idx % 3, outfitColor: vecino.color, face: idx % 4 });
    doll.position.set(-2.2, 0.2, -0.4); sceneTmp.add(doll);
    const t = makeTag(vecino.name, '#ffe9a8'); t.scale.set(3, 0.7, 1); t.position.y = 2.6; doll.add(t);
    interactables.push({ type: 'npc', label: vecino.name, pos: doll.position, text: vecino.line });
  }

  const ex = makeTag('SALIDA (E)', '#b8f0c0'); ex.scale.set(2.4, 0.6, 1); ex.position.set(0, 3, D / 2 - 0.7); sceneTmp.add(ex);
  const pH1 = hojaPuerta(-1.1, D / 2 - 0.3, { ancho: 1.1, alto: 4.0, color: 0x5d4037, apertura: 2.0 });
  const pH2 = hojaPuerta(1.1, D / 2 - 0.3, { ancho: 1.1, alto: 4.0, color: 0x5d4037, mir: Math.PI, apertura: -2.0 });
  interactables.push({ type: 'exit', label: 'Salir a la calle', pos: new THREE.Vector3(0, 0, D / 2 - 1.2), abrir: () => { pH1.abrir(); pH2.abrir(); } });

  // --- TABIQUES que separan las estancias (salón | cocina + dormitorio) ---
  box(0.35, 4, 6.4, pared, 2.2, 2, -2.3); blk(2.2, -2.3, 0.4, 6.4);
  box(0.35, 4, 2.6, pared, 2.2, 2, 4.25); blk(2.2, 4.25, 0.4, 2.6);
  box(4.6, 4, 0.35, pared, 5.1, 2, -1.6); blk(5.1, -1.6, 4.6, 0.4);
  const tSala = makeTag('Salón', '#cfe3ff'); tSala.scale.set(1.8, 0.5, 1); tSala.position.set(-4, 3.2, 4.6); sceneTmp.add(tSala);
  const tCoc = makeTag('Cocina', '#cfe3ff'); tCoc.scale.set(1.8, 0.5, 1); tCoc.position.set(5, 3.2, -3.6); sceneTmp.add(tCoc);
  const tDorm = makeTag('Dormitorio', '#cfe3ff'); tDorm.scale.set(2.2, 0.5, 1); tDorm.position.set(5.2, 3.2, 3.4); sceneTmp.add(tDorm);
  return { colliders, interactables, neighbors: [], spawn: { x: 0, z: -0.5, yaw: Math.PI } };
}

// ============================================================
// TU MANSIÓN: salón, cocina, comedor, dormitorio, baño, vestidor
// ============================================================
export function buildMansionInterior(scene) {
  sceneTmp = scene;
  const colliders = [];
  const interactables = [];
  const blk = (x, z, w, d) => colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const glowOn = (w, h, d, c, x, y, z) => { const m = box(w, h, d, c, x, y, z); m.material = new THREE.MeshBasicMaterial({ color: c }); return m; };
  const W = 30, D = 24;

  // suelo de madera noble + paredes
  box(W, 0.2, D, 0xb08a5a, 0, 0.1, 0);
  for (let lx = -W / 2 + 1.2; lx < W / 2; lx += 1.6) box(0.06, 0.22, D, 0x8a5f3e, lx, 0.11, 0);
  box(W, 5, 0.7, 0xcbb490, 0, 2.5, -D / 2);
  box(0.7, 5, D, 0xcbb490, -W / 2, 2.5, 0);
  box(0.7, 5, D, 0xcbb490, W / 2, 2.5, 0);
  box(W / 2 - 2.6, 5, 0.7, 0xcbb490, -W / 4 - 1.3, 2.5, D / 2);
  box(W / 2 - 2.6, 5, 0.7, 0xcbb490, W / 4 + 1.3, 2.5, D / 2);
  box(W, 0.3, D, 0x4a3c30, 0, 5.3, 0);
  for (let lx = -10; lx <= 10; lx += 5) glowOn(1.4, 0.2, 1.4, 0xffe9a8, lx, 5.05, -4);
  blk(0, -D / 2 - 1, W, 2); blk(-W / 2 - 1, 0, 2, D); blk(W / 2 + 1, 0, 2, D);

  // ---------- COCINA (oeste, separada por tabique con arco) ----------
  box(0.35, 5, 4.6, 0xcbb490, -2.6, 2.5, -9.2);  blk(-2.6, -9.2, 0.45, 4.6);
  box(0.35, 5, 4.2, 0xcbb490, -2.6, 2.5, -2.6);  blk(-2.6, -2.6, 0.45, 4.2);
  box(0.5, 0.5, 2.4, 0x8a5f3e, -2.6, 4.6, -6.1); // dintel del arco
  const tCocM = makeTag('→ Cocina', '#cfe3ff'); tCocM.scale.set(2, 0.55, 1); tCocM.position.set(-2.6, 3.6, -6.1); sceneTmp.add(tCocM);
  box(8.5, 1, 1.1, 0xd7ccc0, -9.6, 0.7, -D / 2 + 1);
  box(8.5, 0.12, 1.15, 0x616a75, -9.6, 1.26, -D / 2 + 1);
  box(1.5, 0.08, 0.8, 0x1a2028, -12.2, 1.34, -D / 2 + 1);
  for (const [fx, fz] of [[-12.6, -D / 2 + 0.75], [-12.6, -D / 2 + 1.25], [-11.9, -D / 2 + 0.75], [-11.9, -D / 2 + 1.25]]) glowOn(0.35, 0.06, 0.35, 0xef5350, fx, 1.4, fz);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.4, 10), M(0xb0b7c4)); pot.position.set(-12.25, 1.6, -D / 2 + 1); sceneTmp.add(pot);
  box(1.5, 2.4, 1, 0xe8edf2, -6.2, 1.4, -D / 2 + 0.9);       // nevera
  box(7, 0.9, 0.6, 0x8a5f3e, -9.5, 3.4, -D / 2 + 0.7);       // muebles altos
  box(2.6, 0.9, 1.4, 0x6b4a2f, -11, 0.75, 3);                // isla con fregadero
  blk(-9.6, -D / 2 + 1, 8.7, 1.3); blk(-6.2, -D / 2 + 0.9, 1.7, 1.2); blk(-11, 3, 2.8, 1.6);
  const st = makeTag('Cocina · fogones', '#ffe9a8'); st.scale.set(3.4, 0.7, 1); st.position.set(-12, 2.2, -D / 2 + 1.6); sceneTmp.add(st);
  interactables.push({ type: 'cocinar', label: 'Cocinar algo rico', pos: new THREE.Vector3(-12.2, 0, -D / 2 + 2.4) });

  // ---------- COMEDOR (centro-oeste) ----------
  box(3.4, 0.9, 2, 0x8a5f3e, -9.8, 0.65, 8);
  box(3.6, 0.12, 2.2, 0xd7ccc0, -9.8, 1.16, 8);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 10), M(0xffffff)); plate.position.set(-9.8, 1.26, 8); sceneTmp.add(plate);
  for (const [cx2, cz2] of [[-11.4, 8], [-8.2, 8], [-9.8, 6.6], [-9.8, 9.4]]) {
    box(0.8, 0.5, 0.8, 0x6b4a2f, cx2, 0.35, cz2);
  }
  blk(-9.8, 8, 3.6, 2.2);
  interactables.push({ type: 'comer', label: 'Sentarse a comer', pos: new THREE.Vector3(-9.8, 0, 6.4) });

  // ---------- SALÓN (este) ----------
  box(5, 0.5, 1.5, 0x4a617c, 7.5, 0.55, 7);
  box(5, 1, 0.4, 0x4a617c, 7.5, 0.9, 7.7);
  box(1.3, 0.16, 0.6, 0xffd97a, 6, 0.86, 7); box(1.3, 0.16, 0.6, 0xf5f1e8, 9, 0.86, 7);
  blk(7.5, 7.3, 5.4, 1.4);
  interactables.push({ type: 'sentar', label: 'Sentarse en el sofá', pos: new THREE.Vector3(7.5, 0, 6.2), seat: { x: 7.5, z: 6.7, ry: Math.PI } });
  interactables.push({ type: 'usar', label: 'Ver la tele', pos: new THREE.Vector3(9.5, 0, 1.6), text: 'Pones las noticias del Reino Paralelo: "Maravillas en la Farmacia de Otro Mundo". Nada malo pasa en Mundo Mimi… por ahora.' });
  interactables.push({ type: 'comprar', objeto: 'un refresco bien frío 🥤', precio: 0, label: 'Abrir la nevera', pos: new THREE.Vector3(-6.2, 0, -9) });
  box(1.6, 0.7, 1.6, 0x93414f, 12.5, 0.55, 3.5);
  blk(12.5, 3.5, 1.8, 1.8);
  interactables.push({ type: 'sentar', label: 'Sentarse en el sillón', pos: new THREE.Vector3(11, 0, 3.5), seat: { x: 12.3, z: 3.5, ry: -Math.PI / 2 } });
  box(4.2, 0.14, 1.4, 0x1a2028, 9.5, 0.5, 0);
  box(3.4, 1.9, 0.18, 0x11141a, 9.5, 1.9, -1);
  glowOn(3.1, 1.6, 0.05, 0x7fd7ff, 9.5, 1.9, -0.88);
  box(6, 0.08, 4.5, 0x93414f, 8.5, 0.24, 4);
  blk(9.5, -0.7, 3.8, 0.8);

  // ---------- DORMITORIO (norte-este) con puerta ----------
  box(0.4, 5, 4.6, 0xbfa781, 3.6, 2.5, -9.4);   blk(3.6, -9.4, 0.5, 4.6);
  box(0.4, 5, 2.6, 0xbfa781, 3.6, 2.5, -3.3);   blk(3.6, -3.3, 0.5, 2.6);
  const pDorm = hojaPuerta(3.6, -4.6, { ancho: 2.3, alto: 4.4, color: 0x5d4037, mir: Math.PI / 2, apertura: -1.8 });
  box(3, 0.55, 4.6, 0xe8edf2, 9.6, 0.6, -8.5);
  box(3, 0.4, 4.7, 0x93414f, 9.6, 0.95, -8.3);
  box(1.35, 0.25, 1.3, 0xffffff, 8.2, 1.2, -10.3); box(1.35, 0.25, 1.3, 0xffffff, 11, 1.2, -10.3);
  box(3.3, 1.6, 0.35, 0x5d4037, 9.6, 1.0, -11.1);
  box(0.9, 0.8, 0.9, 0x6b4a2f, 7.6, 0.6, -10.8); glowOn(0.5, 0.5, 0.5, 0xffd97a, 7.6, 1.25, -10.8);
  blk(9.6, -9.5, 3.4, 3.6);
  const bedT = makeTag('Tu cama', '#ffe9a8'); bedT.scale.set(2.4, 0.6, 1); bedT.position.set(9.6, 2.6, -8.5); sceneTmp.add(bedT);
  interactables.push({ type: 'dormir', label: 'Acostarse (pasa la noche)', pos: new THREE.Vector3(8.4, 0, -6.6) });

  // ---------- VESTIDOR ----------
  box(3.2, 3.6, 1.2, 0x7a5a35, 5.4, 1.9, -3.5);
  const vtag = makeTag('Vestidor', '#ffe9a8'); vtag.scale.set(2.4, 0.6, 1); vtag.position.set(5.4, 4.2, -3.5); sceneTmp.add(vtag);
  blk(5.4, -3.5, 3.4, 1.4);
  interactables.push({ type: 'ropa', label: 'Abrir el vestidor (ropa)', pos: new THREE.Vector3(5.4, 0, -2.3) });

  // ---------- BAÑO (sureste) con ducha ----------
  box(0.4, 5, 7, 0xbfa781, 9.2, 2.5, 8.5);
  box(7, 5, 0.4, 0xbfa781, 12.5, 2.5, 5.2);
  blk(9.2, 8.5, 0.5, 7); blk(12.5, 8.2, 7, 0.5);
  box(2.4, 0.24, 2.4, 0xe8edf2, 12.4, 0.2, 9.8);
  const glass = box(2.4, 2.6, 0.08, 0xbfe3ff, 12.4, 1.6, 8.62);
  glass.material = new THREE.MeshPhongMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.35 });
  glowOn(0.3, 0.3, 0.3, 0xdfe8ef, 12.4, 2.9, 10.7);
  box(1.1, 0.9, 0.7, 0xffffff, 10.3, 0.65, 10.6);
  box(1.5, 0.9, 0.8, 0xd7ccc0, 10.6, 0.7, 5.9); glowOn(1.1, 0.1, 0.5, 0xbfe3ff, 10.6, 1.18, 5.85);
  const btag = makeTag('Baño', '#ffe9a8'); btag.scale.set(1.8, 0.5, 1); btag.position.set(12, 3.6, 9.6); sceneTmp.add(btag);
  interactables.push({ type: 'duchar', label: 'Ducharse', pos: new THREE.Vector3(11.6, 0, 9.3) });

  const ex = makeTag('SALIDA (E)', '#b8f0c0'); ex.scale.set(2.4, 0.6, 1); ex.position.set(0, 3.4, D / 2 - 0.8); sceneTmp.add(ex);
  interactables.push({ type: 'exit', label: 'Salir al patio', pos: new THREE.Vector3(0, 0, D / 2 - 1.4) });
  return { colliders, interactables, neighbors: [], spawn: { x: 0, z: 6, yaw: Math.PI } };
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
