import { Entity } from './Entity';

export class Enemy extends Entity {
    public atk: number;
    public def: number;
    public mdef: number;
    public xp: number;
    public isAwake: boolean = false;

    constructor(x: number, y: number, name: string, hp: number, atk: number, def: number, mdef: number, xp: number, spritePos: { x: number, y: number }) {
        super(x, y, name, hp, spritePos);
        this.atk = atk;
        this.def = def;
        this.mdef = mdef;
        this.xp = xp;
    }
}
