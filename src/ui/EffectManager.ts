export interface VisualEffect {
    type: 'text' | 'particle' | 'flash' | 'shake';
    x?: number; // in pixels
    y?: number; // in pixels
    text?: string;
    color?: string;
    duration: number;
    maxDuration: number;
    particles?: { x: number, y: number, vx: number, vy: number, life: number, maxLife: number, color: string, w: number, h: number }[];
}

export class EffectManager {
    effects: VisualEffect[] = [];

    addText(text: string, x: number, y: number, color: string) {
        // x, y are tile coordinates, converting to somewhat centered pixel coordinates
        const px = x * 32 + 16;
        const py = y * 32;
        this.effects.push({ type: 'text', text, x: px, y: py, color, duration: 800, maxDuration: 800 });
    }

    addDeathParticles(x: number, y: number, color: string) {
        const px = x * 32 + 16;
        const py = y * 32 + 16;
        const particles = [];
        for (let i = 0; i < 15; i++) {
            particles.push({
                x: px, y: py,
                vx: (Math.random() - 0.5) * 80,
                vy: (Math.random() - 0.5) * 80 - 20,
                life: 300 + Math.random() * 300,
                maxLife: 600,
                color,
                w: 4 + Math.random() * 4,
                h: 4 + Math.random() * 4
            });
        }
        this.effects.push({ type: 'particle', particles, duration: 600, maxDuration: 600 });
    }

    addScreenShake() {
        this.effects.push({ type: 'shake', duration: 150, maxDuration: 150 });
    }

    addScreenFlash(color: string) {
        this.effects.push({ type: 'flash', color, duration: 150, maxDuration: 150 });
    }

    update(dt: number) {
        for (const eff of this.effects) {
            eff.duration -= dt;
            if (eff.type === 'text' && eff.y !== undefined) {
                eff.y -= 10 * (dt / 1000); // float up
            } else if (eff.type === 'particle' && eff.particles) {
                for (const p of eff.particles) {
                    p.x += p.vx * (dt / 1000);
                    p.y += p.vy * (dt / 1000);
                    p.life -= dt;
                }
            }
        }
        this.effects = this.effects.filter(e => e.duration > 0);
    }
}
