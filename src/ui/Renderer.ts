import { CONFIG } from '../constants/config';
import { Map } from '../map/Map';
import { TileType } from '../map/BSPMapGenerator';
import { Entity } from '../entities/Entity';
import { Player } from '../entities/Player';
import { EffectManager } from './EffectManager';
import { TILE_MAPPING } from '../assets/SpriteGenerator';

export class Renderer {
    private ctx: CanvasRenderingContext2D;
    private spritesheet: HTMLCanvasElement | HTMLImageElement | null = null;

    constructor(canvasId: string) {
        const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
        canvas.width = CONFIG.CANVAS_WIDTH;
        canvas.height = CONFIG.CANVAS_HEIGHT;
        this.ctx = canvas.getContext('2d')!;
        this.ctx.imageSmoothingEnabled = false;
    }

    setSpritesheet(sheet: HTMLCanvasElement | HTMLImageElement) {
        this.spritesheet = sheet;
    }

    clear(effectManager: EffectManager) {
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        const shake = effectManager.effects.find(e => e.type === 'shake');
        this.ctx.save();
        if (shake) {
            const dx = (Math.random() - 0.5) * 10;
            const dy = (Math.random() - 0.5) * 10;
            this.ctx.translate(dx, dy);
        }
    }

    finishFrame(effectManager: EffectManager) {
        this.ctx.restore(); // restore shake translation

        const flash = effectManager.effects.find(e => e.type === 'flash');
        if (flash && flash.color) {
            this.ctx.fillStyle = flash.color;
            this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
        }

        for (const eff of effectManager.effects) {
            if (eff.type === 'text' && eff.text && eff.x !== undefined && eff.y !== undefined) {
                this.ctx.fillStyle = eff.color || '#fff';
                this.ctx.font = 'bold 24px sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(eff.text, eff.x, eff.y);
                this.ctx.textAlign = 'left';
            } else if (eff.type === 'particle' && eff.particles) {
                for (const p of eff.particles) {
                    this.ctx.fillStyle = p.color;
                    this.ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
                    this.ctx.fillRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
                }
                this.ctx.globalAlpha = 1.0;
            }
        }
    }

    drawMap(map: Map, _player: Player, isFarsightEnabled: boolean) {
        if (!this.spritesheet) return;

        for (let y = 0; y < map.height; y++) {
            for (let x = 0; x < map.width; x++) {
                const explored = map.explored[y][x];

                if (!explored && !isFarsightEnabled) continue;

                const tile = map.getTile(x, y);

                let srcPos = { x: 0, y: 0 };
                switch (tile) {
                    case TileType.FLOOR: srcPos = TILE_MAPPING.FLOOR; break;
                    case TileType.WALL: srcPos = TILE_MAPPING.WALL; break;
                    case TileType.STAIRS_DOWN: srcPos = TILE_MAPPING.STAIRS_DOWN; break;
                    case TileType.CHEST_CLOSED: srcPos = TILE_MAPPING.CHEST_CLOSED; break;
                    case TileType.CHEST_OPEN: srcPos = TILE_MAPPING.CHEST_OPEN; break;
                }

                if (explored || (isFarsightEnabled && tile === TileType.STAIRS_DOWN)) {
                    // Previously dimming to 0.3. User said "一度表示された場所は、通り過ぎても暗くする必要はありません。"
                    // We can draw it at 1.0. Let's make it 1.0 but maybe slight tint if we wanted to.
                    // Actually, "暗くする必要はない" means draw full alpha.
                    this.drawTile(srcPos.x, srcPos.y, x, y, 1.0);
                }

                // draw marker if farsight enabled and is stairs
                if (isFarsightEnabled && tile === TileType.STAIRS_DOWN) {
                    this.drawTile(TILE_MAPPING.MARKER_STAIRS.x, TILE_MAPPING.MARKER_STAIRS.y, x, y, 1.0);
                }
            }
        }
    }

    drawEntities(entities: Entity[], map: Map, player: Player) {
        if (!this.spritesheet) return;

        for (const ent of entities) {
            if (ent.hp <= 0 && !ent.isPlayer) continue;

            let inFov = ent.isPlayer || map.isInFov(player.x, player.y, ent.x, ent.y);

            // Important: draw entities only if they are in FOV (explored is not enough for enemies)
            if (inFov) {
                // Ensure bumping visual X/Y are centered or bounded properly
                this.drawTile(ent.spritePos.x, ent.spritePos.y, ent.visualX + ent.bumpX, ent.visualY + ent.bumpY, 1.0);
            }
        }
    }

    private drawTile(sx: number, sy: number, dx: number, dy: number, alpha: number = 1.0) {
        this.ctx.globalAlpha = alpha;
        this.ctx.drawImage(
            this.spritesheet!,
            sx * CONFIG.TILE_SIZE, sy * CONFIG.TILE_SIZE, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE,
            dx * CONFIG.TILE_SIZE, dy * CONFIG.TILE_SIZE, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE
        );
        this.ctx.globalAlpha = 1.0;
    }

    drawText(text: string, x: number, y: number, color: string = '#fff') {
        this.ctx.fillStyle = color;
        this.ctx.font = '20px sans-serif';
        this.ctx.fillText(text, x, y);
    }

    drawOverlay(color: string) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    }
}
