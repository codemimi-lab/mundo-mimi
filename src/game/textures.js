// ============================================================
// TEXTURAS GENERADAS POR CÓDIGO
// En vez de descargar imágenes, "dibujamos" con Phaser y
// guardamos cada dibujo como una textura en memoria.
// ============================================================

export const OUTFITS = ['camiseta', 'vestido', 'chaqueta'];
export const HAIR_STYLES = [
  'corto', 'largo lacio', 'moño', 'coleta', 'puntas', 'largo rizado', 'corte en V',
  'dos coletas', 'cola de caballo',
];
// Nombres bonitos para el menú (misma posición que HAIR_STYLES)
export const HAIR_LABELS = [
  'corto', 'largo y lacio', 'moño', 'coleta', 'puntas', 'largo y rizado', 'corte en V',
  'dos coletas', 'cola de caballo',
];
export const FACES = ['feliz', 'seria', 'pícara', 'sorprendida'];
// Opciones según género elegido (los índices apuntan a HAIR_STYLES / OUTFITS)
export const GENDER_OPTIONS = {
  // rizado, lacio, corte V, dos coletas, cola de caballo, coleta, moño
  chica: { peinados: [5, 1, 6, 7, 8, 3, 2], ropas: ['vestido', 'camiseta', 'chaqueta'] },
  chico: { peinados: [0, 4, 8, 3], ropas: ['camiseta', 'chaqueta'] }, // corto, puntas, cola de caballo, coleta
};
export const HAIR_COLORS = [
  { c: 0x3b2b20, n: 'castaño' },
  { c: 0x141414, n: 'negro' },
  { c: 0xd9a441, n: 'rubio' },
  { c: 0xb5533c, n: 'pelirrojo' },
];
export const BODY_TEX = { camiseta: 'body_tee', vestido: 'body_dress', chaqueta: 'body_jacket' };

export function createTextures(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // --- píxel blanco 1x1 (para rectángulos tintados: agua, charcos, etc.)
  g.fillStyle(0xffffff); g.fillRect(0, 0, 1, 1);
  g.generateTexture('white', 1, 1);

  // --- cuerpos de ropa (base blanca; se tiñen con el color elegido)
  // camiseta
  g.clear();
  g.fillStyle(0xffffff); g.fillRoundedRect(2, 0, 12, 16, 4);
  g.fillStyle(0x000000, 0.25); g.fillRect(6, 0, 4, 2); // cuello
  g.generateTexture('body_tee', 16, 16);
  // vestido (falda en triangulo)
  g.clear();
  g.fillStyle(0xffffff); g.fillRoundedRect(4, 0, 8, 8, 3);            // torso
  g.fillTriangle(4, 6, 12, 6, 15, 16); g.fillTriangle(4, 6, 12, 6, 1, 16); // falda
  g.fillStyle(0x000000, 0.25); g.fillRect(6, 0, 4, 2);
  g.generateTexture('body_dress', 16, 16);
  // chaqueta (con cremallera)
  g.clear();
  g.fillStyle(0xffffff); g.fillRoundedRect(2, 0, 12, 16, 4);
  g.fillStyle(0x000000, 0.3); g.fillRect(7, 2, 2, 14);                // cremallera
  g.fillStyle(0x000000, 0.2); g.fillRect(2, 3, 12, 2);                // linea hombros
  g.generateTexture('body_jacket', 16, 16);

  // --- todas las cabezas: 4 peinados x 4 colores de pelo
  for (let s = 0; s < HAIR_STYLES.length; s++) {
    for (let c = 0; c < HAIR_COLORS.length; c++) {
      for (let f = 0; f < 4; f++) {
        g.clear();
        const hair = HAIR_COLORS[c].c;
        const skin = 0xf6c99a;
      // fondo de pelo largo según estilo
      if (s === 1) g.fillStyle(hair).fillRoundedRect(1, 4, 14, 13, 5);        // largo lacio: cae recto
      if (s === 3) g.fillStyle(hair).fillEllipse(14, 11, 7, 12);             // coleta lateral
      if (s === 6) g.fillStyle(hair).fillRoundedRect(0, 3, 16, 14, 4);       // corte en V: melena ancha
      g.fillStyle(skin).fillCircle(8, 8, 7);                                  // cara
      g.fillStyle(hair);                                                      // flequillo
      if (s === 0) g.fillCircle(8, 5, 6.5);                                  // corto
      if (s === 1) g.fillCircle(8, 5, 6);                                    // lacio
      if (s === 2) { g.fillCircle(8, 5.5, 6); g.fillCircle(8, 0.5, 3.5); }     // moño
      if (s === 3) g.fillCircle(8, 5, 6.2);                                  // coleta
      if (s === 4) {                                                          // puntas
        g.fillTriangle(1, 7, 4, -3, 7, 6);
        g.fillTriangle(5, 6, 8, -4, 11, 6);
        g.fillTriangle(9, 6, 12, -3, 15, 7);
      }
      if (s === 5) {                                                          // largo rizado: melena con volumen
        for (let b = 0; b < 4; b++) {                                        // corona de rizos
          const bx = 2.5 + b * 3.6;
          g.fillCircle(bx, 3.5 + (b % 2) * 1.4, 3.0);
        }
        for (let d = 0; d < 4; d++) {                                        // rizos que caen a los lados
          g.fillCircle(1.5, 7 + d * 3, 2.6);
          g.fillCircle(14.5, 7 + d * 3, 2.6);
        }
        g.fillCircle(8, 5, 5.4);                                             // flequillo rizado
        g.fillCircle(4.5, 5.5, 2.6).fillCircle(11.5, 5.5, 2.6);              // volumen frontal
      }
      if (s === 6) {                                                          // corte en V: flequillo triangular
        g.fillTriangle(1, 3, 8, 11, 15, 3);
        g.fillRect(1, 2, 14, 3);
      }
      if (s === 7) {                                                          // dos coletas
        g.fillCircle(8, 5, 6);
        g.fillEllipse(1, 11, 6, 11);                                         // coleta izquierda
        g.fillEllipse(15, 11, 6, 11);                                        // coleta derecha
        g.fillStyle(0xffffff, 0.5); g.fillCircle(2.5, 6.5, 1.4).fillCircle(13.5, 6.5, 1.4); // lazos
      }
      if (s === 8) {                                                          // cola de caballo
        g.fillCircle(8, 5, 6.3);
        g.fillStyle(hair); g.fillRoundedRect(11, 0, 5, 13, 2.5);             // melena recogida cayendo
        g.fillStyle(0xffffff, 0.55); g.fillCircle(12.5, 2.5, 1.6);           // recogedor
      }
        drawFace(g, f);
        g.generateTexture(headKey(s, c, f), 16, 16);
      }
    }
  }

  // --- árbol
  g.clear();
  g.fillStyle(0x6d4c2f); g.fillRect(11, 20, 8, 16);
  g.fillStyle(0x2e7d32); g.fillCircle(15, 14, 13);
  g.fillStyle(0x3f9142); g.fillCircle(11, 10, 8);
  g.generateTexture('tree', 30, 38);

  // --- farola
  g.clear();
  g.fillStyle(0x444a55); g.fillRect(4, 6, 4, 26);
  g.fillStyle(0xf7d774); g.fillCircle(6, 6, 6);
  g.generateTexture('lamp', 14, 34);

  g.destroy();
}

