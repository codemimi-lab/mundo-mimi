import Phaser from 'phaser';
import { GameState } from '../data.js';
import { HAIR_LABELS, HAIR_COLORS, GENDER_OPTIONS, BODY_TEX, FACES, headKey } from '../textures.js';

const COLORES = [
  { c: 0x4fc3f7, n: 'azul' },
  { c: 0xef5350, n: 'rojo' },
  { c: 0x66bb6a, n: 'verde' },
  { c: 0xffb74d, n: 'naranja' },
  { c: 0xab47bc, n: 'morado' },
  { c: 0xf06292, n: 'rosa' },
  { c: 0x26c6da, n: 'cian' },
  { c: 0xffee58, n: 'amarillo' },
];

const GENEROS = ['chica', 'chico'];

// Escena 1: taller de personaje "Mundo Mimi".
// 6 campos navegables con ← → ; ↑ ↓ cambian la opción del campo enfocado.
// Las opciones de peinado y ropa dependen del género elegido.
export default class CreateScene extends Phaser.Scene {
  constructor() { super('Create'); }

  create() {
    this.nombre = '';
    this.f = 0;               // campo enfocado
    this.iGenero = 0;         // chica
    this.iPeinado = 0;        // índice dentro de la lista del género
    this.iRostro = 0;         // feliz
    this.iPeloColor = 0;      // castaño
    this.iRopa = 0;           // índice dentro de la lista del género
    this.iColor = 0;          // azul

    const W = this.scale.width, H = this.scale.height;
    const cx = W / 2;
    this.add.rectangle(cx, H / 2, W, H, 0x101623);
    this.add.text(cx, 60, '🌍  MUNDO MIMI  🌍', {
      fontFamily: 'Verdana', fontSize: '36px', color: '#ffd97a',
    }).setOrigin(0.5);
    this.add.text(cx, 115, 'Arma tu personaje', {
      fontFamily: 'Verdana', fontSize: '22px', color: '#9fb3d1',
    }).setOrigin(0.5);

    this.txtNombre = this.add.text(cx, 175, 'Nombre: _', {
      fontFamily: 'Verdana', fontSize: '28px', color: '#ffffff',
    }).setOrigin(0.5);

    // lista de campos editables
    this.rows = [];
    for (let r = 0; r < 6; r++) {
      this.rows.push(this.add.text(120, 225 + r * 38, '', {
        fontFamily: 'Verdana', fontSize: '21px', color: '#cfe3ff',
      }));
    }

    this.txtHelp = this.add.text(cx, 650,
      'Escribe el nombre · ← → moverse entre opciones · ↑ ↓ cambiar · ENTER empezar',
      { fontFamily: 'Verdana', fontSize: '16px', color: '#6d7f9c' }
    ).setOrigin(0.5);

    // Vista previa grande a la derecha
    const px = W - 220;
    this.bodyPrev = this.add.image(px, 420, 'body_dress').setScale(5.6, 7).setTint(COLORES[0].c);
    this.headPrev = this.add.image(px, 355, headKey(1, 0, 0)).setScale(7);

    this.refresh();

    this.input.keyboard.on('keydown', (e) => {
      if (e.key === 'BACKSPACE') { this.nombre = this.nombre.slice(0, -1); }
      else if (e.key === 'Enter' || e.code === 'NumpadEnter') { this.empezar(); return; }
      else if (e.key === 'ArrowLeft') { this.f = (this.f + 5) % 6; }
      else if (e.key === 'ArrowRight') { this.f = (this.f + 1) % 6; }
      else if (e.key === 'ArrowUp') { this.cambiar(+1); }
      else if (e.key === 'ArrowDown') { this.cambiar(-1); }
      else if (e.key.length === 1 && this.nombre.length < 16) { this.nombre += e.key; }
      else return;
      this.refresh();
    });
  }

  opciones() {
    const gen = GENEROS[this.iGenero];
    return {
      peinados: GENDER_OPTIONS[gen].peinados,
      ropas: GENDER_OPTIONS[gen].ropas,
    };
  }

  // ↑ / ↓ en el campo enfocado: rotar la opción (arriba avanza, abajo retrocede)
  cambiar(dir) {
    const o = this.opciones();
    const rot = (v, n) => (v + dir + n) % n;
    if (this.f === 0) { this.iGenero = rot(this.iGenero, 2); this.iPeinado = 0; this.iRopa = 0; }
    else if (this.f === 1) this.iPeinado = rot(this.iPeinado, o.peinados.length);
    else if (this.f === 2) this.iRostro = rot(this.iRostro, FACES.length);
    else if (this.f === 3) this.iPeloColor = rot(this.iPeloColor, HAIR_COLORS.length);
    else if (this.f === 4) this.iRopa = rot(this.iRopa, o.ropas.length);
    else this.iColor = rot(this.iColor, COLORES.length);
  }

  refresh() {
    const o = this.opciones();
    const gen = GENEROS[this.iGenero];
    const peinadoIdx = o.peinados[this.iPeinado];
    const ropa = o.ropas[this.iRopa];

    const labels = [
      `Género: ${gen}`,
      `Peinado: ${HAIR_LABELS[peinadoIdx]}`,
      `Rostro: ${FACES[this.iRostro]}`,
      `Pelo: ${HAIR_COLORS[this.iPeloColor].n}`,
      `Ropa: ${ropa}`,
      `Color ropa: ${COLORES[this.iColor].n}`,
    ];
    this.rows.forEach((t, i) => {
      const activo = i === this.f;
      t.setText((activo ? '▶ ' : '   ') + labels[i] + (activo ? '  (▲▼)' : ''));
      t.setColor(activo ? '#ffd97a' : '#cfe3ff');
    });

    this.txtNombre.setText('Nombre: ' + (this.nombre || '_'));
    const flaca = gen === 'chica' ? 0.8 : 1; // las chicas tienen cuerpo más estilizado
    this.bodyPrev.setTexture(BODY_TEX[ropa]).setTint(COLORES[this.iColor].c).setScale(7 * flaca, 7);
    this.headPrev.setTexture(headKey(peinadoIdx, this.iPeloColor, this.iRostro));
  }

  empezar() {
    if (!this.nombre.trim()) {
      this.txtNombre.setColor('#ff8a80');
      this.tweens.add({ targets: this.txtNombre, x: this.txtNombre.x + 8, yoyo: true, duration: 60, repeat: 3 });
      return;
    }
    const o = this.opciones();
    GameState.playerName = this.nombre.trim();
    GameState.playerGender = GENEROS[this.iGenero];
    GameState.peinadoIdx = o.peinados[this.iPeinado];
    GameState.playerFace = this.iRostro;
    GameState.iPeloColor = this.iPeloColor;
    GameState.playerOutfit = o.ropas[this.iRopa];
    GameState.playerColor = COLORES[this.iColor].c;
    this.scene.start('Storm');
  }
}
