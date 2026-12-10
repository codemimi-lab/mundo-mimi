import Phaser from 'phaser';
import { GameState, BUILDINGS, HERMANAS, VECINOS, DULCERA } from '../data.js';
import { headKey, BODY_TEX } from '../textures.js';

const HERMANA_ROPA = [0xef9a9a, 0xce93d8, 0x90caf9, 0x80cbc4, 0xfff59d, 0xf48fb1, 0xa5d6a7, 0xffab91];
const PEINADOS_H = [5, 1, 6, 7, 8, 3, 2, 1];

// Estilo de sala por edificio: color de suelo, pared y un dibujo de mobiliario.
const SALAS = {
  hotel:    { suelo: 0x6d4c41, pared: 0x8d6e63, alfombra: 0xb71c1c, titulo: 'Hotel "La Estrella" · recibimiento' },
  dulceria: { suelo: 0xf8bbd0, pared: 0xf48fb1, alfombra: 0xffd54f, titulo: 'Tienda de Dulces · planta baja' },
  farmacia: { suelo: 0xb2dfdb, pared: 0x80cbc4, alfombra: 0x4db6ac, titulo: 'Farmacia de Otro Mundo · mostrador' },
  gimnasio: { suelo: 0x90a4ae, pared: 0x607d8b, alfombra: 0xef5350, titulo: 'Gimnasio · sala de pesas' },
};

// Escena de interior: los personajes están DENTRO del edificio.
export default class InteriorScene extends Phaser.Scene {
  constructor() { super('Interior'); }

  init(data) { this.buildingKey = data.key || 'hotel'; }

