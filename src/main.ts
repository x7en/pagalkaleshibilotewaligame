import * as Phaser from 'phaser';
import { HomeScene } from './game/scenes/HomeScene';
import { BookScene } from './game/scenes/BookScene';

const container = document.getElementById('game-container');
if (!container) throw new Error('game-container not found');

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: container,
  width: 160, height: 300,
  backgroundColor: '#3d1e36',
  pixelArt: true, antialias: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { pixelArt: true, antialias: false },
  scene: [HomeScene, BookScene],
});
