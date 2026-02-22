import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Hud } from '../ui/Hud';
import { EffectManager } from '../ui/EffectManager';

export class Combat {
    static resolveMelee(player: Player, enemy: Enemy, attackerIsPlayer: boolean, hud: Hud, effectManager: EffectManager) {
        if (attackerIsPlayer) {
            player.bump(enemy.x - player.x, enemy.y - player.y);
            let dmg = Math.max(1, player.state.getAtk() - enemy.def);
            if (player.state.hasItem('strength')) dmg *= 3;
            if (player.state.hasItem('sword_of_demonbane') && enemy.name === '魔王') dmg *= 3;

            enemy.hp -= dmg;
            hud.log(`プレイヤーの攻撃！ ${enemy.name}に ${dmg} のダメージ`, 'damage');
            effectManager.addText(dmg.toString(), enemy.x, enemy.y, '#fff');

            this.checkEnemyDeath(player, enemy, hud, effectManager);
        } else {
            enemy.bump(player.x - enemy.x, player.y - enemy.y);
            let dmg = Math.max(1, enemy.atk - player.state.getDef());
            if (player.state.hasItem('iron_wall')) dmg = Math.floor(dmg / 2);
            if (player.state.hasItem('demon_lord')) dmg = Math.floor(dmg / 3);
            dmg = Math.max(1, dmg);

            player.state.hp -= dmg;
            hud.log(`${enemy.name}の攻撃！ プレイヤーに ${dmg} のダメージ`, 'damage');
            effectManager.addText(dmg.toString(), player.x, player.y, '#f00');
            effectManager.addScreenShake();
            effectManager.addScreenFlash('rgba(255,0,0,0.3)');

            if (player.state.hasItem('counter') && Math.random() < 0.5) {
                hud.log(`カウンター発動！`, 'system');
                this.resolveMelee(player, enemy, true, hud, effectManager);
            }
        }
    }

    static checkEnemyDeath(player: Player, enemy: Enemy, hud: Hud, effectManager: EffectManager) {
        if (enemy.hp <= 0) {
            hud.log(`${enemy.name}を倒した！`, 'system');
            player.state.addRunXP(enemy.xp, hud.log.bind(hud));
            effectManager.addDeathParticles(enemy.x, enemy.y, '#f00');
            if (player.state.hasItem('mana')) {
                player.state.mp = Math.min(player.state.getMaxMp(), player.state.mp + 2);
            }
            if (enemy.name === '魔王') {
                player.state.bossDefeated = true;
            }
        }
    }

    static castMagic(player: Player, enemy: Enemy | null, type: number, hud: Hud, effectManager: EffectManager): boolean {
        const state = player.state;
        let mpCost = 0;

        if (type === 1) mpCost = 3;
        if (type === 2) mpCost = 6;
        if (type === 3) mpCost = 6;

        if (state.mp < mpCost) {
            hud.log('MPが足りない！', 'system');
            return false;
        }

        state.mp -= mpCost;

        let magicMult = state.hasItem('magic') ? 3 : 1;

        if (type === 1 || type === 2) {
            if (!enemy) {
                hud.log('対象がいない', 'system');
                state.mp += mpCost; // refund
                return false;
            }
            let baseDmg = type === 1 ? state.getMAtk() * 1.0 : state.getMAtk() * 1.8;
            let dmg = Math.max(1, Math.floor(baseDmg) - enemy.mdef);
            dmg *= magicMult;

            enemy.hp -= dmg;
            let magicName = type === 1 ? 'マジックストライク' : 'バースト';
            hud.log(`${magicName}！ ${enemy.name}に ${dmg} のダメージ`, 'damage');

            effectManager.addText(dmg.toString(), enemy.x, enemy.y, '#0ff');
            effectManager.addDeathParticles(enemy.x, enemy.y, '#0ff'); // magic hit effect
            this.checkEnemyDeath(player, enemy, hud, effectManager);
        } else if (type === 3) {
            let heal = Math.floor(state.getMaxHp() * 0.30);
            heal *= magicMult;
            state.hp = Math.min(state.getMaxHp(), state.hp + heal);
            hud.log(`セルフヒール！ HPが ${heal} 回復した`, 'heal');
            effectManager.addText(`+${heal}`, player.x, player.y, '#0f0');
            effectManager.addScreenFlash('rgba(0,255,0,0.2)');
        }

        return true;
    }
}
