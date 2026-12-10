import Phaser from 'phaser';

import { CITIES, BUILDINGS, HERMANAS, HOUSE_COUNT, MANSION_INDEX, MANSION_INFO, GameState, VECINOS, SALUDOS_VECINO } from '../data.js';
import { drawBuilding, headKey, BODY_TEX } from '../textures.js';

const W = 2400, H = 1700;         // tamaño del mundo (más grande que la pantalla)
const ROW_H = 640;                // fila de casas
const START_X = 135, PITCH = 180; // posición de la fila de 12 casas

const CASA_COLORES = [0xc9b8a3, 0xa3b8c9, 0xc9a3a3, 0xb0c9a3, 0xc9c1a3, 0xc9a3c2];
const HERMANA_ROPA = [0xef9a9a, 0xce93d8, 0x90caf9, 0x80cbc4, 0xfff59d, 0xf48fb1, 0xa5d6a7, 0xffab91];

export default class CityScene extends Phaser.Scene {
  constructor() { super('City'); }

  create() {
    const city = CITIES[GameState.cityIndex];

    // ---------- SUELO ----------
    this.add.rectangle(W / 2, H / 2, W, H, 0x3f8a4d).setOrigin(0.5); // hierba
    this.addgrass();

    // carretera horizontal
    const road = this.add.graphics();
    road.fillStyle(0x2b2f36).fillRect(0, 500, W, 84);
    road.fillStyle(0xf7d774);
    for (let x = 20; x < W; x += 90) road.fillRect(x, 540, 44, 5);
    // aceras
    road.fillStyle(0x556070).fillRect(0, 488, W, 12).fillRect(0, 584, W, 12);

    // camino a la puerta de la mansión
    const mx = START_X + MANSION_INDEX * PITCH + 105;
    road.fillStyle(0x8a8f99).fillRect(mx - 26, 584, 52, ROW_H + 150 - 584 + 120);

    // ---------- OBJETOS INTERACTUABLES Y COLISIONES ----------
    this.targets = [];
    this.colliders = this.physics.add.staticGroup();

    // Los 4 edificios
    const bgs = this.add.graphics();
    BUILDINGS.forEach((b) => {
      drawBuilding(this, bgs, b);
      this.bloquear(b.x, b.y - 10, b.w, b.h + 10);
      this.targets.push({ x: b.x, y: b.y - 10, w: b.w, h: b.h + 10, label: b.kind, text: b.info });
    });

    // LAS 12 CASAS (la del medio es la mansión del jugador)
    for (let i = 0; i < HOUSE_COUNT; i++) {
      const x = START_X + i * PITCH;
      if (i === MANSION_INDEX) this.dibujarMansion(x, bgs);
      else this.dibujarCasa(x, ROW_H + 15, 150, 120, CASA_COLORES[i % CASA_COLORES.length], `Casa ${i + 1}`, bgs);
      const w = i === MANSION_INDEX ? 210 : 150;
      const h = i === MANSION_INDEX ? 150 : 120;
      const y = i === MANSION_INDEX ? ROW_H : ROW_H + 15;
      this.bloquear(x, y, w, h);
    }

    // ---------- PARQUE (solo Ciudad 2) ----------
    if (city.park) this.dibujarParque(bgs);

    // ---------- ESTATUA DEL ARQUERO (solo Ciudad 3) ----------
    if (city.statue) this.dibujarEstatua(bgs);

    // ---------- ÁRBOLES Y FAROLAS decorativos ----------
    [ [80, 950], [400, 1200], [900, 1150], [1500, 1180], [2000, 1000], [2250, 1300],
      [600, 950], [1300, 1220], [1800, 950], [250, 1400], [1100, 1420], [1900, 1420] ]
      .forEach(([x, y]) => this.add.image(x, y, 'tree').setDepth(y / 1000));
    for (let x = 120; x < W; x += 380) this.add.image(x, 480, 'lamp').setDepth(0.4);

    // ---------- LAS 8 HERMANAS frente al hotel ----------
    this.dibujarHermanas();
    this.dibujarVecinos();

    // ---------- JUGADOR ----------
    const px = mx, py = 1120;
    const flaca = GameState.playerGender === 'chica' ? 0.85 : 1; // complexión según género
    const bodyTex = BODY_TEX[GameState.playerOutfit] ?? 'body_tee';
    const headTex = headKey(GameState.peinadoIdx ?? 0, GameState.iPeloColor ?? 0, GameState.playerFace ?? 0);
    this.body = this.physics.add.sprite(px, py, bodyTex).setScale(1.8 * flaca, 1.8).setTint(GameState.playerColor);
    this.head = this.add.image(px, py - 22, headTex).setScale(1.8);
    this.body.setCollideWorldBounds(true).setDepth(1.4);
    this.head.setDepth(1.5);
    this.physics.add.collider(this.body, this.colliders);
    this.nameTag = this.add.text(px, py - 42, GameState.playerName, {
      fontFamily: 'Verdana', fontSize: '13px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 5, y: 2 },
    }).setOrigin(0.5).setDepth(1.6);

    this.cameras.main.setBounds(0, 0, W, H).startFollow(this.body, false, 0.1, 0.1);
    this.cameras.main.setBackgroundColor('#0d1322');

    // ---------- CONTROLES ----------
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D,E,ESC');
    this.panel = null;

    // ---------- HUD ----------
    this.add.text(16, 12, `${city.name}  ·  ${GameState.playerName}`, {
      fontFamily: 'Verdana', fontSize: '20px', color: '#ffd97a',
      backgroundColor: 'rgba(10,14,24,0.7)', padding: { x: 12, y: 6 },
    }).setScrollFactor(0).setDepth(30);
    this.hint = this.add.text(this.scale.width / 2, this.scale.height - 40, '', {
      fontFamily: 'Verdana', fontSize: '20px', color: '#ffffff',
      backgroundColor: 'rgba(10,14,24,0.75)', padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);
    this.add.text(this.scale.width - 16, 12, 'WASD/flechas: mover · E: interactuar', {
      fontFamily: 'Verdana', fontSize: '14px', color: '#9fb3d1',
      backgroundColor: 'rgba(10,14,24,0.6)', padding: { x: 10, y: 5 },
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(30);

    this.input.keyboard.on('keydown-E', () => this.interactuar());
    this.input.keyboard.on('keydown-ESC', () => this.cerrarPanel());
  }

  // ---------- helpers ----------

  addgrass() {
    const g = this.add.graphics();
    for (let i = 0; i < 500; i++) {
      const x = Phaser.Math.Between(0, W), y = Phaser.Math.Between(0, H);
      g.fillStyle(0x4a9a58, 0.8).fillRect(x, y, 3, 7);
    }
    g.setDepth(-1);
  }

  bloquear(x, y, w, h) {
    const z = this.add.zone(x + w / 2, y + h / 2, w, h);
    this.physics.add.existing(z, true);
    this.colliders.add(z);
  }

  // dibujar una línea sobre un Graphics (versión segura)
  linea(g, x1, y1, x2, y2, grosor, color) {
    g.lineStyle(grosor, color);
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokePath();
  }

  dibujarCasa(x, y, w, h, color, nombre, g) {
    g.fillStyle(0x000000, 0.15).fillRect(x + 8, y + h - 4, w, 12);
    g.fillStyle(color).fillRect(x, y, w, h);
    g.fillStyle(0x5d4037).fillTriangle(x - 8, y, x + w / 2, y - 46, x + w + 8, y);
    g.fillStyle(0x3a2a18).fillRect(x + w / 2 - 16, y + h - 44, 32, 44);
    g.fillStyle(0x90caf9).fillRect(x + 16, y + 18, 30, 28).fillRect(x + w - 46, y + 18, 30, 28);
    if (nombre) {
      this.add.text(x + w / 2, y - 52, nombre, {
        fontFamily: 'Verdana', fontSize: '14px', color: '#ffffff',
        backgroundColor: 'rgba(0,0,0,0.45)', padding: { x: 6, y: 2 },
      }).setOrigin(0.5);
    }
  }

  dibujarMansion(x, g) {
    const y = ROW_H, w = 210, h = 150;
    // Mansión de madera: cuerpo grande + dos alas + tejado a cuatro aguas
    g.fillStyle(0x000000, 0.2).fillRect(x + 10, y + h - 4, w, 16);
    g.fillStyle(0xa4744e).fillRect(x, y, w, h);
    g.fillStyle(0x8a5f3e).fillRect(x - 30, y + 30, 36, h - 30);   // ala izquierda
    g.fillStyle(0x8a5f3e).fillRect(x + w - 6, y + 30, 36, h - 30); // ala derecha
    g.fillStyle(0x5d4037);
    g.fillTriangle(x - 14, y + 4, x + w / 2, y - 64, x + w + 14, y + 4); // tejado central
    g.fillRoundedRect(x - 34, y + 14, 44, 22, 6);
    g.fillRoundedRect(x + w - 10, y + 14, 44, 22, 6);
    // ventanas (3 habitaciones con baño y vestidor -> 3 ventanas arriba)
    g.fillStyle(0xffe082);
    for (let i = 0; i < 3; i++) g.fillRect(x + 34 + i * 58, y + 24, 34, 30);
    g.fillStyle(0x3a2a18).fillRect(x + w / 2 - 26, y + h - 58, 52, 58); // puerta doble
    g.fillStyle(0x90caf9).fillRect(x + 16, y + 76, 30, 26).fillRect(x + w - 46, y + 76, 30, 26);

    this.add.text(x + w / 2, y - 76, '🏡 TU MANSIÓN', {
      fontFamily: 'Verdana', fontSize: '18px', color: '#ffd97a',
      backgroundColor: 'rgba(0,0,0,0.55)', padding: { x: 8, y: 4 },
    }).setOrigin(0.5);

    // JARDÍN TRASERO: piscina con cascada + jacuzzi
    const cx = x + w / 2, by = y + h + 60;
    g.fillStyle(0x39c0ed).fillRoundedRect(cx - 90, by, 180, 90, 18);       // piscina
    g.fillStyle(0x8fe1ff, 0.6).fillRoundedRect(cx - 80, by + 10, 160, 30, 14); // reflejo
    g.fillStyle(0x6b7c8c).fillRect(cx - 96, by - 26, 192, 14);            // repisa de la cascada
    g.fillStyle(0xbfe9ff, 0.85);
    for (let i = 0; i < 7; i++) g.fillRect(cx - 84 + i * 26, by - 14, 8, 18); // hilos de agua
    g.fillStyle(0x4aa3c9).fillCircle(cx + 140, by + 45, 30);              // jacuzzi
    g.fillStyle(0xbfe9ff, 0.7);
    g.fillCircle(cx + 132, by + 38, 5).fillCircle(cx + 148, by + 50, 4).fillCircle(cx + 142, by + 32, 3); // burbujas

    this.add.text(cx + 10, by + 132, 'Piscina con cascada · Jacuzzi', {
      fontFamily: 'Verdana', fontSize: '13px', color: '#bfe9ff',
      backgroundColor: 'rgba(0,0,0,0.45)', padding: { x: 6, y: 2 },
    }).setOrigin(0.5);

    // colisiones del agua
    this.bloquear(cx - 96, by - 26, 192, 116);
    this.bloquear(cx + 106, by + 11, 68, 68);

    // interactuar con la mansión (la puerta)
    this.targets.push({ x: x + w / 2 - 40, y: y + h - 60, w: 80, h: 60, label: 'Tu mansión', text: MANSION_INFO });
  }

  dibujarParque(g) {
    const px = 1880, py = 120, pw = 470, ph = 330;
    g.fillStyle(0x35964a).fillRoundedRect(px, py, pw, ph, 24);      // hierba más verde
    g.fillStyle(0x2e7d32).fillRoundedRect(px - 6, py - 6, pw + 12, 14, 7); // borde
    g.fillStyle(0x39a0e8).fillEllipse(px + 240, py + 210, 170, 95); // estanque
    g.fillStyle(0x8fd0f7, 0.5).fillEllipse(px + 225, py + 198, 90, 34);
    g.fillStyle(0x8a5f3e);                                          // bancos
    g.fillRect(px + 90, py + 90, 60, 16).fillRect(px + 330, py + 120, 60, 16);
    this.add.text(px + pw / 2, py - 26, '🌳 Parque de la Ciudad', {
      fontFamily: 'Verdana', fontSize: '20px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 10, y: 4 },
    }).setOrigin(0.5);
    [ [px + 60, py + 200], [px + 150, py + 60], [px + 400, py + 240], [px + 320, py + 60], [px + 90, py + 280] ]
      .forEach(([x, y]) => this.add.image(x, y, 'tree'));
    this.bloquear(px + 155, py + 162, 170, 95); // el agua no se pisa
    this.targets.push({ x: px, y: py, w: pw, h: ph, label: 'Parque', text: 'Un parque enorme con estanque, bancos y árboles. Paseo perfecto para relajarte en tu nueva ciudad. (Fase 4: patos, barcas y eventos del sandbox.)' });
  }

  dibujarEstatua(g) {
    const cx = 2100, cy = 720; // plazoleta frente a la fila de casas
    g.fillStyle(0x9aa7b8).fillCircle(cx, cy, 150);            // plazoleta de piedra
    g.fillStyle(0xb8c4d4).fillCircle(cx, cy, 130);
    g.fillStyle(0x6b7c8c).fillRoundedRect(cx - 40, cy + 10, 80, 40, 6); // pedestal
    g.fillStyle(0x2f6d63).fillRect(cx - 28, cy - 8, 56, 20);  // placa
    // figura del arquero
    g.fillStyle(0xd9c26a);
    g.fillCircle(cx, cy - 96, 12);                              // cabeza
    g.fillRect(cx - 10, cy - 84, 20, 52);                       // torso
    g.fillRect(cx - 46, cy - 88, 38, 9);                        // brazo con arco
    g.fillRect(cx + 6, cy - 78, 34, 9);                          // brazo trasero
    // arco (media luna) y flecha
    g.lineStyle(7, 0xd9c26a);
    g.beginPath(); g.arc(cx - 58, cy - 84, 34, -Math.PI / 2, Math.PI / 2, false); g.strokePath();
    this.linea(g, cx - 58, cy - 118, cx - 58, cy - 50, 3, 0xffffff); // cuerda
    this.linea(g, cx - 84, cy - 84, cx - 20, cy - 84, 4, 0xffd97a);  // flecha
    // plumas de la flecha
    g.fillStyle(0xffd97a).fillTriangle(cx - 20, cy - 90, cx - 20, cy - 78, cx - 6, cy - 84);

    this.add.text(cx, cy - 150, '🏹 Estatua del Gran Arquero', {
      fontFamily: 'Verdana', fontSize: '20px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 10, y: 4 },
    }).setOrigin(0.5);
    this.bloquear(cx - 42, cy - 110, 84, 160);
    this.targets.push({ x: cx - 90, y: cy - 130, w: 180, h: 220, label: 'Estatua del Gran Arquero', text: 'La leyenda dice que el Gran Arquero protegió esta ciudad con su última flecha. Nadie sabe quién la esculpió... pero nunca falla un deseo hecho frente a ella. (Fase 4: misterio de la estatua.)' });
  }

  dibujarHermanas() {
    this.add.text(330, 96, '✨ "La Estrella" ✨', {
      fontFamily: 'Georgia, serif', fontSize: '16px', color: '#ffd97a',
    }).setOrigin(0.5).setDepth(0.3);

    const PEINADOS_HERMANAS = [5, 1, 6, 7, 8, 3, 2, 1]; // rizado, lacio, V, dos coletas, cola, coleta, moño...
    HERMANAS.forEach((h, i) => {
      const x = 200 + (i % 4) * 78;
      const y = 435 + Math.floor(i / 4) * 55;
      const body = this.add.image(x, y, 'body_tee').setScale(1.6 * 0.82, 1.6).setTint(HERMANA_ROPA[i]).setDepth(1.3); // flacas
      this.add.image(x, y - 20, headKey(PEINADOS_HERMANAS[i], i % 4, i % 4)).setScale(1.6).setDepth(1.3); // peinados y rostros variados
      this.add.text(x, y - 42, h.name, {
        fontFamily: 'Verdana', fontSize: '12px', color: '#ffe9a8',
        backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 5, y: 2 },
      }).setOrigin(0.5).setDepth(1.4);
      this.targets.push({ x: x - 18, y: y - 30, w: 36, h: 50, label: h.name, text: h.line });
      // pequeño balanceo para que se sientan vivas
      this.tweens.add({ targets: body, y: y - 2, duration: 600 + i * 90, yoyo: true, repeat: -1 });
    });
  }

  // ---------- VECINOS (pasean y se puede hablar con ellos) ----------
  dibujarVecinos() {
    VECINOS.forEach((v, i) => {
      const cont = this.add.container(v.x, v.y).setDepth(1.3);
      const baseX = 1.6 * (v.outfit === 'vestido' ? 0.85 : 1);
      const body = this.add.image(0, 0, BODY_TEX[v.outfit] ?? 'body_tee')
        .setScale(baseX, 1.6).setTint(v.color);
      const head = this.add.image(0, -20, headKey(v.hair, i % 4, v.face)).setScale(1.6);
      const tag = this.add.text(0, -42, v.name, {
        fontFamily: 'Verdana', fontSize: '12px', color: '#cfe3ff',
        backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 5, y: 2 },
      }).setOrigin(0.5);
      cont.add([body, head, tag]);

      // hitbox que seguiremos mientras pasea; las frases rotan con getText()
      const t = {
        x: v.x - 18, y: v.y - 30, w: 36, h: 50, label: v.name, sprite: cont,
        getText: () => {
          v.__char = (v.__char ?? -1) + 1;
          return v.__char === 0 ? v.line : SALUDOS_VECINO[(v.__char - 1) % SALUDOS_VECINO.length];
        },
      };
      this.targets.push(t);

      // paseo horizontal (va y viene)
      const rango = Phaser.Math.Between(40, 80);
      const dir = i % 2 === 0 ? 1 : -1;
      this.tweens.add({
        targets: cont, x: v.x + rango * dir,
        duration: Phaser.Math.Between(2600, 3600),
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
        onUpdate: () => { t.x = cont.x - t.w / 2; }, // la zona de "pulsar E" acompaña al vecino
      });
      this.tweens.add({ targets: head, y: -22, duration: 500 + i * 60, yoyo: true, repeat: -1 });
    });
  }

  // ---------- INTERACCIÓN ----------

  nearestTarget() {
    const p = this.body;
    let best = null, bestD = 110;
    for (const t of this.targets) {
      if (t.sprite) t.x = t.sprite.x - t.w / 2; // blancos móviles (vecinos)
      const nx = Phaser.Math.Clamp(p.x, t.x, t.x + t.w);
      const ny = Phaser.Math.Clamp(p.y, t.y, t.y + t.h);
      const d = Phaser.Math.Distance.Between(p.x, p.y, nx, ny);
      if (d < bestD) { bestD = d; best = t; }
    }
    return best;
  }

  interactuar() {
    if (this.panel) { this.cerrarPanel(); return; }
    const t = this.nearestTarget();
    if (!t) return;

    const W2 = this.scale.width, H2 = this.scale.height;
    const cont = this.add.container(W2 / 2, H2 / 2).setDepth(40).setScrollFactor(0);
    const fondo = this.add.rectangle(0, 0, 620, 260, 0x0a0e18, 0.92).setStrokeStyle(2, 0xffd97a);
    const titulo = this.add.text(-290, -110, t.label, {
      fontFamily: 'Verdana', fontSize: '22px', color: '#ffd97a',
    });
    const texto = (typeof t.getText === 'function') ? t.getText() : t.text;
    const cuerpo = this.add.text(-290, -70, texto, {
      fontFamily: 'Verdana', fontSize: '16px', color: '#e8eefc', wordWrap: { width: 560 },
    });
    const cerrar = this.add.text(0, 108, '[ E / ESC para cerrar ]', {
      fontFamily: 'Verdana', fontSize: '14px', color: '#9fb3d1',
    }).setOrigin(0.5);
    cont.add([fondo, titulo, cuerpo, cerrar]);
    cont.setScale(0.8).setAlpha(0);
    this.tweens.add({ targets: cont, scale: 1, alpha: 1, duration: 150 });
    this.panel = cont;
  }

  cerrarPanel() {
    if (this.panel) { this.panel.destroy(); this.panel = null; }
  }

  update() {
    // bloquear movimiento mientras hay panel abierto
    const speed = this.panel ? 0 : 230;
    const v = { x: 0, y: 0 };
    const k = this.cursors, w = this.wasd;
    if (k.left.isDown || w.A.isDown) v.x = -1;
    else if (k.right.isDown || w.D.isDown) v.x = 1;
    if (k.up.isDown || w.W.isDown) v.y = -1;
    else if (k.down.isDown || w.S.isDown) v.y = 1;
    if (v.x && v.y) { v.x *= 0.72; v.y *= 0.72; } // normalizar diagonal

    this.body.setVelocity(v.x * speed, v.y * speed);
    this.body.setFlipX(v.x < 0);

    // sincronizar cabeza y etiqueta con el cuerpo
    this.head.setPosition(this.body.x, this.body.y - 22);
    this.nameTag.setPosition(this.body.x, this.body.y - 44);

    // aviso de interacción
    if (!this.panel) {
      const t = this.nearestTarget();
      this.hint.setText(t ? `Pulsa [E] — ${t.label}` : '').setVisible(!!t);
    } else {
      this.hint.setVisible(false);
    }
  }
}
