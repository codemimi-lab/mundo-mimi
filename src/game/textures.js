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

  // --- todas las cabezas: 9 peinados x 4 colores x 4 rostros
  for (let s = 0; s < HAIR_STYLES.length; s++) {
    for (let c = 0; c < HAIR_COLORS.length; c++) {
      for (let f = 0; f < 4; f++) {
        g.clear();
        const hair = HAIR_COLORS[c].c;
        const skin = 0xf6c99a;

        // 1) melena DETRÁS de la cara (para los estilos largos)
        g.fillStyle(hair);
        if (s === 1 || s === 5 || s === 6) g.fillRoundedRect(0.5, 5, 15, 12, 5);
        if (s === 3) g.fillEllipse(14.5, 12, 6.5, 11);
        if (s === 7) { g.fillEllipse(1, 12, 5.5, 10.5).fillEllipse(15, 12, 5.5, 10.5); }
        if (s === 8) g.fillRoundedRect(11.5, 4, 5, 11.5, 2.5);

        // 2) cara (óvalo de piel, centrada baja para dejar sitio al pelo)
        g.fillStyle(skin).fillEllipse(8, 9.4, 13.4, 13);

        // 3) pelo ENCIMA: gorra que nunca baja de y≈7.5
        g.fillStyle(hair).fillEllipse(8, 3.6, 14.8, 8.2);
        if (s === 1) {                                            // lacio: mechones rectos a los lados
          g.fillRect(1.2, 7, 2.4, 8).fillRect(12.4, 7, 2.4, 8);
        }
        if (s === 2) g.fillCircle(8, 0.5, 3);                     // moño
        if (s === 4) {                                            // puntas
          g.fillTriangle(1, 4.5, 3.5, -3, 6, 4);
          g.fillTriangle(5, 4, 8, -4, 11, 4);
          g.fillTriangle(10, 4, 12.5, -3, 15, 4.5);
        }
        if (s === 5) {                                            // rizado: corona de bucles
          for (let b = 0; b < 5; b++) g.fillCircle(1.6 + b * 3.3, 2.6 + (b % 2) * 1.3, 2.4);
          g.fillCircle(1.3, 8.5, 2.2).fillCircle(14.7, 8.5, 2.2); // bucles laterales
        }
        if (s === 6) g.fillTriangle(1.6, 5.5, 8, 8.6, 14.4, 5.5); // flequillo en V (solo centro)
        if (s === 7) {                                            // dos coletas con lazos
          g.fillStyle(0xffffff, 0.6).fillCircle(1.6, 6.5, 1.5).fillCircle(14.4, 6.5, 1.5);
        }
        if (s === 8) g.fillStyle(0xffffff, 0.6).fillCircle(13.4, 5.5, 1.5); // lazo del recogido

        // 4) rostro, siempre sobre la zona de piel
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

// --- rasgos de rostro (en la zona baja de la cara, siempre sobre la piel)
function drawFace(g, f) {
  const ink = 0x4a2f1c;
  const skin = 0xf6c99a;
  const eyeY = 9.6, mouthY = 12.6;
  // ojos: blanco + pupila (para que se lean bien)
  for (const ex of [5.6, 10.4]) {
    g.fillStyle(0xffffff).fillCircle(ex, eyeY, 1.9);
    g.fillStyle(ink).fillCircle(ex, eyeY + 0.2, 1.0);
  }
  g.lineStyle(1, ink);
  if (f === 0) {                                   // feliz: sonrisa amplia
    g.fillStyle(skin).fillCircle(5.6, eyeY, 0).fillCircle(10.4, eyeY, 0);
    g.beginPath(); g.arc(8, 11.4, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); g.strokePath();
  } else if (f === 1) {                            // seria: boca recta
    g.beginPath(); g.moveTo(6.2, mouthY); g.lineTo(9.8, mouthY); g.strokePath();
  } else if (f === 2) {                            // pícara: guiño + sonrisa ladeada
    g.fillStyle(skin).fillCircle(5.6, eyeY, 1.9);  // tapa el ojo izquierdo
    g.fillStyle(ink).fillRect(4.6, eyeY - 0.3, 2.2, 0.8); // pestaña cerrada
    g.fillStyle(ink).fillCircle(10.4, eyeY + 0.2, 1.0);   // ojo derecho abierto
    g.beginPath(); g.arc(8.4, 11.6, 2.3, 0.1 * Math.PI, 0.8 * Math.PI); g.strokePath();
  } else {                                         // sorprendida: ojos abiertos + boca "o"
    g.fillStyle(0xffffff).fillCircle(5.6, eyeY, 2.3).fillCircle(10.4, eyeY, 2.3);
    g.fillStyle(ink).fillCircle(5.6, eyeY, 1.1).fillCircle(10.4, eyeY, 1.1);
    g.fillCircle(8, mouthY, 1.5);
  }
  // cejas ligeras para dar expresión
  if (f === 1) g.fillStyle(ink).fillRect(4.6, eyeY - 2.6, 2, 0.7).fillRect(9.4, eyeY - 2.6, 2, 0.7);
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
