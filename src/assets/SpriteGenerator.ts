export async function loadSpritesheet(): Promise<HTMLCanvasElement | HTMLImageElement> {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = '/spritesheet.png';
        img.onload = () => resolve(img);
        img.onerror = () => {
            console.warn("spritesheet.png not found, generating fallback canvas...");
            resolve(generateFallbackSpritesheet());
        };
    });
}

function generateFallbackSpritesheet(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = 256; // 8 * 32
    canvas.height = 64; // 2 * 32
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#000000'; // transparent/black background
    ctx.fillRect(0, 0, 256, 64);

    const drawTile = (cx: number, cy: number, drawMethod: (ctx: CanvasRenderingContext2D, x: number, y: number) => void) => {
        ctx.save();
        ctx.translate(cx * 32, cy * 32);
        drawMethod(ctx, 0, 0);
        ctx.restore();
    };

    // (0,0) floor
    drawTile(0, 0, (c) => { c.fillStyle = '#333'; c.fillRect(0, 0, 32, 32); c.strokeStyle = '#222'; c.strokeRect(0, 0, 32, 32); });
    // (1,0) wall
    drawTile(1, 0, (c) => { c.fillStyle = '#666'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#888'; c.fillRect(4, 4, 24, 24); });
    // (2,0) stairs_down
    drawTile(2, 0, (c) => { c.fillStyle = '#333'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#0f0'; c.fillRect(8, 8, 16, 16); });
    // (3,0) chest_closed
    drawTile(3, 0, (c) => { c.fillStyle = '#8B4513'; c.fillRect(4, 8, 24, 20); c.fillStyle = '#FFD700'; c.fillRect(12, 16, 8, 4); });
    // (4,0) chest_open
    drawTile(4, 0, (c) => { c.fillStyle = '#8B4513'; c.fillRect(4, 8, 24, 20); c.fillStyle = '#FFD700'; c.fillRect(4, 0, 24, 8); });
    // (5,0) player
    drawTile(5, 0, (c) => {
        c.fillStyle = '#1e90ff'; // body
        c.fillRect(8, 12, 16, 16);
        c.fillStyle = '#ffcc99'; // head
        c.fillRect(10, 4, 12, 10);
        c.fillStyle = '#fff'; // sword
        c.fillRect(24, 12, 4, 16);
    });
    // (6,0) goblin
    drawTile(6, 0, (c) => {
        c.fillStyle = '#228b22'; // body
        c.fillRect(8, 14, 16, 14);
        c.fillStyle = '#32cd32'; // head
        c.fillRect(10, 6, 12, 10);
        c.fillStyle = '#a0522d'; // club
        c.fillRect(4, 10, 6, 12);
    });
    // (7,0) orc_soldier
    drawTile(7, 0, (c) => {
        c.fillStyle = '#006400'; // body
        c.fillRect(4, 12, 24, 16);
        c.fillStyle = '#556b2f'; // head
        c.fillRect(8, 2, 16, 12);
        c.fillStyle = '#f00'; // eye
        c.fillRect(12, 6, 4, 4);
    });
    // (0,1) skeleton_knight
    drawTile(0, 1, (c) => {
        c.fillStyle = '#ddd'; // body
        c.fillRect(10, 12, 12, 18);
        c.fillStyle = '#fff'; // head
        c.fillRect(10, 2, 12, 10);
        c.fillStyle = '#000'; // eyes
        c.fillRect(12, 6, 2, 2); c.fillRect(18, 6, 2, 2);
        c.fillStyle = '#aaa'; // sword
        c.fillRect(22, 10, 4, 20);
    });
    // (1,1) demon_lord
    drawTile(1, 1, (c) => {
        c.fillStyle = '#800080'; // body
        c.fillRect(4, 10, 24, 20);
        c.fillStyle = '#4b0082'; // head
        c.fillRect(8, 0, 16, 14);
        c.fillStyle = '#f00'; // eyes
        c.fillRect(10, 6, 4, 4); c.fillRect(18, 6, 4, 4);
        c.fillStyle = '#ffaa00'; // horns
        c.fillRect(4, -4, 4, 8); c.fillRect(24, -4, 4, 8);
    });
    // (2,1) marker_stairs
    drawTile(2, 1, (c) => { c.strokeStyle = '#0ff'; c.lineWidth = 4; c.strokeRect(2, 2, 28, 28); });
    // (3,1) marker_chest
    drawTile(3, 1, (c) => { c.globalAlpha = 0.5; c.fillStyle = '#ff0'; c.fillRect(0, 0, 32, 32); });
    // (4,1) ui_cursor
    drawTile(4, 1, (c) => { c.strokeStyle = '#ff0'; c.lineWidth = 2; c.strokeRect(0, 0, 32, 32); });

    return canvas;
}

export const TILE_MAPPING = {
    FLOOR: { x: 0, y: 0 },
    WALL: { x: 1, y: 0 },
    STAIRS_DOWN: { x: 2, y: 0 },
    CHEST_CLOSED: { x: 3, y: 0 },
    CHEST_OPEN: { x: 4, y: 0 },
    PLAYER: { x: 5, y: 0 },
    GOBLIN: { x: 6, y: 0 },
    ORC_SOLDIER: { x: 7, y: 0 },
    SKELETON_KNIGHT: { x: 0, y: 1 },
    DEMON_LORD: { x: 1, y: 1 },
    MARKER_STAIRS: { x: 2, y: 1 },
    MARKER_CHEST: { x: 3, y: 1 },
    UI_CURSOR: { x: 4, y: 1 },
};
