import { MathUtils } from '../utils/MathUtils';
import { Enemy } from '../entities/Enemy';
import { Map } from '../map/Map';
import data from '../constants/data.json';
import { TILE_MAPPING } from '../assets/SpriteGenerator';

export class Floors {
    static spawnEnemies(floor: number, map: Map, px: number, py: number): Enemy[] {
        const enemies: Enemy[] = [];
        if (floor === 10) {
            const type = data.enemies["10"][0];
            const pos = this.getRandomEmptyPos(map, px, py, enemies);
            const sprite = TILE_MAPPING[type.spriteKey as keyof typeof TILE_MAPPING];
            enemies.push(new Enemy(pos.x, pos.y, type.name, type.hp, type.atk, type.def, type.mdef, type.xp, sprite));
            return enemies;
        }

        let count = 0;
        const r = Math.random();
        if (floor <= 3) count = r < 0.6 ? 4 : 8;
        else if (floor <= 7) count = r < 0.75 ? 8 : 12;
        else count = r < 0.6 ? 8 : 12;

        const group = floor <= 3 ? "1" : floor <= 5 ? "4" : floor <= 7 ? "6" : "8";
        const types = data.enemies[group as keyof typeof data.enemies];

        for (let i = 0; i < count; i++) {
            const type = types[MathUtils.randInt(0, types.length - 1)];
            let pos = this.getRandomEmptyPos(map, px, py, enemies);
            if (count === 3 && enemies.filter(e => MathUtils.distance(e.x, e.y, px, py) == 1).length >= 1) {
                while (MathUtils.distance(pos.x, pos.y, px, py) <= 1) {
                    pos = this.getRandomEmptyPos(map, px, py, enemies);
                }
            }
            const sprite = TILE_MAPPING[type.spriteKey as keyof typeof TILE_MAPPING];
            enemies.push(new Enemy(pos.x, pos.y, type.name, type.hp, type.atk, type.def, type.mdef, type.xp, sprite));
        }
        return enemies;
    }

    private static getRandomEmptyPos(map: Map, px: number, py: number, enemies: Enemy[]) {
        let x: number, y: number;
        do {
            const room = map.rooms[MathUtils.randInt(0, map.rooms.length - 1)];
            x = MathUtils.randInt(room.x + 1, room.x + room.w - 2);
            y = MathUtils.randInt(room.y + 1, room.y + room.h - 2);
        } while (!map.isWalkable(x, y) || (x === px && y === py) || enemies.some(e => e.x === x && e.y === y));
        return { x, y };
    }
}
