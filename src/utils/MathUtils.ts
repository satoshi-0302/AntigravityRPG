export class MathUtils {
    static randInt(min: number, max: number): number {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    static distance(x1: number, y1: number, x2: number, y2: number): number {
        return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2)); // Chebyshev distance
    }

    static shuffleArray<T>(array: T[]) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}