export function headKey(style, color, face = 0) { return `head_${style}_${color}_${face}`; }

// --- rasgos de rostro (se dibujan al final, en pequeño)
function drawFace(g, f) {
  const ink = 0x5b3a24;
  g.lineStyle(1, ink);
  if (f === 0) {                       // feliz: puntos + sonrisa
    g.fillStyle(ink).fillCircle(6, 9.5, 1).fillCircle(10, 9.5, 1);
    g.beginPath(); g.arc(8, 10.5, 2.5, 0, Math.PI); g.strokePath();
  } else if (f === 1) {                // seria: puntos + línea
    g.fillStyle(ink).fillCircle(6, 9.5, 1).fillCircle(10, 9.5, 1);
    g.fillRect(6.5, 12, 3, 0.8);
  } else if (f === 2) {                // pícara: ojo guiñado + sonrisa ladeada
    g.fillStyle(ink).fillRect(4.8, 9.2, 2.4, 0.9).fillCircle(10, 9.5, 1);
    g.beginPath(); g.arc(8.5, 10.8, 2.2, 0.15, Math.PI * 0.9); g.strokePath();
  } else {                             // sorprendida: ojos grandes + boca abierta
    g.fillStyle(ink).fillCircle(6, 9.3, 1.4).fillCircle(10, 9.3, 1.4);
    g.fillCircle(8, 12.3, 1.3);
  }
}

// Dibuja un edificio (muros, tejado, ventanas por planta, puerta)
// sobre un objeto Graphics. No necesita texturas externas.
export function drawBuilding(scene, g, b) {
  const { x, y, w, h, wall, roof, floors, name } = b;

  // sombra suave en el suelo
  g.fillStyle(0x000000, 0.18);
  g.fillRect(x + 10, y + h - 4, w, 16);

  // muros
  g.fillStyle(wall); g.fillRect(x, y, w, h);
  // tejado (franja superior oscura)
  g.fillStyle(roof); g.fillRect(x - 8, y - 22, w + 16, 30);
  g.fillStyle(0x000000, 0.12); g.fillRect(x - 8, y + 2, w + 16, 6);

  // ventanas: una fila por planta
  const rows = floors;
  const marginX = 24, doorW = 40, doorH = 54;
  const usableW = w - marginX * 2;
  const cols = Math.max(2, Math.floor(usableW / 62));
  const winW = 34, winH = 30;
  const stepX = usableW / cols;
  const rowH = (h - doorH - 30) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + marginX + c * stepX + (stepX - winW) / 2;
      const wy = y + 18 + r * rowH;
      g.fillStyle(0x1d2733); g.fillRect(wx - 3, wy - 3, winW + 6, winH + 6); // marco
      g.fillStyle(0xbfe3ff); g.fillRect(wx, wy, winW, winH);                 // cristal
      g.fillStyle(0x1d2733, 0.5); g.fillRect(wx + winW / 2 - 1, wy, 2, winH); // cruce
    }
  }

  // puerta
  const dx = x + w / 2 - doorW / 2;
  const dy = y + h - doorH;
  g.fillStyle(0x3a2a18); g.fillRect(dx - 4, dy - 4, doorW + 8, doorH + 4);
  g.fillStyle(0x7a5a35); g.fillRect(dx, dy, doorW, doorH);
  g.fillStyle(0xf7d774); g.fillCircle(dx + doorW - 9, dy + doorH / 2, 3);

  // cartel con el nombre
  scene.add.text(x + w / 2, y - 34, name, {
    fontFamily: 'Verdana, sans-serif',
    fontSize: '20px',
    color: '#ffffff',
    backgroundColor: 'rgba(0,0,0,0.55)',
    padding: { x: 10, y: 4 },
  }).setOrigin(0.5);
}
