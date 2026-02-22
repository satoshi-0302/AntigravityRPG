import './style.css';
import { Game } from './core/Game';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div class="game-container">
    <canvas id="gameCanvas" width="640" height="384"></canvas>
    <div id="hudRight" class="hud-right"></div>
  </div>
  <div id="hudBottom" class="hud-bottom"></div>
`;

console.log('App initialized');

const game = new Game();
game.init();
