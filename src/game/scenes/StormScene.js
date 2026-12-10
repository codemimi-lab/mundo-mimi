import Phaser from 'phaser';

import { GameState } from '../data.js';

// Escena 2: cinemática de la tormenta que destruye el hogar del personaje.
// Funciona por "pasos": el texto avanza con ENTER y las animaciones se encadenan.
export default class StormScene extends Phaser.Scene {
  constructor() { super('Storm'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0e18);

    // Colinas de fondo
    const bg = this.add.graphics();
    bg.fillStyle(0x141b2b); bg.fillTriangle(-100, H, W / 2, H - 180, W + 100, H);
    bg.fillStyle(0x0e1420); bg.fillRoundedRect(W / 2 - 260, H - 120, 520, 140, 40);

    // La casita (dibujada con Graphics para poder "derribarla" por piezas)
    this.casaPos = { x: W / 2, y: H - 250 };
    this.casa = this.add.graphics();
    this.dibujarCasa(0); // 0 = intacta

    // Lluvia: muchas líneas blancas cayendo en bucle
    this.lluvia = this.add.group();
    for (let i = 0; i < 140; i++) this.soltarGota(true);

    this.timer = 0;
    this.trueno = 0;

    // Textos de la historia
    this.txt = this.add.text(W / 2, 90, '', {
      fontFamily: 'Georgia, serif', fontSize: '26px', color: '#cfe3ff',
      align: 'center', wordWrap: { width: W - 200 },
    }).setOrigin(0.5, 0).setShadow(0, 3, '#000000', 8, true, true);

    this.pasos = [
      `Esta es la historia de ${GameState.playerName}.`,
      'Una noche, el cielo se oscureció de golpe...',
      'El viento aullaba. La lluvia caía sin parar.',
      '⚡ ¡CRACK! Un rayo partió la noche en dos.',
      'La tormenta era brutal... y tu hogar se derrumbó.',
      'Al amanecer, solo quedaban escombros.',
      'Pero no todo está perdido: puedes empezar de nuevo.',
      'Toca ENTER para elegir tu nueva ciudad →',
    ];
    this.paso = -1;
    this.siguientePaso();

    this.input.keyboard.on('keydown-ENTER', () => {
      if (this.paso >= this.pasos.length - 1) {
        this.scene.start('Select');
      } else {
        this.siguientePaso();
      }
    });
  }

  dibujarCasa(destruida) {
    const { x, y } = this.casaPos;
    const g = this.casa;
    g.clear();
    if (!destruida) {
      g.fillStyle(0x8d6e63); g.fillRect(x - 90, y - 80, 180, 110);           // muros
      g.fillStyle(0x5d4037); g.fillTriangle(x - 110, y - 80, x, y - 170, x + 110, y - 80); // tejado
      g.fillStyle(0xffe082); g.fillRect(x - 20, y - 45, 40, 50);             // puerta iluminada
      g.fillStyle(0x90caf9); g.fillRect(x - 70, y - 55, 34, 34);             // ventana
      g.fillStyle(0x90caf9); g.fillRect(x + 36, y - 55, 34, 34);
    } else {
      // escombros: tejas y trozos tirados en el suelo
      g.fillStyle(0x5d4037);
      for (let i = 0; i < 10; i++) {
        const ex = x - 120 + Math.sin(i * 7.3) * 110;
        const ey = y + 20 - Math.abs(Math.cos(i * 3.1)) * 40;
        g.fillRoundedRect(ex, ey, 26, 12, 3);
      }
      g.fillStyle(0x8d6e63); g.fillRect(x - 60, y + 5, 120, 25);
    }
  }

  soltarGota(inicial = false) {
    const W = this.scale.width, H = this.scale.height;
    const gota = this.add.rectangle(
      Phaser.Math.Between(0, W),
      inicial ? Phaser.Math.Between(-H, 0) : -20,
      2, Phaser.Math.Between(10, 22), 0xbfd4ff, 0.55
    );
    this.lluvia.add(gota, true);
    gota.vx = Phaser.Math.Between(-2, 1);
    gota.vy = Phaser.Math.Between(9, 14);
  }

  siguientePaso() {
    this.paso++;
    const p = this.pasos[this.paso];
    this.txt.setText(p).setAlpha(0);
    this.tweens.add({ targets: this.txt, alpha: 1, duration: 500 });

    // Acciones dramáticas en pasos concretos
    if (this.paso === 3) this.relampago();
    if (this.paso === 4) this.destruirCasa();
  }

  relampago() {
    const flash = this.add.rectangle(
      this.scale.width / 2, this.scale.height / 2,
      this.scale.width, this.scale.height, 0xffffff, 0.9
    ).setDepth(50);
    this.tweens.add({ targets: flash, alpha: 0, duration: 350, onComplete: () => flash.destroy() });
  }

  destruirCasa() {
    // Sacudida y luego escombros
    this.tweens.add({
      targets: this.casa, x: 10, yoyo: true, repeat: 5, duration: 60,
      onComplete: () => {
        this.relampago();
        this.dibujarCasa(true);
        this.casa.x = 0;
      },
    });
  }

  update(_, dt) {
    this.timer += dt;

    // mover la lluvia
    this.lluvia.getChildren().forEach((g) => {
      g.x += g.vx; g.y += g.vy;
      if (g.y > this.scale.height) { g.y = -20; g.x = Phaser.Math.Between(0, this.scale.width); }
    });

    // temblor ambiente suave mientras dura la tormenta (pasos 1-4)
    if (this.paso >= 1 && this.paso <= 4) {
      this.casa.x = Math.sin(this.timer / 40) * 2;
    }

    // el viento sube la oscuridad en el clímax
    if (this.paso >= 5) this.casa.setAlpha(0.9);
  }
}