  create() {
    const W = this.scale.width, H = this.scale.height;
    const sala = SALAS[this.buildingKey] || SALAS.hotel;

    // Pared exterior (toda la pantalla) + suelo interior
    this.add.rectangle(W / 2, H / 2, W, H, sala.pared);
    const rx = 70, ry = 70, rw = W - 140, rh = H - 140;
    this.add.rectangle(W / 2, H / 2, rw, rh, sala.suelo);
    // alfombra central
    this.add.rectangle(W / 2, H / 2 + 40, rw * 0.5, rh * 0.42, sala.alfombra, 0.35).setStrokeStyle(3, 0xffffff, 0.25);
    // zócalo (borde interior)
    this.add.rectangle(W / 2, H / 2, rw, rh).setStrokeStyle(6, 0x000000, 0.25);

    // ---- puertas de salida (abajo al centro) ----
    const doorX = W / 2;
    this.add.rectangle(doorX, ry + rh, 130, 12, 0x1b5e20); // hueco de puerta
    this.add.text(doorX, ry + rh - 26, 'SALIDA → E', {
      fontFamily: 'Verdana', fontSize: '16px', color: '#ffffff',
      backgroundColor: 'rgba(27,94,32,0.85)', padding: { x: 8, y: 3 },
    }).setOrigin(0.5);

    // mobiliario decorativo según edificio
    this.mobiliario(this.buildingKey, sala, rx, ry, rw, rh, W, H);

    // ---- PERSONAJES DENTRO ----
    this.targets = [];
    const npcs = this.personajes(this.buildingKey);
    npcs.forEach((p, i) => this.personaje(p, i, npcs.length, W, H));

    // ---- JUGADOR ----
    this.body = this.physics.add.sprite(W / 2, H / 2 + 150, BODY_TEX[GameState.playerOutfit] ?? 'body_tee')
      .setScale((GameState.playerGender === 'chica' ? 1.53 : 1.8), 1.8).setTint(GameState.playerColor);
    this.head = this.add.image(W / 2, H / 2 + 128, headKey(GameState.peinadoIdx ?? 0, GameState.iPeloColor ?? 0, GameState.playerFace ?? 0)).setScale(1.8);
    this.nameTag = this.add.text(W / 2, H / 2 + 108, GameState.playerName, {
      fontFamily: 'Verdana', fontSize: '13px', color: '#fff', backgroundColor: 'rgba(0,0,0,0.5)',
      padding: { x: 5, y: 2 },
    }).setOrigin(0.5);
    this.body.setCollideWorldBounds(true);

    // Colisiones con las paredes (zonas estáticas)
    this.walls = this.physics.add.staticGroup();
    this.addPared(rx, 0, rw, ry + 4);          // arriba
    this.addPared(rx, ry + rh - 4, rw, H - (ry + rh) + 8); // abajo
    this.addPared(0, ry, rx + 4, rh);          // izq
    this.addPared(rx + rw - 4, ry, W - (rx + rw) + 8, rh); // der
    this.physics.add.collider(this.body, this.walls);

    // límites del mundo = pantalla
    this.physics.world.setBounds(0, 0, W, H);
    this.cameras.main.setBounds(0, 0, W, H);

    // ---- HUD ----
    this.add.text(16, 16, '🏛️ ' + sala.titulo, {
      fontFamily: 'Verdana', fontSize: '20px', color: '#ffd97a',
      backgroundColor: 'rgba(10,14,24,0.7)', padding: { x: 12, y: 6 },
    }).setScrollFactor(0).setDepth(30);
    this.add.text(W - 16, 16, 'E: hablar / salir · ESC: volver a la ciudad', {
      fontFamily: 'Verdana', fontSize: '14px', color: '#9fb3d1',
      backgroundColor: 'rgba(10,14,24,0.6)', padding: { x: 10, y: 5 },
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(30);
    this.hint = this.add.text(W / 2, H - 34, '', {
      fontFamily: 'Verdana', fontSize: '20px', color: '#fff',
      backgroundColor: 'rgba(10,14,24,0.75)', padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);
    this.panel = null;

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D,E,ESC');
    this.input.keyboard.on('keydown-E', () => this.accionar());
    this.input.keyboard.on('keydown-ESC', () => { if (this.panel) this.cerrarPanel(); else this.salir(); });

    this.doorZone = { x: doorX - 70, y: ry + rh - 20, w: 140, h: 40 };

    // Breve explicación al entrar (para que "se entienda" qué hacer)
    if (this.data.get('welcome')) {
      this.tweens.add({
        targets: this.add.text(W / 2, H / 2 - 40, this.data.get('welcome'), {
          fontFamily: 'Verdana', fontSize: '17px', color: '#ffffff',
          backgroundColor: 'rgba(10,14,24,0.85)', padding: { x: 16, y: 10 },
          wordWrap: { width: 620 }, align: 'center',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(35).setAlpha(0),
        alpha: 1, duration: 300,
      });
    }
  }

  addPared(x, y, w, h) {
    const z = this.add.zone(x + w / 2, y + h / 2, w, h);
    this.physics.add.existing(z, true);
    this.walls.add(z);
  }

  // quién vive/trabaja dentro de cada edificio
  personajes(key) {
    if (key === 'hotel') {
      return HERMANAS.map((h, i) => ({
        name: h.name, line: h.line, color: HERMANA_ROPA[i], hair: PEINADOS_H[i],
        face: i % 4, outfit: i % 2 === 0 ? 'vestido' : 'camiseta', flaca: true,
      }));
    }
    if (key === 'dulceria') return [{ ...DULCERA, flaca: true }];
    const dentro = VECINOS.filter(v => v.inside === key);
    return dentro.map(v => ({ ...v, flaca: v.outfit === 'vestido' }));
  }

  personaje(p, i, total, W, H) {
    // repartidos en semicírculo en la parte superior de la sala
    const t = total === 1 ? 0.5 : i / (total - 1);
    const x = W * 0.28 + t * W * 0.44;
    const y = H * 0.34 + (i % 2) * 44;
    const sx = 1.6 * (p.flaca ? 0.82 : 1);
    const body = this.add.image(x, y, BODY_TEX[p.outfit] ?? 'body_tee').setScale(sx, 1.6).setTint(p.color).setDepth(1.3);
    this.add.image(x, y - 20, headKey(p.hair ?? 1, i % 4, p.face ?? 0)).setScale(1.6).setDepth(1.3);
    this.add.text(x, y - 42, p.name, {
      fontFamily: 'Verdana', fontSize: '12px', color: '#ffe9a8',
      backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 5, y: 2 },
    }).setOrigin(0.5).setDepth(1.4);
    this.targets.push({ x: x - 20, y: y - 32, w: 40, h: 54, label: p.name, text: p.line });
    this.tweens.add({ targets: body, y: y - 2, duration: 600 + i * 80, yoyo: true, repeat: -1 });
  }

  // dibujos decorativos según el edificio (no colisionan)
  mobiliario(key, sala, rx, ry, rw, rh, W, H) {
    const g = this.add.graphics().setDepth(0.5);
    if (key === 'hotel') {
      // recepción + lámpara de estrella
      g.fillStyle(0x5d4037).fillRect(W / 2 - 150, ry + 40, 300, 46);
      g.fillStyle(0xffd97a).fillCircle(W / 2, ry + 20, 10);
      g.fillStyle(0x3e2723).fillRect(rx + 40, ry + 120, 70, 130); // mostrador lateral
    } else if (key === 'dulceria') {
      // estanterías de caramelos de colores
      for (let s = 0; s < 3; s++) {
        g.fillStyle(0x8d6e63).fillRect(rx + 60 + s * 150, ry + 40, 120, 150);
        for (let c = 0; c < 12; c++) {
          g.fillStyle([0xef5350, 0xffee58, 0x66bb6a, 0x42a5f5, 0xab47bc][c % 5]);
          g.fillCircle(rx + 82 + s * 150 + (c % 4) * 26, ry + 66 + Math.floor(c / 4) * 42, 9);
        }
      }
    } else if (key === 'farmacia') {
      // estantería con frascos "de otro mundo"
      g.fillStyle(0x00695c).fillRect(rx + 60, ry + 40, rw - 120, 60);
      for (let p = 0; p < 10; p++) {
        g.fillStyle([0x4fc3f7, 0xba68c8, 0xffb74d, 0x81c784][p % 4], 0.9);
        g.fillRoundedRect(rx + 80 + p * ((rw - 160) / 10), ry + 48, 22, 44, 5);
      }
      g.fillStyle(0xffffff, 0.15).fillRect(W / 2 - 40, H / 2 - 40, 80, 80);
    } else if (key === 'gimnasio') {
      // mancuernas y sacos
      for (let b = 0; b < 4; b++) {
        g.fillStyle(0x263238).fillRect(rx + 70 + b * 90, ry + 50, 60, 18);
        g.fillStyle(0x37474f).fillCircle(rx + 70 + b * 90, ry + 59, 16).fillCircle(rx + 130 + b * 90, ry + 59, 16);
      }
      g.fillStyle(0xb71c1c).fillRoundedRect(W - rx - 90, ry + 150, 50, 130, 20); // saco de boxeo
    }
  }

  // ---------- interacción ----------

  masCercano() {
    const p = this.body;
    let best = null, bestD = 120;
    for (const t of this.targets) {
      const nx = Phaser.Math.Clamp(p.x, t.x, t.x + t.w);
      const ny = Phaser.Math.Clamp(p.y, t.y, t.y + t.h);
      const d = Phaser.Math.Distance.Between(p.x, p.y, nx, ny);
      if (d < bestD) { bestD = d; best = t; }
    }
    return best;
  }

  accionar() {
    if (this.panel) { this.cerrarPanel(); return; }
    // si estamos en la puerta, salir; si no, hablar
    if (this.enPuerta()) { this.salir(); return; }
    const t = this.masCercano();
    if (t) this.abrirPanel(t);
  }

  enPuerta() {
    const p = this.body, z = this.doorZone;
    return Phaser.Math.Distance.Between(p.x, p.y, z.x + z.w / 2, z.y + z.h / 2) < 90;
  }

  abrirPanel(t) {
    const W = this.scale.width, H = this.scale.height;
    const cont = this.add.container(W / 2, H / 2).setDepth(40).setScrollFactor(0);
    const fondo = this.add.rectangle(0, 0, 620, 260, 0x0a0e18, 0.92).setStrokeStyle(2, 0xffd97a);
    const titulo = this.add.text(-290, -110, t.label, { fontFamily: 'Verdana', fontSize: '22px', color: '#ffd97a' });
    const cuerpo = this.add.text(-290, -70, t.text, { fontFamily: 'Verdana', fontSize: '16px', color: '#e8eefc', wordWrap: { width: 560 } });
    const cerrar = this.add.text(0, 108, '[ E / ESC para cerrar ]', { fontFamily: 'Verdana', fontSize: '14px', color: '#9fb3d1' }).setOrigin(0.5);
    cont.add([fondo, titulo, cuerpo, cerrar]);
    this.tweens.add({ targets: cont, alpha: 1, scale: 1, from: { alpha: 0, scale: 0.9 }, duration: 120 });
    this.panel = cont;
  }

  cerrarPanel() { if (this.panel) { this.panel.destroy(); this.panel = null; } }

  salir() {
    // recuerda volver junto a la puerta del edificio en la ciudad
    const b = BUILDINGS.find(x => x.key === this.buildingKey) || BUILDINGS[0];
    GameState.returnPos = { x: b.x + b.w / 2, y: b.y + b.h + 90 };
    this.scene.start('City');
  }

  update() {
    const speed = this.panel ? 0 : 220;
    const v = { x: 0, y: 0 };
    const k = this.cursors, w = this.wasd;
    if (k.left.isDown || w.A.isDown) v.x = -1; else if (k.right.isDown || w.D.isDown) v.x = 1;
    if (k.up.isDown || w.W.isDown) v.y = -1; else if (k.down.isDown || w.S.isDown) v.y = 1;
    if (v.x && v.y) { v.x *= 0.72; v.y *= 0.72; }
    this.body.setVelocity(v.x * speed, v.y * speed);
    this.head.setPosition(this.body.x, this.body.y - 22);
    this.nameTag.setPosition(this.body.x, this.body.y - 44);

    if (!this.panel) {
      if (this.enPuerta()) this.hint.setText('Pulsa [E] — Salir a la ciudad').setVisible(true);
      else { const t = this.masCercano(); this.hint.setText(t ? `Pulsa [E] — Hablar con ${t.label}` : '').setVisible(!!t); }
    } else this.hint.setVisible(false);
  }
}
