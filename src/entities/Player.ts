import { Entity } from './Entity';
import { State } from '../core/State';
import { TILE_MAPPING } from '../assets/SpriteGenerator';

export class Player extends Entity {
    public state: State;
    public actionsRemaining: number = 1;

    constructor(x: number, y: number, state: State) {
        super(x, y, 'Player', state.hp, TILE_MAPPING.PLAYER);
        this.state = state;
        this.isPlayer = true;
    }

    syncStats() {
        this.hp = this.state.hp;
        this.maxHp = this.state.getMaxHp();
    }
}
