import { TILE_MAPPING } from '../assets/SpriteGenerator';

export const ENEMY_TYPES = {
    1: [ // 1-3F
        { name: 'ゴブリン', hp: 8, atk: 5, def: 0, mdef: 0, xp: 10, sprite: TILE_MAPPING.GOBLIN },
        { name: 'オーク兵', hp: 14, atk: 5, def: 3, mdef: 0, xp: 14, sprite: TILE_MAPPING.ORC_SOLDIER },
    ],
    4: [ // 4-5F
        { name: 'ゴブリン', hp: 20, atk: 8, def: 3, mdef: 3, xp: 10, sprite: TILE_MAPPING.GOBLIN },
        { name: 'オーク兵', hp: 30, atk: 8, def: 8, mdef: 3, xp: 14, sprite: TILE_MAPPING.ORC_SOLDIER },
    ],
    6: [ // 6-7F
        { name: 'ゴブリン', hp: 20, atk: 8, def: 3, mdef: 3, xp: 10, sprite: TILE_MAPPING.GOBLIN },
        { name: 'オーク兵', hp: 30, atk: 8, def: 8, mdef: 3, xp: 14, sprite: TILE_MAPPING.ORC_SOLDIER },
        { name: 'スケルトンナイト', hp: 26, atk: 8, def: 3, mdef: 8, xp: 14, sprite: TILE_MAPPING.SKELETON_KNIGHT },
    ],
    8: [ // 8-9F
        { name: 'ゴブリン', hp: 28, atk: 11, def: 5, mdef: 5, xp: 10, sprite: TILE_MAPPING.GOBLIN },
        { name: 'オーク兵', hp: 42, atk: 11, def: 12, mdef: 5, xp: 14, sprite: TILE_MAPPING.ORC_SOLDIER },
        { name: 'スケルトンナイト', hp: 36, atk: 11, def: 5, mdef: 12, xp: 14, sprite: TILE_MAPPING.SKELETON_KNIGHT },
    ],
    10: [
        { name: '魔王', hp: 160, atk: 14, def: 12, mdef: 12, xp: 120, sprite: TILE_MAPPING.DEMON_LORD },
    ]
};
