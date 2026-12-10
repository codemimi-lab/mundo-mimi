import Phaser from 'phaser';

import { CITIES, GameState } from '../data.js';

// Escena 3: elegir destino. ← → para moverse, ENTER para confirmar.
export default class SelectScene extends Phaser.Scene {
  constructor() { super('Select'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.sel = 0;

    this.add.rectangle(W / 2, H / 2, W, H, 0x0d1322);
    this.add.text(W / 2, 70, '⛈️ La tormenta lo cambió todo...', {
      fontFamily: 'Georgia, serif', fontSize: '24px', color: '#9fb3d1',
    }).setOrigin(0.5);
    this.add.text(W / 2, 120, '¿A qué ciudad te mudas?', {
      fontFamily: 'Verdana', fontSize: '34px', color: '#ffd97a',
    }).setOrigin(0.5);

    // Tarjetas
    this.cards = [];
    const cardW = 320, cardH = 380, gap = 60;
    const total = CITIES.length * cardW + (CITIES.length - 1) * gap;
    let x = (W - total) / 2 + cardW / 2;

    CITIES.forEach((city, i) => {
      const cont = this.add.container(x, 380);

      const fondo = this.add.rectangle(0, 0, cardW, cardH, 0x1b2438).setStrokeStyle(3, 0x3d5178);
      const titulo = this.add.text(0, -cardH / 2 + 30, city.name, {
        fontFamily: 'Verdana', fontSize: '28px', color: '#ffffff',
      }).setOrigin(0.5);

      // mini-vista previa de la ciudad (edificios + casas en miniatura)
      const preview = this.add.graphics();
      const px = -cardW / 2 + 30, py = -cardH / 2 + 70;
      const colores = [0xd98ca6, 0xffc9e3, 0x9ad1c8, 0xb0b7c4];
      colores.forEach((c, bIdx) => {
        preview.fillStyle(c).fillRect(px + bIdx * 66, py + 20, 56, 70);
        preview.fillStyle(0x33415c).fillRect(px + bIdx * 66, py + 8, 56, 12);
      });
      for (let hIdx = 0; hIdx < 12; hIdx++) {
        const isMansion = hIdx === 5;
        preview.fillStyle(isMansion ? 0xa4744e : 0xc9b8a3)
          .fillRect(px + hIdx * 22, py + 130, isMansion ? 30 : 18, isMansion ? 46 : 34);
        preview.fillStyle(0x5d4037).fillRect(px + hIdx * 22, py + 120, isMansion ? 30 : 18, 10);
      }
      // rasgos únicos: parque (ciudad 2) y estatua del arquero (ciudad 3)
      if (city.park) {
        preview.fillStyle(0x2e7d32).fillRoundedRect(px + 30, py + 195, 120, 50, 10);
        preview.fillStyle(0x3f9142).fillCircle(px + 60, py + 215, 10);
        preview.fillStyle(0x3f9142).fillCircle(px + 110, py + 225, 12);
        preview.fillStyle(0x4fc3f7).fillEllipse(px + 85, py + 232, 34, 18);
      }
      if (city.statue) {
        preview.fillStyle(0x8895a7).fillRect(px + 170, py + 205, 40, 10);
        preview.fillStyle(0xaebbc9).fillRect(px + 184, py + 165, 12, 40);
        preview.lineStyle(3, 0xcfd8e3).strokeCircle(px + 198, py + 178, 22); // arco
        preview.lineStyle(2, 0xffd97a).lineBetween(px + 186, py + 186, px + 216, py + 168); // flecha
      }

      const desc = this.add.text(0, cardH / 2 - 90, this.descripcion(city), {
        fontFamily: 'Verdana', fontSize: '15px', color: '#9fb3d1',
        align: 'center', wordWrap: { width: cardW - 40 },
      }).setOrigin(0.5);

      cont.add([fondo, titulo, preview, desc]);
      this.cards.push({ cont, fondo });
      x += cardW + gap;
    });

    this.add.text(W / 2, H - 60, '← → elegir · ENTER confirmar', {
      fontFamily: 'Verdana', fontSize: '18px', color: '#6d7f9c',
    }).setOrigin(0.5);

    this.cursors = null; // usamos eventos directos de teclado
    this.enterKey = null;
    this.input.keyboard.on('keydown-LEFT', () => { this.sel = (this.sel + 2) % 3; this.mark(); });
    this.input.keyboard.on('keydown-RIGHT', () => { this.sel = (this.sel + 1) % 3; this.mark(); });
    this.input.keyboard.on('keydown-UP', () => { this.sel = (this.sel + 2) % 3; this.mark(); });
    this.input.keyboard.on('keydown-DOWN', () => { this.sel = (this.sel + 1) % 3; this.mark(); });
    this.input.keyboard.on('keydown-ENTER', () => {
      GameState.cityIndex = this.sel;
      this.scene.start('City');
    });
    this.mark();
  }

  descripcion(city) {
    const partes = ['4 edificios · 12 casas · tu mansión de madera'];
    if (city.park) partes.push('🌳 ¡Con gran parque y estanque!');
    if (city.statue) partes.push('🏹 ¡Con la estatua del Gran Arquero!');
    return partes.join('\n');
  }

  mark() {
    this.cards.forEach((c, i) => {
      const activo = i === this.sel;
      c.fondo.setStrokeStyle(activo ? 5 : 3, activo ? 0xffd97a : 0x3d5178);
      c.fondo.setFillStyle(activo ? 0x243050 : 0x1b2438);
      c.cont.setScale(activo ? 1.05 : 0.95);
    });
  }
}
