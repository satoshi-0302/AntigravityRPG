export class SoundManager {
    private context: AudioContext | null = null;
    private buffer: { [key: string]: AudioBuffer } = {};
    private isMuted: boolean = false;

    constructor() {
        // Init happens on first user interaction
    }

    async init() {
        if (this.context) return;
        this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.generateSounds();
    }

    private generateSounds() {
        if (!this.context) return;

        // Generate a simple high pitch blip for attack
        this.buffer['attack'] = this.createTone(400, "square", 0.1);
        // Generate a low thud for damage
        this.buffer['damage'] = this.createNoise(0.2);
        // Generate a healing chime
        this.buffer['heal'] = this.createTone(800, "sine", 0.3);
        // Powerup/Levelup
        this.buffer['levelup'] = this.createTone(1200, "triangle", 0.5);
    }

    private createTone(freq: number, type: OscillatorType, duration: number): AudioBuffer {
        const ctx = this.context!;
        const sampleRate = ctx.sampleRate;
        const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            switch (type) {
                case 'sine': data[i] = Math.sin(2 * Math.PI * freq * t); break;
                case 'square': data[i] = Math.sign(Math.sin(2 * Math.PI * freq * t)); break;
                case 'triangle': data[i] = 2 * Math.abs(2 * (t * freq - Math.floor(t * freq + 0.5))) - 1; break;
            }
            // Fade out
            data[i] *= Math.max(0, 1 - (i / buffer.length));
        }
        return buffer;
    }

    private createNoise(duration: number): AudioBuffer {
        const ctx = this.context!;
        const sampleRate = ctx.sampleRate;
        const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < buffer.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.max(0, 1 - (i / buffer.length));
        }
        return buffer;
    }

    private bgmSource: AudioBufferSourceNode | null = null;
    private bgmGain: GainNode | null = null;

    play(name: string) {
        if (this.isMuted || !this.context || !this.buffer[name]) return;

        if (this.context.state === 'suspended') {
            this.context.resume();
        }

        const source = this.context.createBufferSource();
        source.buffer = this.buffer[name];

        const gainNode = this.context.createGain();
        gainNode.gain.value = 0.2; // Not too loud

        source.connect(gainNode);
        gainNode.connect(this.context.destination);
        source.start();
    }

    playBGM() {
        if (this.isMuted || !this.context || this.bgmSource) return;

        if (this.context.state === 'suspended') {
            this.context.resume();
        }

        // Generate a Zelda-esque adventure loop (120 BPM = 0.5s per beat)
        // Progression: A min -> F maj -> G maj -> E min
        // Notes: A3:220, C4:261.6, E4:329.6, F3:174.6, A3:220, C4:261.6, G3:196.0, B3:246.9, D4:293.6, E3:164.8, G3:196.0, B3:246.9
        const beatLength = 0.25; // 16th note feel
        const sequence = [
            440.0, 523.25, 659.25, 440.0, 523.25, 440.0, 329.63, 440.0,  // Am
            349.23, 440.0, 523.25, 349.23, 523.25, 349.23, 261.63, 349.23, // F
            392.00, 493.88, 587.33, 392.00, 493.88, 392.00, 293.66, 392.00, // G
            329.63, 392.00, 493.88, 329.63, 493.88, 329.63, 246.94, 329.63  // Em
        ];

        const totalDuration = sequence.length * beatLength;
        const sampleRate = this.context.sampleRate;
        const bgmBuffer = this.context.createBuffer(1, sampleRate * totalDuration, sampleRate);
        const data = bgmBuffer.getChannelData(0);

        for (let i = 0; i < sequence.length; i++) {
            const freq = sequence[i];
            const startSample = i * beatLength * sampleRate;
            const endSample = (i + 1) * beatLength * sampleRate;

            for (let j = startSample; j < endSample; j++) {
                const t = (j - startSample) / sampleRate;
                // Square wave for retro feel, with slight envelope decay per note
                const env = Math.max(0, 1 - (t / beatLength) * 1.5);
                data[j] = Math.sign(Math.sin(2 * Math.PI * (freq / 2) * t)) * env * 0.5; // lower octave
            }
        }

        this.bgmSource = this.context.createBufferSource();
        this.bgmSource.buffer = bgmBuffer;
        this.bgmSource.loop = true;

        this.bgmGain = this.context.createGain();
        this.bgmGain.gain.value = 0.1; // BGM is quieter

        this.bgmSource.connect(this.bgmGain);
        this.bgmGain.connect(this.context.destination);
        this.bgmSource.start();
    }

    playVictory() {
        if (this.isMuted || !this.context) return;
        this.stopBGM();

        if (this.context.state === 'suspended') {
            this.context.resume();
        }

        // Triumphant Fanfare (e.g. C -> G -> C -> E -> G -> C high)
        const sequence = [
            { f: 523.25, d: 0.15 }, // C5
            { f: 523.25, d: 0.15 }, // C5
            { f: 523.25, d: 0.15 }, // C5
            { f: 523.25, d: 0.4 },  // C5 long
            { f: 415.30, d: 0.4 },  // G#4
            { f: 466.16, d: 0.4 },  // A#4
            { f: 523.25, d: 0.2 },  // C5
            { f: 466.16, d: 0.15 }, // A#4 short
            { f: 523.25, d: 0.8 }   // C5 held
        ];

        let totalDuration = 0;
        sequence.forEach(s => totalDuration += s.d);

        const sampleRate = this.context.sampleRate;
        const victoryBuffer = this.context.createBuffer(1, sampleRate * totalDuration, sampleRate);
        const data = victoryBuffer.getChannelData(0);

        let currentSample = 0;
        for (const note of sequence) {
            const numSamples = note.d * sampleRate;
            for (let i = 0; i < numSamples; i++) {
                const t = i / sampleRate;
                // Bright square wave
                const env = i < numSamples * 0.1 ? i / (numSamples * 0.1) : 1 - (i - numSamples * 0.1) / (numSamples * 0.9);
                data[currentSample++] = Math.sign(Math.sin(2 * Math.PI * note.f * t)) * env * 0.4;
            }
        }

        const source = this.context.createBufferSource();
        source.buffer = victoryBuffer;

        const gainNode = this.context.createGain();
        gainNode.gain.value = 0.2;
        source.connect(gainNode);
        gainNode.connect(this.context.destination);
        source.start();
    }

    stopBGM() {
        if (this.bgmSource) {
            this.bgmSource.stop();
            this.bgmSource.disconnect();
            this.bgmSource = null;
        }
    }
}
