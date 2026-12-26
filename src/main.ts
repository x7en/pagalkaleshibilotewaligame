import { createGame } from './game/Game.js';

const container = document.getElementById('game-container');
if (!container) throw new Error('game-container not found');
createGame(container);
