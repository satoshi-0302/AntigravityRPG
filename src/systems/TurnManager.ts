import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Map } from '../map/Map';
import { Combat } from './Combat';
import { Hud } from '../ui/Hud';
import { MathUtils } from '../utils/MathUtils';
import { EffectManager } from '../ui/EffectManager';
import { SoundManager } from '../ui/SoundManager';

export class TurnManager {
    public enemies: Enemy[] = [];

    processEnemyTurn(player: Player, map: Map, hud: Hud, effectManager: EffectManager, soundManager: SoundManager) {
        for (const enemy of this.enemies) {
            if (enemy.hp <= 0) continue;

            const seesPlayer = map.isInFov(enemy.x, enemy.y, player.x, player.y);
            if (seesPlayer) {
                if (!enemy.isAwake) {
                    hud.log(`${enemy.name}がこちらに気づいた！`, 'damage');
                }
                enemy.isAwake = true;
            }

            if (!enemy.isAwake) continue;

            const dist = MathUtils.distance(player.x, player.y, enemy.x, enemy.y);

            let canAttack = false;
            if (dist === 1) {
                canAttack = true;
                if (Math.abs(player.x - enemy.x) === 1 && Math.abs(player.y - enemy.y) === 1) {
                    const r1 = map.getRoomAt(player.x, player.y);
                    const r2 = map.getRoomAt(enemy.x, enemy.y);
                    if (!r1 || !r2 || r1 !== r2) canAttack = false;
                }
            }

            if (canAttack) {
                soundManager.play('damage');
                Combat.resolveMelee(player, enemy, false, hud, effectManager);
            } else {
                const targetX = player.x;
                const targetY = player.y;
                let dx = Math.sign(targetX - enemy.x);
                let dy = Math.sign(targetY - enemy.y);

                if (dx !== 0 && dy !== 0 && map.isWalkable(enemy.x + dx, enemy.y + dy, enemy.x, enemy.y) && !this.isEntityAt(enemy.x + dx, enemy.y + dy) && !(player.x === enemy.x + dx && player.y === enemy.y + dy)) {
                    // Try diagonal first
                    enemy.x += dx;
                    enemy.y += dy;
                } else if (dx !== 0 && map.isWalkable(enemy.x + dx, enemy.y, enemy.x, enemy.y) && !this.isEntityAt(enemy.x + dx, enemy.y) && !(player.x === enemy.x + dx && player.y === enemy.y)) {
                    // Try horizontal
                    enemy.x += dx;
                } else if (dy !== 0 && map.isWalkable(enemy.x, enemy.y + dy, enemy.x, enemy.y) && !this.isEntityAt(enemy.x, enemy.y + dy) && !(player.x === enemy.x && player.y === enemy.y + dy)) {
                    // Try vertical
                    enemy.y += dy;
                }
            }
        }

        this.enemies = this.enemies.filter(e => e.hp > 0);
    }

    getEnemyAt(x: number, y: number): Enemy | null {
        return this.enemies.find(e => e.x === x && e.y === y && e.hp > 0) || null;
    }

    isEntityAt(x: number, y: number): boolean {
        return this.getEnemyAt(x, y) !== null;
    }
}
