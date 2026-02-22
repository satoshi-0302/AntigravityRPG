import data from '../constants/data.json';

export class State {
    public px: number = 0;
    public plv: number = 1;
    public hp: number = 0;
    public mp: number = 0;
    public floor: number = 1;

    public runXP: number = 0;
    public runLv: number = 1;
    public floorReached: number = 1;
    public bossDefeated: boolean = false;

    public activeItems: Set<string> = new Set();

    // Base stats (PLv1)
    private readonly BASE_HP = data.player.baseStats.hp;
    private readonly BASE_MP = data.player.baseStats.mp;
    private readonly BASE_ATK = data.player.baseStats.atk;
    private readonly BASE_MATK = data.player.baseStats.matk;
    private readonly BASE_DEF = data.player.baseStats.def;

    private readonly PX_THRESHOLDS = data.player.pxThresholds;

    constructor() {
        // User requested: "継続レベルもサーバーを変更した時はリセットしてください" 
        // This means we should clear the localStorage px entirely when the state initializes.
        localStorage.removeItem('rpg_px');

        this.loadPersistent();
        this.resetRun();
    }

    loadPersistent() {
        const savedPx = localStorage.getItem('rpg_px');
        if (savedPx) {
            this.px = parseInt(savedPx, 10);
            this.plv = this.calcLevelFromPx(this.px);
        }
    }

    savePersistent() {
        localStorage.setItem('rpg_px', this.px.toString());
    }

    calcLevelFromPx(px: number) {
        let level = 1;
        for (let i = 0; i < this.PX_THRESHOLDS.length; i++) {
            if (px >= this.PX_THRESHOLDS[i]) {
                level = i + 1;
            } else {
                break;
            }
        }
        return Math.min(level, 10);
    }

    addRunPx(_isClear: boolean) {
        const earned = Math.floor(this.runXP * 0.35) + this.floorReached * 10 + 5;
        this.px += earned;
        this.plv = this.calcLevelFromPx(this.px);
        this.savePersistent();
        return earned;
    }

    resetRun() {
        this.floor = 1;
        this.runXP = 0;
        this.runLv = 1;
        this.floorReached = 1;
        this.bossDefeated = false;
        this.activeItems.clear();
        this.fullHeal();
    }

    addRunXP(xp: number, hudLog: (msg: string, type: any) => void) {
        this.runXP += xp;
        // In-run level logic: 20 -> Lv2, 50 -> Lv3, 90 -> Lv4, 140 -> Lv5, 200 -> Lv6
        let nextLvReq = this.runLv * (this.runLv + 1) * 10;
        while (this.runXP >= nextLvReq) {
            this.runLv++;
            hudLog(`レベルアップ！ 探索レベルが ${this.runLv} になった！`, 'item');
            this.hp += 4; // Minor heal on level up
            this.mp += 2;
            nextLvReq = this.runLv * (this.runLv + 1) * 10;
        }
    }

    fullHeal() {
        this.hp = this.getMaxHp();
        this.mp = this.getMaxMp();
    }

    // Use plv + runLv - 1 for stats
    getMaxHp() { return this.BASE_HP + (this.plv + this.runLv - 2) * 4; }
    getMaxMp() { return this.BASE_MP + (this.plv + this.runLv - 2) * 2; }
    getAtk() { return this.BASE_ATK + (this.plv + this.runLv - 2) * 1; }
    getMAtk() { return this.BASE_MATK + (this.plv + this.runLv - 2) * 1; }
    getDef() { return this.BASE_DEF + Math.floor((this.plv + this.runLv - 1) / 2); }

    gainItem(floor: number) {
        const itemMap: { [key: number]: string } = {
            1: 'farsight', 2: 'heal', 3: 'strength', 4: 'magic', 5: 'iron_wall',
            6: 'counter', 7: 'mana', 8: 'swift', 9: 'demon_lord', 10: 'sword_of_demonbane'
        };
        if (itemMap[floor]) {
            this.activeItems.add(itemMap[floor]);
        }
    }

    hasItem(id: string) {
        return this.activeItems.has(id);
    }
}
