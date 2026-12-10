import CreateScene from './scenes/CreateScene.js';
import StormScene from './scenes/StormScene.js';
import SelectScene from './scenes/SelectScene.js';
import CityScene from './scenes/CityScene.js';
import InteriorScene from './scenes/InteriorScene.js';
import { createTextures } from './textures.js';

// Escena "Boot": se ejecuta primero solo para generar las texturas
// que todas las demás escenas necesitan (persona, árbol, farola...).
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    createTextures(this);
    this.scene.start('Create');
  }
}

export function startGame() {
  const game = new Phaser.Game({
    type: Phaser.AUTO, // WebGL y, si no, modo navegador normal
    parent: 'game-root',
    width: 1280,
    height: 720,
    backgroundColor: '#0d1322',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade' },
    scene: [BootScene, CreateScene, StormScene, SelectScene, CityScene, InteriorScene],
  });
  window.game = game; // útil para depurar desde la consola del navegador
}
