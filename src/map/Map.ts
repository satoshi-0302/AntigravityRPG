import { BSPMapGenerator, TileType } from './BSPMapGenerator';
import { CONFIG } from '../constants/config';

export class Map {
    public width: number;
    public height: number;
    public grid: TileType[][] = [];
    public rooms: { x: number, y: number, w: number, h: number }[] = [];
    public explored: boolean[][] = [];
    public playerStartPos = { x: 0, y: 0 };

    constructor() {
        this.width = CONFIG.MAP_WIDTH;
        this.height = CONFIG.MAP_HEIGHT;
    }

    generate() {
        const generator = new BSPMapGenerator(this.width, this.height);
        const result = generator.generate();
        this.grid = result.grid;
        this.rooms = result.rooms;
        this.playerStartPos = result.playerPos;
        this.explored = Array.from({ length: this.height }, () => Array(this.width).fill(false));
    }

    updateFov(px: number, py: number) {
        // Expand the room check: if player is within or on the border of a room
        const room = this.rooms.find(r =>
            px >= r.x - 1 && px <= r.x + r.w &&
            py >= r.y - 1 && py <= r.y + r.h
        );

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                // Surrounding 8 tiles (distance 1) always visible
                if (Math.abs(px - x) <= 1 && Math.abs(py - y) <= 1) {
                    this.explored[y][x] = true;
                } else if (room && x >= room.x - 1 && x <= room.x + room.w && y >= room.y - 1 && y <= room.y + room.h) {
                    // Inside room, whole room is visible
                    this.explored[y][x] = true;
                }
            }
        }
    }

    isInFov(px: number, py: number, x: number, y: number): boolean {
        if (Math.abs(px - x) <= 1 && Math.abs(py - y) <= 1) return true;
        const room = this.rooms.find(r =>
            px >= r.x - 1 && px <= r.x + r.w &&
            py >= r.y - 1 && py <= r.y + r.h
        );
        if (room && x >= room.x - 1 && x <= room.x + room.w && y >= room.y - 1 && y <= room.y + room.h) {
            return true;
        }
        return false;
    }

    getTile(x: number, y: number): TileType {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return TileType.WALL;
        return this.grid[y][x];
    }

    setTile(x: number, y: number, type: TileType) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.grid[y][x] = type;
        }
    }

    getRoomAt(x: number, y: number): { x: number, y: number, w: number, h: number } | null {
        return this.rooms.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || null;
    }

    isWalkable(x: number, y: number, fromX?: number, fromY?: number): boolean {
        const tile = this.getTile(x, y);
        const isDestWalkable = tile === TileType.FLOOR || tile === TileType.STAIRS_DOWN || tile === TileType.CHEST_CLOSED || tile === TileType.CHEST_OPEN;

        if (!isDestWalkable) return false;

        // Diagonal movement is strictly limited to inside a single room
        if (fromX !== undefined && fromY !== undefined) {
            const dx = Math.abs(x - fromX);
            const dy = Math.abs(y - fromY);
            if (dx === 1 && dy === 1) {
                const room1 = this.getRoomAt(fromX, fromY);
                const room2 = this.getRoomAt(x, y);
                if (!room1 || !room2 || room1 !== room2) {
                    return false;
                }
            }
        }

        return true;
    }
}
