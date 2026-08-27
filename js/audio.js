/**
 * Audio Engine for Adam 50 Yosh Birthday Celebration
 * Uses Web Audio API for guaranteed cross-browser procedural sounds (applause, fireworks, chimes, melodies)
 * and optional background ambient music.
 */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.bgMusicPlaying = false;
        this.bgOscillators = [];
        this.init();
    }

    init() {
        window.addEventListener('click', () => this.ensureContext(), { once: true });
        window.addEventListener('touchstart', () => this.ensureContext(), { once: true });
        window.addEventListener('keydown', () => this.ensureContext(), { once: true });
    }

    ensureContext() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
            this.stopBgMusic();
        }
        return this.isMuted;
    }

    // Play celebratory sparkle/chime sound
    playChime(pitch = 1.0) {
        if (this.isMuted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
        const now = this.ctx.currentTime;

        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq * pitch, now + i * 0.07);

            gain.gain.setValueAtTime(0.001, now + i * 0.07);
            gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.07 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.6);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + i * 0.07);
            osc.stop(now + i * 0.07 + 0.7);
        });
    }

    // Play realistic firework launch and pop
    playFireworkPop() {
        if (this.isMuted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;

        // Low thump boom
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.45);

        // Crackle noise
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.3);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1800;
        filter.Q.value = 3;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.12, now + 0.05);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);

        noise.start(now + 0.05);
    }

    // Play candle blow whoosh sound
    playBlowSound() {
        if (this.isMuted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.8);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, now);
        filter.frequency.linearRampToValueAtTime(1200, now + 0.3);
        filter.frequency.linearRampToValueAtTime(200, now + 0.8);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    // Play cheering & applause
    playApplause() {
        if (this.isMuted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const duration = 3.5;
        const bufferSize = Math.floor(this.ctx.sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            const t = i / this.ctx.sampleRate;
            const clapDensity = Math.sin(t * 15) * 0.3 + Math.sin(t * 23) * 0.2 + 0.5;
            data[i] = (Math.random() * 2 - 1) * clapDensity;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, now);
        filter.Q.value = 1.5;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.6);
        gain.gain.setValueAtTime(0.2, now + 2.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);

        // Play festive melody
        this.playCelebrationMelody();
    }

    // Play "Tug'ilgan kuningiz bilan" / Happy Birthday uplifting acoustic melody
    playCelebrationMelody() {
        if (this.isMuted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const notes = [
            { f: 392.00, d: 0.3, pause: 0.05 }, // G4
            { f: 392.00, d: 0.3, pause: 0.05 }, // G4
            { f: 440.00, d: 0.6, pause: 0.05 }, // A4
            { f: 392.00, d: 0.6, pause: 0.05 }, // G4
            { f: 523.25, d: 0.6, pause: 0.05 }, // C5
            { f: 493.88, d: 1.0, pause: 0.2 },  // B4

            { f: 392.00, d: 0.3, pause: 0.05 }, // G4
            { f: 392.00, d: 0.3, pause: 0.05 }, // G4
            { f: 440.00, d: 0.6, pause: 0.05 }, // A4
            { f: 392.00, d: 0.6, pause: 0.05 }, // G4
            { f: 587.33, d: 0.6, pause: 0.05 }, // D5
            { f: 523.25, d: 1.2, pause: 0.3 },  // C5

            { f: 392.00, d: 0.3, pause: 0.05 }, // G4
            { f: 392.00, d: 0.3, pause: 0.05 }, // G4
            { f: 783.99, d: 0.6, pause: 0.05 }, // G5
            { f: 659.25, d: 0.6, pause: 0.05 }, // E5
            { f: 523.25, d: 0.6, pause: 0.05 }, // C5
            { f: 493.88, d: 0.6, pause: 0.05 }, // B4
            { f: 440.00, d: 0.9, pause: 0.2 },  // A4

            { f: 698.46, d: 0.3, pause: 0.05 }, // F5
            { f: 698.46, d: 0.3, pause: 0.05 }, // F5
            { f: 659.25, d: 0.6, pause: 0.05 }, // E5
            { f: 523.25, d: 0.6, pause: 0.05 }, // C5
            { f: 587.33, d: 0.6, pause: 0.05 }, // D5
            { f: 523.25, d: 1.5, pause: 0.5 }   // C5
        ];

        let currentTime = this.ctx.currentTime + 0.3;

        notes.forEach((item) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(item.f, currentTime);

            gain.gain.setValueAtTime(0.001, currentTime);
            gain.gain.linearRampToValueAtTime(0.18, currentTime + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, currentTime + item.d);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(currentTime);
            osc.stop(currentTime + item.d + 0.1);

            currentTime += item.d + item.pause;
        });
    }

    // Toggle ambient soothing instrumental harmony
    toggleBgMusic() {
        this.ensureContext();
        if (this.bgMusicPlaying) {
            this.stopBgMusic();
            return false;
        } else {
            this.startBgMusic();
            return true;
        }
    }

    startBgMusic() {
        if (this.isMuted || !this.ctx) return;
        this.stopBgMusic();
        this.bgMusicPlaying = true;

        const chordProgressions = [
            [261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9
            [220.00, 261.63, 329.63, 392.00, 493.88], // Am9
            [174.61, 261.63, 329.63, 349.23, 440.00], // Fmaj7
            [196.00, 261.63, 293.66, 392.00, 493.88]  // Gsus4
        ];

        let chordIdx = 0;
        const playNextChord = () => {
            if (!this.bgMusicPlaying || this.isMuted) return;

            const chord = chordProgressions[chordIdx];
            chordIdx = (chordIdx + 1) % chordProgressions.length;
            const now = this.ctx.currentTime;
            const chordDuration = 5.0;

            chord.forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = i === 0 ? 'triangle' : 'sine';
                osc.frequency.setValueAtTime(freq * 0.5, now);

                gain.gain.setValueAtTime(0.001, now);
                gain.gain.linearRampToValueAtTime(0.025 / (i + 1), now + 1.2);
                gain.gain.setValueAtTime(0.025 / (i + 1), now + chordDuration - 1.2);
                gain.gain.linearRampToValueAtTime(0.0001, now + chordDuration);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + chordDuration + 0.1);
            });

            this.bgTimer = setTimeout(playNextChord, (chordDuration - 0.4) * 1000);
        };

        playNextChord();
    }

    stopBgMusic() {
        this.bgMusicPlaying = false;
        if (this.bgTimer) {
            clearTimeout(this.bgTimer);
            this.bgTimer = null;
        }
    }
}

window.soundEngine = new SoundEngine();
