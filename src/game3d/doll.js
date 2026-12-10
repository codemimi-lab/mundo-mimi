import * as THREE from 'three';

const M = (c) => new THREE.MeshLambertMaterial({ color: c });
export const SKIN = 0xf0c8a0;

// Opciones 3D (coherentes con el taller 2D que ya te gustó)
export const HAIR_3D = ['largo y rizado', 'largo y lacio', 'dos coletas', 'cola de caballo', 'coleta', 'moño', 'corto', 'puntas'];
export const GENDER_HAIRS = { chica: [0, 1, 2, 3, 4, 5, 6], chico: [6, 7, 3, 4] };
export const HAIR_COLORS = [
  { n: 'castaño', c: 0x3b2b20 }, { n: 'negro', c: 0x141414 },
  { n: 'rubio', c: 0xd9a441 }, { n: 'pelirrojo', c: 0xb5533c },
];
export const FACES_3D = ['feliz', 'seria', 'pícara', 'sorprendida'];
export const OUTFITS_3D = ['vestido', 'camiseta', 'chaqueta', 'traje de baño', 'sudadera', 'uniforme', 'pijama', 'esmoquin'];
export const GENDER_OUTFITS = { chica: [0, 1, 2, 4, 5, 6, 7], chico: [1, 2, 4, 5, 6, 7] };
// En el vestidor sí se puede poner TODO, incluido el traje de baño (3)
export const CLOSET_OUTFITS = { chica: [0, 1, 2, 3, 4, 5, 6, 7], chico: [1, 2, 3, 4, 5, 6, 7] };
// Paleta de color de ropa (índices 0..n). Se comparte entre el taller y la escena.
export const OUTFIT_COLORS = [0x4fc3f7, 0xef5350, 0x66bb6a, 0xffb74d, 0xab47bc, 0xf06292, 0x26c6da, 0xffee58];

