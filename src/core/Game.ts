import { State } from './State';
import { Input } from './Input';
import { Renderer } from '../ui/Renderer';
import { Hud } from '../ui/Hud';
import { Map } from '../map/Map';
import { Player } from '../entities/Player';
import { TurnManager } from '../systems/TurnManager';
import { Floors } from '../scenarios/Floors';
import { Combat } from '../systems/Combat';
import { EffectManager } from '../ui/EffectManager';
import { SoundManager } from '../ui/SoundManager';
import { loadSpritesheet } from '../assets/SpriteGenerator';
import { TileType } from '../map/BSPMapGenerator';
import { CONFIG } from '../constants/config';

enum GamePhase {
    TITLE,
    PLAYING,
    RESULT,
    GAMEOVER
}

export class Game {
    state: State;
    input: Input;
    renderer: Renderer;
    hud: Hud;
    map: Map;
    player: Player;
    turnManager: TurnManager;
    effectManager: EffectManager;
    soundManager: SoundManager;

    phase: GamePhase = GamePhase.TITLE;
    lastTime: number = 0;

    constructor() {
        this.state = new State();
        this.input = new Input();
        this.renderer = new Renderer('gameCanvas');
        this.hud = new Hud('hudRight', 'hudBottom');
        this.map = new Map();
        this.turnManager = new TurnManager();
        this.effectManager = new EffectManager();
        this.soundManager = new SoundManager();
        this.player = new Player(0, 0, this.state);
    }

    async init() {
        const sheet = await loadSpritesheet();
        this.renderer.setSpritesheet(sheet);
        requestAnimationFrame(this.loop.bind(this));
    }

    startRun() {
        this.soundManager.init().then(() => {
            this.soundManager.playBGM();
        });
        this.effectManager.effects = []; // Clear lingering game-over flashes
        this.state.resetRun();
        this.phase = GamePhase.PLAYING;
        this.hud.clearLog();
        this.hud.log('ダンジョンに足を踏み入れた！', 'system');
        this.loadFloor();
    }

    loadFloor() {
        this.map.generate();
        this.player = new Player(this.map.playerStartPos.x, this.map.playerStartPos.y, this.state);
        this.player.syncStats();
        this.player.sync();
        this.map.updateFov(this.player.x, this.player.y);
        this.turnManager.enemies = Floors.spawnEnemies(this.state.floor, this.map, this.player.x, this.player.y);

        this.hud.log(`${this.state.floor}階に到着した`, 'system');
        this.hud.updateStatus(this.state, this.player);
    }

    loop(timestamp: number) {
        if (!timestamp) timestamp = performance.now();
        if (!this.lastTime) this.lastTime = timestamp;
        const dt = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update();
        if (this.phase === GamePhase.PLAYING) {
            this.effectManager.update(dt);
            this.player.update(dt);
            this.turnManager.enemies.forEach(e => e.update(dt));
        }

        this.draw();
        requestAnimationFrame(this.loop.bind(this));
    }

