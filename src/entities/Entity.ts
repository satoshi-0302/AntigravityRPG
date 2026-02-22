export class Entity {
    public x: number;
    public y: number;
    public visualX: number;
    public visualY: number;
    public bumpX: number = 0;
    public bumpY: number = 0;

    public hp: number;
    public maxHp: number;
    public name: string;
    public spritePos: { x: number, y: number };
    public isPlayer: boolean = false;

    constructor(x: number, y: number, name: string, hp: number, spritePos: { x: number, y: number }) {
        this.x = x;
        this.y = y;
        this.visualX = x;
        this.visualY = y;
        this.name = name;
        this.hp = hp;
        this.maxHp = hp;
        this.spritePos = spritePos;
    }

    move(dx: number, dy: number) {
        this.x += dx;
        this.y += dy;
    }

    bump(dx: number, dy: number) {
        this.bumpX = dx * 0.5;
        this.bumpY = dy * 0.5;
    }

    sync() {
        this.visualX = this.x;
        this.visualY = this.y;
        this.bumpX = 0;
        this.bumpY = 0;
    }

    update(dt: number) {
        if (isNaN(dt)) return; // Safety check

        const speed = 15;
        this.visualX += (this.x - this.visualX) * speed * (dt / 1000);
        this.visualY += (this.y - this.visualY) * speed * (dt / 1000);

        const bumpSpeed = 20;
        this.bumpX -= this.bumpX * bumpSpeed * (dt / 1000);
        this.bumpY -= this.bumpY * bumpSpeed * (dt / 1000);

        if (isNaN(this.visualX)) this.visualX = this.x;
        if (isNaN(this.visualY)) this.visualY = this.y;
        if (isNaN(this.bumpX)) this.bumpX = 0;
        if (isNaN(this.bumpY)) this.bumpY = 0;

        if (Math.abs(this.x - this.visualX) < 0.01) this.visualX = this.x;
        if (Math.abs(this.y - this.visualY) < 0.01) this.visualY = this.y;
    }
}