// Muñeco low-poly: caja de cabeza + torso + piernas + pelo + cara.
// opts: { gender, hair, hairColor, outfit, outfitColor, face, scale }
export function makeDoll(opts = {}) {
  const o = Object.assign({
    gender: 'chica', hair: 0, hairColor: 0x3b2b20, outfit: 1, outfitColor: 0x4fc3f7,
    face: 0, scale: 1,
  }, opts);

  const g = new THREE.Group();
  const flaca = o.gender === 'chica';
  const ropa = OUTFITS_3D[o.outfit] ?? 'camiseta';

  // piernas
  const legs = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.42 : 0.5, 0.45, 0.32), M(0x2b3446));
  legs.position.y = 0.22;
  g.add(legs);

  // torso (vestido = falda más ancha abajo)
  if (ropa === 'traje de baño') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.5 : 0.62, 0.8, 0.4), M(SKIN));
    torso.position.y = 0.85;
    g.add(torso);
    const shorts = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.54 : 0.66, 0.34, 0.44), M(o.outfitColor));
    shorts.position.y = 0.62;
    g.add(shorts);
    if (flaca) { const top = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.44), M(o.outfitColor)); top.position.y = 1.02; g.add(top); }
  } else if (ropa === 'vestido') {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.35, 0.55), M(o.outfitColor));
    skirt.position.y = 0.62;
    const top = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.46 : 0.6, 0.45, 0.38), M(o.outfitColor));
    top.position.y = 1.0;
    g.add(skirt, top);
  } else if (ropa === 'sudadera') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.56 : 0.7, 0.85, 0.46), M(o.outfitColor));
    torso.position.y = 0.87; g.add(torso);
    const capucha = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.3), M(o.outfitColor));
    capucha.position.set(0, 1.3, -0.3); g.add(capucha);
    const bolsillo = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.24, 0.06), M(0x000000));
    bolsillo.material = new THREE.MeshLambertMaterial({ color: 0x000000, transparent: true, opacity: 0.18 });
    bolsillo.position.set(0, 0.7, 0.25); g.add(bolsillo);
  } else if (ropa === 'uniforme') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.5 : 0.62, 0.8, 0.4), M(0xf1f2f6));
    torso.position.y = 0.85; g.add(torso);
    const corbata = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.06), M(o.outfitColor));
    corbata.position.set(0, 0.92, 0.22); g.add(corbata);
    if (flaca) { const falda = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.5), M(0x2b3446)); falda.position.y = 0.6; g.add(falda); }
  } else if (ropa === 'pijama') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.54 : 0.66, 0.82, 0.42), M(o.outfitColor));
    torso.position.y = 0.86; g.add(torso);
    legs.material = M(o.outfitColor);                       // pantalón a juego
    const boton = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.05), M(0xffffff));
    boton.position.set(0, 0.88, 0.23); g.add(boton);
    const gorro = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.5), M(o.outfitColor));
    gorro.position.set(0, 1.52, -0.05); g.add(gorro);       // gorro de dormir
  } else if (ropa === 'esmoquin') {
    const chaq = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.56 : 0.7, 0.84, 0.46), M(0x171d29));
    chaq.position.y = 0.87; g.add(chaq);
    const camisa = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.8, 0.06), M(0xf7f8fb));
    camisa.position.set(0, 0.87, 0.24); g.add(camisa);
    const pajarita = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.08), M(o.outfitColor));
    pajarita.position.set(0, 1.24, 0.22); g.add(pajarita);
    legs.material = M(0x171d29);
  } else {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(flaca ? 0.5 : 0.66, 0.8, 0.4), M(o.outfitColor));
    torso.position.y = 0.85;
    g.add(torso);
    if (ropa === 'chaqueta') { // banda más oscura = cremallera
      const zip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 0.42), M(0x000000));
      zip.position.y = 0.85; zip.material = new THREE.MeshLambertMaterial({ color: 0x222833 });
      g.add(zip);
    }
  }

  // brazos (traje de baño: piel · esmoquin: negro · uniforme: blanco · resto: color de ropa)
  const armC = ropa === 'traje de baño' ? SKIN : ropa === 'esmoquin' ? 0x171d29 : ropa === 'uniforme' ? 0xf1f2f6 : o.outfitColor;
  const bw = flaca ? 0.14 : 0.17;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.62, bw), M(armC));
  armL.position.set(-(flaca ? 0.34 : 0.42), 0.95, 0);
  const armR = armL.clone(); armR.position.x = -armL.position.x;
  g.add(armL, armR);

  // cabeza
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.58, 0.56), M(SKIN));
  head.position.y = 1.58;
  g.add(head);
  const hy = head.position.y;

  // cara (dos ojos + boca), mirando a +z
  const ink = M(0x33241a);
  const eye = new THREE.BoxGeometry(0.09, 0.1, 0.03);
  const eL = new THREE.Mesh(eye, ink); eL.position.set(-0.14, hy + 0.03, 0.29);
  const eR = new THREE.Mesh(eye, ink); eR.position.set(0.14, hy + 0.03, 0.29);
  g.add(eL, eR);
  if (o.face === 2) { eL.scale.y = 0.25; eR.scale.y = 1; }                 // pícara (guiño)
  if (o.face === 1) { eL.scale.y = 0.7; eR.scale.y = 0.7; }                // seria
  if (o.face === 3) { eL.scale.set(1.3, 1.3, 1); eR.scale.set(1.3, 1.3, 1); } // sorprendida
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(o.face === 3 ? 0.14 : 0.22, 0.07, 0.03), M(0x8a4a3a));
  mouth.position.set(0, hy - 0.15, 0.29);
  if (o.face === 3) mouth.scale.y = 1.8;                                    // boca abierta
  g.add(mouth);

  // pelo (caja encima + extras por estilo)
  const hc = typeof o.hairColor === 'number' ? o.hairColor : 0x3b2b20;
  const hairMat = M(hc);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.2, 0.64), hairMat);
  cap.position.set(0, hy + 0.32, 0);
  g.add(cap);
  const H = HAIR_3D[o.hair] ?? 'corto';
  const panel = (w, h, x, y, z) => { const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), hairMat); p.position.set(x, y, z); g.add(p); };
  if (H === 'largo y lacio' || H === 'largo y rizado' || H === 'dos coletas') {
    panel(0.16, 0.75, -0.3, hy - 0.1, 0.3); panel(0.16, 0.75, 0.3, hy - 0.1, 0.3); // mechones
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.8, 0.12), hairMat);
    back.position.set(0, hy - 0.05, -0.31); g.add(back);
  }
  if (H === 'largo y rizado') {
    for (let i = 0; i < 4; i++) {
      const curl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), hairMat);
      curl.position.set(-0.28 + i * 0.19, hy + 0.44, 0.05 * (i % 2 ? 1 : -1));
      g.add(curl);
    }
  }
  if (H === 'dos coletas') {
    for (const sx of [-0.42, 0.42]) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.16), hairMat);
      t.position.set(sx, hy - 0.12, 0.12); g.add(t);
      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), M(0xffffff));
      bow.position.set(sx, hy + 0.16, 0.12); g.add(bow);
    }
  }
  if (H === 'cola de caballo') {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), hairMat);
    tail.position.set(0, hy - 0.1, -0.4); g.add(tail);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.2), M(0xffffff));
    band.position.set(0, hy + 0.28, -0.36); g.add(band);
  }
  if (H === 'coleta') {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.55, 0.15), hairMat);
    tail.position.set(0.34, hy - 0.05, -0.1); g.add(tail);
  }
  if (H === 'moño') {
    const bun = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), hairMat);
    bun.position.set(0, hy + 0.52, -0.05); g.add(bun);
  }
  if (H === 'puntas') {
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.12), hairMat);
      sp.position.set(-0.18 + i * 0.18, hy + 0.48, 0.1 - i * 0.1);
      sp.rotation.z = (i - 1) * 0.3; g.add(sp);
    }
  }

  g.scale.setScalar(o.scale);
  g.userData.doll = o;
  return g;
}

// Burbuja de diálogo flotante (canvas redondeado con texto ajustado)
export function makeBubble(text, color = '#233052') {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 200;
  const x = c.getContext('2d');
  x.fillStyle = color;
  x.beginPath(); x.roundRect(12, 12, 616, 148, 26); x.fill();
  x.beginPath(); x.moveTo(295, 158); x.lineTo(320, 186); x.lineTo(345, 158); x.fill();
  x.fillStyle = '#ffffff';
  x.font = '34px Verdana';
  x.textAlign = 'center';
  const palabras = String(text).split(' ');
  const lineas = []; let cur = '';
  for (const p of palabras) {
    if (x.measureText(cur + ' ' + p).width > 560) { lineas.push(cur); cur = p; }
    else cur = cur ? cur + ' ' + p : p;
  }
  if (cur) lineas.push(cur);
  lineas.slice(0, 3).forEach((l, i) => x.fillText(l, 320, 62 + i * 42));
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  spr.scale.set(5.4, 1.7, 1);
  return spr;
}

// Etiqueta flotante con nombre (sprite de canvas de ALTA resolución)
export function makeTag(text, color = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(10,14,24,0.78)';
  x.beginPath(); x.roundRect(16, 24, 608, 112, 30); x.fill();
  x.font = 'bold 74px Verdana'; x.fillStyle = color;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text.slice(0, 18), 320, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  spr.scale.set(3.2, 0.8, 1);
  return spr;
}