    update() {
        if (this.phase === GamePhase.TITLE) {
            if (this.input.isKeyReleased('enter') || this.input.isKeyReleased(' ')) {
                this.startRun();
            }
            return;
        }

        if (this.phase === GamePhase.RESULT || this.phase === GamePhase.GAMEOVER) {
            if (this.input.isKeyReleased('enter') || this.input.isKeyReleased(' ')) {
                this.phase = GamePhase.TITLE;
            }
            return;
        }

        if (this.phase === GamePhase.PLAYING) {
            let turnTaken = false;
            let dx = 0; let dy = 0;

            if (this.input.isKeyReleased('arrowup') || this.input.isKeyReleased('w') || this.input.isKeyReleased('8')) dy = -1;
            else if (this.input.isKeyReleased('arrowdown') || this.input.isKeyReleased('x') || this.input.isKeyReleased('2')) dy = 1;

            if (this.input.isKeyReleased('arrowleft') || this.input.isKeyReleased('a') || this.input.isKeyReleased('4')) dx = -1;
            else if (this.input.isKeyReleased('arrowright') || this.input.isKeyReleased('d') || this.input.isKeyReleased('6')) dx = 1;

            if (this.input.isKeyReleased('q') || this.input.isKeyReleased('7')) { dx = -1; dy = -1; }
            else if (this.input.isKeyReleased('e') || this.input.isKeyReleased('9')) { dx = 1; dy = -1; }
            else if (this.input.isKeyReleased('z') || this.input.isKeyReleased('1')) { dx = -1; dy = 1; }
            else if (this.input.isKeyReleased('c') || this.input.isKeyReleased('3')) { dx = 1; dy = 1; }

            // Magic keys
            let castedMagic = 0;
            if (this.input.isKeyReleased('1')) castedMagic = 1;
            if (this.input.isKeyReleased('2')) castedMagic = 2;
            if (this.input.isKeyReleased('3')) castedMagic = 3;

            if (castedMagic > 0) {
                let target = null;
                if (castedMagic <= 2) {
                    target = this.turnManager.enemies.find(e => Math.abs(e.x - this.player.x) + Math.abs(e.y - this.player.y) === 1) || null;
                }
                const success = Combat.castMagic(this.player, target, castedMagic, this.hud, this.effectManager);
                if (success) {
                    turnTaken = true;
                    this.soundManager.play(castedMagic === 3 ? 'heal' : 'attack');
                }
            } else if (dx !== 0 || dy !== 0) {
                let nx = this.player.x + dx;
                let ny = this.player.y + dy;
                let enemy = this.turnManager.getEnemyAt(nx, ny);

                if (enemy) {
                    if (Math.abs(dx) === 1 && Math.abs(dy) === 1) {
                        const r1 = this.map.getRoomAt(this.player.x, this.player.y);
                        const r2 = this.map.getRoomAt(nx, ny);
                        if (!r1 || !r2 || r1 !== r2) {
                            return; // Ignore diagonal bump outside rooms
                        }
                    }
                    this.soundManager.play('attack');
                    Combat.resolveMelee(this.player, enemy, true, this.hud, this.effectManager);
                    turnTaken = true;
                } else if (this.map.isWalkable(nx, ny, this.player.x, this.player.y)) {
                    this.player.move(dx, dy);
                    if (this.state.hasItem('heal')) {
                        this.state.hp = Math.min(this.state.getMaxHp(), this.state.hp + 1);
                        this.player.hp = this.state.hp;
                    }
                    turnTaken = true;

                    // Process Tile Events
                    const tile = this.map.getTile(nx, ny);
                    if (tile === TileType.CHEST_CLOSED) {
                        this.soundManager.play('levelup');
                        this.map.setTile(nx, ny, TileType.CHEST_OPEN);
                        this.state.gainItem(this.state.floor);
                        this.hud.log(`宝箱を開けた！アイテムを獲得！`, 'item');
                    } else if (tile === TileType.STAIRS_DOWN) {
                        // Heal when going downstairs
                        this.state.fullHeal();
                        this.state.floor++;
                        this.state.floorReached = Math.max(this.state.floorReached, this.state.floor);

                        if (this.state.floor > CONFIG.MAX_FLOOR) {
                            // Should only clear if beat Boss
                        } else {
                            this.loadFloor();
                            return; // skip enemy turn
                        }
                    }
                }
            } else if (this.input.isKeyReleased(' ')) {
                let targetEnemy = null;
                for (let eDy = -1; eDy <= 1; eDy++) {
                    for (let eDx = -1; eDx <= 1; eDx++) {
                        if (eDx === 0 && eDy === 0) continue;
                        const nx = this.player.x + eDx;
                        const ny = this.player.y + eDy;
                        const enemy = this.turnManager.getEnemyAt(nx, ny);
                        if (enemy) {
                            if (Math.abs(eDx) === 1 && Math.abs(eDy) === 1) {
                                const r1 = this.map.getRoomAt(this.player.x, this.player.y);
                                const r2 = this.map.getRoomAt(nx, ny);
                                if (!r1 || !r2 || r1 !== r2) continue;
                            }
                            targetEnemy = enemy;
                            break;
                        }
                    }
                    if (targetEnemy) break;
                }

                if (targetEnemy) {
                    this.soundManager.play('attack');
                    Combat.resolveMelee(this.player, targetEnemy, true, this.hud, this.effectManager);
                    turnTaken = true;
                } else {
                    turnTaken = true; // wait
                }
            }
            if (turnTaken) {
                this.player.actionsRemaining--;
                if (this.player.actionsRemaining <= 0) {
                    this.turnManager.processEnemyTurn(this.player, this.map, this.hud, this.effectManager, this.soundManager);
                    this.player.actionsRemaining = this.state.hasItem('swift') ? 2 : 1;
                }

                this.player.syncStats();
                this.map.updateFov(this.player.x, this.player.y);
                this.hud.updateStatus(this.state, this.player);
                this.checkGameEnd();
            }
        }
    }

    checkGameEnd() {
        if (this.state.hp <= 0) {
            this.phase = GamePhase.GAMEOVER;
            this.soundManager.stopBGM();
            this.hud.log('あなたは倒れた...', 'damage');
            const px = this.state.addRunPx(false);
            this.hud.log(`PXを ${px} 獲得した`, 'system');
        } else if (this.state.floor === CONFIG.MAX_FLOOR) {
            if (this.state.bossDefeated && this.phase !== GamePhase.RESULT) {
                this.phase = GamePhase.RESULT;
                this.soundManager.playVictory();
                this.hud.log('魔王を討伐した！ゲームクリア！', 'system');
                const px = this.state.addRunPx(true);
                this.hud.log(`PXを ${px} 獲得した`, 'system');
                this.state.savePersistent();
            }
        }
    }

    draw() {
        this.renderer.clear(this.effectManager);

        if (this.phase === GamePhase.TITLE) {
            this.renderer.drawText('AntigravityRPG', 260, 150, '#fff');
            this.renderer.drawText(`Current PLv: ${this.state.plv} (PX: ${this.state.px})`, 240, 180, '#aaa');
            this.renderer.drawText('Press SPACE or ENTER to Start', 180, 220, '#ff0');
            this.renderer.finishFrame(this.effectManager);
            return;
        }

        this.renderer.drawMap(this.map, this.player, this.state.hasItem('farsight'));
        this.renderer.drawEntities([...this.turnManager.enemies, this.player], this.map, this.player);

        if (this.phase === GamePhase.RESULT || this.phase === GamePhase.GAMEOVER) {
            this.renderer.drawOverlay('rgba(0,0,0,0.6)');
            const title = this.phase === GamePhase.RESULT ? 'GAME CLEAR' : 'GAME OVER';
            const color = this.phase === GamePhase.RESULT ? '#0ff' : '#f00';
            this.renderer.drawText(title, 260, 150, color);
            this.renderer.drawText(`Reached Floor: ${this.state.floorReached}`, 250, 180, '#fff');
            this.renderer.drawText(`Earned PX: ${Math.floor(this.state.runXP * 0.35) + this.state.floorReached * 10 + 5}`, 250, 210, '#ff0');
            this.renderer.drawText(`Total PX: ${this.state.px} (PLv: ${this.state.plv})`, 250, 240, '#0ff');
            this.renderer.drawText('Press SPACE or ENTER to Return', 160, 300, '#fff');
        }

        this.renderer.finishFrame(this.effectManager);
    }
}
