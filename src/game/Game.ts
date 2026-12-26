import * as Phaser from 'phaser';
import { HomeScene } from './scenes/HomeScene.js';

export function createGame(container: HTMLElement): Phaser.Game {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const z = Math.max(1, Math.floor(Math.min(w / 164, h / 300)));

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: 160,
    height: 300,
    backgroundColor: '#3d1e36',
    pixelArt: true,
    antialias: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      pixelArt: true,
      antialias: false,
    },
    scene: [HomeScene],
  });

  return game;
}
