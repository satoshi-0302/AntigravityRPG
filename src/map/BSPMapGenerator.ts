import { MathUtils } from '../utils/MathUtils';

export enum TileType {
    FLOOR = 0,
    WALL = 1,
    STAIRS_DOWN = 2,
    CHEST_CLOSED = 3,
    CHEST_OPEN = 4
}

interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}

export class BSPMapGenerator {
    private width: number;
    private height: number;
    private grid: TileType[][] = [];
    private rooms: Rect[] = [];

    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
    }

    generate(): { grid: TileType[][], rooms: Rect[], playerPos: { x: number, y: number } } {
        this.grid = Array.from({ length: this.height }, () => Array(this.width).fill(TileType.WALL));
        this.rooms = [];

        // Create base partition
        const root: Rect = { x: 1, y: 1, w: this.width - 2, h: this.height - 2 };
        this.split(root, 4); // 4 levels of recursion

        this.createRooms();
        this.connectRooms();

        const playerRoom = this.rooms[0];
        const playerPos = {
            x: MathUtils.randInt(playerRoom.x + 1, playerRoom.x + playerRoom.w - 2),
            y: MathUtils.randInt(playerRoom.y + 1, playerRoom.y + playerRoom.h - 2)
        };

        // Place Stairs
        const stairsRoom = this.rooms[this.rooms.length - 1];
        const sx = MathUtils.randInt(stairsRoom.x + 1, stairsRoom.x + stairsRoom.w - 2);
        const sy = MathUtils.randInt(stairsRoom.y + 1, stairsRoom.y + stairsRoom.h - 2);
        this.grid[sy][sx] = TileType.STAIRS_DOWN;

        // Place 1 Chest
        let chestRoom;
        do {
            chestRoom = this.rooms[MathUtils.randInt(0, this.rooms.length - 1)];
        } while (this.rooms.length > 2 && (chestRoom === playerRoom || chestRoom === stairsRoom));

        let cx = MathUtils.randInt(chestRoom.x + 1, chestRoom.x + chestRoom.w - 2);
        let cy = MathUtils.randInt(chestRoom.y + 1, chestRoom.y + chestRoom.h - 2);
        if (this.grid[cy][cx] !== TileType.STAIRS_DOWN && this.grid[cy][cx] === TileType.FLOOR) {
            this.grid[cy][cx] = TileType.CHEST_CLOSED;
        }

        return { grid: this.grid, rooms: this.rooms, playerPos };
    }

    private partitions: Rect[] = [];

    private split(rect: Rect, iteration: number) {
        if (iteration === 0) {
            this.partitions.push(rect);
            return;
        }

        const splitHorizontal = Math.random() > 0.5;
        if (splitHorizontal) {
            // Need enough space to leave 3 tiles between rooms + room sizes (min 3)
            // So min partition height = 3(room) + 3(gap) + 3(room) = 9
            if (rect.h < 12) {
                this.split(rect, iteration - 1);
                return;
            }
            // Split line must leave at least 6 tiles on each side to be safe
            const splitY = MathUtils.randInt(rect.y + 6, rect.y + rect.h - 6);
            this.split({ x: rect.x, y: rect.y, w: rect.w, h: splitY - rect.y }, iteration - 1);
            this.split({ x: rect.x, y: splitY, w: rect.w, h: rect.y + rect.h - splitY }, iteration - 1);
        } else {
            if (rect.w < 12) {
                this.split(rect, iteration - 1);
                return;
            }
            const splitX = MathUtils.randInt(rect.x + 6, rect.x + rect.w - 6);
            this.split({ x: rect.x, y: rect.y, w: splitX - rect.x, h: rect.h }, iteration - 1);
            this.split({ x: splitX, y: rect.y, w: rect.x + rect.w - splitX, h: rect.h }, iteration - 1);
        }
    }

    private createRooms() {
        // We want 4-6 rooms total. If we have more partitions, we drop some
        MathUtils.shuffleArray(this.partitions);
        const targetRooms = MathUtils.randInt(4, 6);
        const activePartitions = this.partitions.slice(0, targetRooms);

        for (const p of activePartitions) {
            // Guarantee gap from partition border: 
            // If every partition border has a 1.5 tile gap inside it, then two adjacent partitions have a 3 tile gap between their rooms.
            // We use a 2 tile border gap to be safe (min 4 units between any two rooms, guaranteeing the 3-tile distance rule).
            const pad = 2;
            const maxW = Math.max(3, p.w - pad * 2);
            const maxH = Math.max(3, p.h - pad * 2);

            const rw = Math.max(3, MathUtils.randInt(Math.floor(maxW / 2), maxW));
            const rh = Math.max(3, MathUtils.randInt(Math.floor(maxH / 2), maxH));

            const rx = MathUtils.randInt(p.x + pad, p.x + p.w - rw - pad);
            const ry = MathUtils.randInt(p.y + pad, p.y + p.h - rh - pad);

            this.rooms.push({ x: rx, y: ry, w: rw, h: rh });

            for (let y = ry; y < ry + rh; y++) {
                for (let x = rx; x < rx + rw; x++) {
                    this.grid[y][x] = TileType.FLOOR;
                }
            }
        }
    }

    private connectRooms() {
        // Connect rooms randomly but ensure all are reachable.
        // We can do a simple MST or just connect i to i+1
        for (let i = 0; i < this.rooms.length - 1; i++) {
            const r1 = this.rooms[i];
            const r2 = this.rooms[i + 1];

            const c1 = { x: Math.floor(r1.x + r1.w / 2), y: Math.floor(r1.y + r1.h / 2) };
            const c2 = { x: Math.floor(r2.x + r2.w / 2), y: Math.floor(r2.y + r2.h / 2) };

            // To encourage 3-way intersections, we pick a random pivot point between them
            // instead of a direct 90-degree corner.
            const pivotX = Math.random() > 0.5 ? MathUtils.randInt(Math.min(c1.x, c2.x), Math.max(c1.x, c2.x)) : c1.x;
            const pivotY = Math.random() > 0.5 ? MathUtils.randInt(Math.min(c1.y, c2.y), Math.max(c1.y, c2.y)) : c2.y;

            this.createHTrida(c1.x, pivotX, c1.y);
            this.createVTrida(c1.y, pivotY, pivotX);
            this.createHTrida(pivotX, c2.x, pivotY);
            this.createVTrida(pivotY, c2.y, c2.x);
        }
    }

    private createHTrida(x1: number, x2: number, y: number) {
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
            this.grid[y][x] = TileType.FLOOR;
        }
    }

    private createVTrida(y1: number, y2: number, x: number) {
        for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
            this.grid[y][x] = TileType.FLOOR;
        }
    }
}
