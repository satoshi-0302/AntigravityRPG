export class Input {
    public keys: Set<string> = new Set();
    public released: Set<string> = new Set();

    constructor() {
        window.addEventListener('keydown', (e) => this.keys.add(e.key.toLowerCase()));
        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.key.toLowerCase());
            this.released.add(e.key.toLowerCase());
        });
    }

    isKeyDown(key: string): boolean {
        return this.keys.has(key);
    }

    isKeyReleased(key: string): boolean {
        if (this.released.has(key)) {
            this.released.delete(key);
            return true;
        }
        return false;
    }

    clearReleased() {
        this.released.clear();
    }
}
