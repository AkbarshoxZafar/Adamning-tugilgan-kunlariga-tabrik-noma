/**
 * Fireworks & Confetti Engine for Adam 50 Yosh Celebration
 */

class FireworksEngine {
    constructor() {
        this.canvas = document.getElementById('fireworks-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.rockets = [];
        this.confetti = [];
        this.isActive = true;
        this.autoInterval = null;

        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.bindEvents();
        this.animate();
    }

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    bindEvents() {
        window.addEventListener('pointerdown', (e) => {
            // Check if clicking inside interactive buttons or inputs
            if (e.target.closest('button, input, textarea, a, .interactive-card')) {
                return;
            }
            this.createExplosion(e.clientX, e.clientY);
            if (window.soundEngine) {
                window.soundEngine.playFireworkPop();
                window.soundEngine.playChime(1.1);
            }
        });
    }

    startAutoShow(frequencyMs = 2200) {
        if (this.autoInterval) clearInterval(this.autoInterval);
        this.autoInterval = setInterval(() => {
            const x = Math.random() * (this.canvas.width * 0.8) + this.canvas.width * 0.1;
            const targetY = Math.random() * (this.canvas.height * 0.4) + this.canvas.height * 0.1;
            this.launchRocket(x, targetY);
        }, frequencyMs);
    }

    stopAutoShow() {
        if (this.autoInterval) {
            clearInterval(this.autoInterval);
            this.autoInterval = null;
        }
    }

    toggleAutoShow(frequencyMs = 2200) {
        if (this.autoInterval) {
            this.stopAutoShow();
            return false;
        } else {
            this.startAutoShow(frequencyMs);
            return true;
        }
    }

    isAutoShowRunning() {
        return this.autoInterval !== null;
    }

    launchRocket(startX, targetY) {
        const colors = ['#ffd700', '#ff5252', '#ff4081', '#7c4dff', '#00e5ff', '#00e676', '#ffab00', '#ffffff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        this.rockets.push({
            x: startX,
            y: this.canvas.height,
            targetY: targetY,
            speed: Math.random() * 4 + 10,
            color: color,
            trail: []
        });
    }

    createExplosion(x, y, count = 80, customColor = null) {
        const palettes = [
            ['#ffd700', '#ffa000', '#ffffff', '#ffe082'], // Golden Jubilee Royal
            ['#ff1744', '#ff5252', '#ffd700', '#ffffff'], // Ruby Gold
            ['#00e5ff', '#1de9b6', '#ffd700', '#ffffff'], // Diamond Emerald
            ['#d500f9', '#651fff', '#ffd700', '#ff4081']  // Imperial Purple
        ];
        const selectedPalette = palettes[Math.floor(Math.random() * palettes.length)];

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 2;
            const color = customColor || selectedPalette[Math.floor(Math.random() * selectedPalette.length)];

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                decay: Math.random() * 0.015 + 0.012,
                size: Math.random() * 3 + 2,
                color: color,
                gravity: 0.12,
                friction: 0.96,
                flicker: Math.random() > 0.5
            });
        }
    }

    triggerConfetti(count = 120) {
        const colors = ['#ffd700', '#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#ec4899', '#ffffff', '#a855f7'];
        for (let i = 0; i < count; i++) {
            this.confetti.push({
                x: Math.random() * this.canvas.width,
                y: -20 - Math.random() * 50,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 3 + 3,
                rot: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 10,
                w: Math.random() * 10 + 6,
                h: Math.random() * 6 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                wobble: Math.random() * 10,
                wobbleSpeed: Math.random() * 0.1 + 0.05
            });
        }
    }

    massiveCelebration() {
        this.triggerConfetti(250);
        for (let i = 0; i < 6; i++) {
            setTimeout(() => {
                const x = (this.canvas.width / 7) * (i + 1) + (Math.random() * 60 - 30);
                const y = Math.random() * (this.canvas.height * 0.4) + this.canvas.height * 0.15;
                this.createExplosion(x, y, 100);
                if (window.soundEngine) window.soundEngine.playFireworkPop();
            }, i * 300);
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (!this.ctx) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Animate Rockets
        for (let i = this.rockets.length - 1; i >= 0; i--) {
            const r = this.rockets[i];
            r.y -= r.speed;

            // Trail
            this.ctx.beginPath();
            this.ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
            this.ctx.fillStyle = r.color;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = r.color;
            this.ctx.fill();

            if (r.y <= r.targetY) {
                this.createExplosion(r.x, r.y, 70, r.color);
                if (window.soundEngine) window.soundEngine.playFireworkPop();
                this.rockets.splice(i, 1);
            }
        }

        // Animate Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.vx *= p.friction;
            p.vy *= p.friction;
            p.vy += p.gravity;
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = p.flicker ? (p.alpha * (0.6 + Math.random() * 0.4)) : p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.shadowBlur = 8;
            this.ctx.shadowColor = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }

        // Animate Confetti
        for (let i = this.confetti.length - 1; i >= 0; i--) {
            const c = this.confetti[i];
            c.x += c.vx + Math.sin(c.wobble) * 1.5;
            c.y += c.vy;
            c.wobble += c.wobbleSpeed;
            c.rot += c.rotSpeed;

            if (c.y > this.canvas.height + 20) {
                this.confetti.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.translate(c.x, c.y);
            this.ctx.rotate((c.rot * Math.PI) / 180);
            this.ctx.fillStyle = c.color;
            this.ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            this.ctx.restore();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.fireworksEngine = new FireworksEngine();
    window.fireworksEngine.startAutoShow(2200);
});
