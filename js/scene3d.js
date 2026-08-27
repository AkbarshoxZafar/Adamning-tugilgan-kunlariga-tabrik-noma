/**
 * Three.js 3D Interactive Scene for Adam 50th Jubilee
 * Contains:
 * - 3D Golden "50" Sculpture with Laurels & Halo
 * - 3-Tier Luxury Birthday Cake with Flickering Candle & Smoke physics
 * - 3D Floating Metallic Balloons
 * - Golden Cosmic Stardust Particles
 * - Interactive Candle Blowing & Camera Animations
 */

class BirthdayScene {
    constructor() {
        this.container = document.getElementById('webgl-container');
        if (!this.container) return;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();

        this.goldMaterial = null;
        this.cakeGroup = null;
        this.emblemGroup = null;
        this.balloonsGroup = null;
        this.particleSystem = null;

        this.candleFlame = null;
        this.flameLight = null;
        this.isCandleLit = true;
        this.smokeParticles = [];

        this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
        this.cameraMode = 'hero'; // 'hero', 'cake', 'overview'

        this.init();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x050814, 0.025);

        // Camera setup
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
        this.camera.position.set(0, 1.5, 12);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.25;
        this.container.appendChild(this.renderer.domElement);

        // Materials & Textures
        this.createMaterials();

        // Lighting
        this.setupLights();

        // 3D Objects
        this.createGolden50Emblem();
        this.createBirthdayCake();
        this.createFloatingBalloons();
        this.createGoldenParticles();

        // Events
        this.bindEvents();

        // Animation Loop
        this.animate();
    }

    createMaterials() {
        // Procedural MatCap/Reflective Golden Material
        this.goldMaterial = new THREE.MeshStandardMaterial({
            color: 0xffd23f,
            metalness: 0.92,
            roughness: 0.18,
            emissive: 0x3d2700,
            emissiveIntensity: 0.15
        });

        this.darkGoldMaterial = new THREE.MeshStandardMaterial({
            color: 0xb8860b,
            metalness: 0.85,
            roughness: 0.3
        });

        this.rubyMaterial = new THREE.MeshStandardMaterial({
            color: 0xd90429,
            metalness: 0.4,
            roughness: 0.2,
            clearcoat: 0.8,
            clearcoatRoughness: 0.1
        });

        this.cakeFrostingWhite = new THREE.MeshStandardMaterial({
            color: 0xfffcf2,
            roughness: 0.4,
            metalness: 0.05
        });

        this.cakeFrostingGold = new THREE.MeshStandardMaterial({
            color: 0xf5ba3a,
            roughness: 0.25,
            metalness: 0.75
        });

        this.cakeFrostingVelvet = new THREE.MeshStandardMaterial({
            color: 0x4a0e17, // Royal Burgundy
            roughness: 0.5,
            metalness: 0.1
        });
    }

    setupLights() {
        // Ambient Light
        const ambient = new THREE.AmbientLight(0xfff5ea, 1.2);
        this.scene.add(ambient);

        // Main Key Light (Golden Warm)
        const keyLight = new THREE.DirectionalLight(0xffe8aa, 2.8);
        keyLight.position.set(5, 10, 8);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        this.scene.add(keyLight);

        // Blue Fill Light for cinematic luxury contrast
        const fillLight = new THREE.DirectionalLight(0x3a86ff, 1.2);
        fillLight.position.set(-6, -2, -5);
        this.scene.add(fillLight);

        // Bottom Uplight
        const groundLight = new THREE.PointLight(0xffb703, 1.5, 20);
        groundLight.position.set(0, -3, 3);
        this.scene.add(groundLight);
    }

    // Build 3D Golden "50" Sculpture
    createGolden50Emblem() {
        this.emblemGroup = new THREE.Group();
        this.emblemGroup.position.set(0, 2.2, 0);

        // Golden Ring / Laurel Halo around 50
        const torusGeo = new THREE.TorusGeometry(2.3, 0.07, 16, 100);
        const haloTorus = new THREE.Mesh(torusGeo, this.goldMaterial);
        this.emblemGroup.add(haloTorus);

        // Inner glowing ring
        const innerRingGeo = new THREE.TorusGeometry(2.0, 0.03, 16, 80);
        const innerRing = new THREE.Mesh(innerRingGeo, this.darkGoldMaterial);
        this.emblemGroup.add(innerRing);

        // Crown / Stars on top of the ring
        for (let i = 0; i < 5; i++) {
            const angle = Math.PI / 2 + (i - 2) * 0.35;
            const starGeo = new THREE.OctahedronGeometry(0.16, 0);
            const star = new THREE.Mesh(starGeo, this.goldMaterial);
            star.position.set(Math.cos(angle) * 2.5, Math.sin(angle) * 2.5, 0);
            star.rotation.z = angle;
            this.emblemGroup.add(star);
        }

        // Procedural 3D Numbers '5' and '0'
        const numberGroup = new THREE.Group();

        // Construct 3D "5"
        const num5Group = new THREE.Group();
        num5Group.position.set(-0.85, 0, 0);

        // Top bar of 5
        const bar5Geo = new THREE.BoxGeometry(1.0, 0.3, 0.35);
        const bar5 = new THREE.Mesh(bar5Geo, this.goldMaterial);
        bar5.position.set(0.1, 0.85, 0);
        num5Group.add(bar5);

        // Vertical stem of 5
        const stem5Geo = new THREE.BoxGeometry(0.3, 0.65, 0.35);
        const stem5 = new THREE.Mesh(stem5Geo, this.goldMaterial);
        stem5.position.set(-0.25, 0.45, 0);
        num5Group.add(stem5);

        // Middle bar of 5
        const mid5Geo = new THREE.BoxGeometry(0.7, 0.28, 0.35);
        const mid5 = new THREE.Mesh(mid5Geo, this.goldMaterial);
        mid5.position.set(0, 0.15, 0);
        num5Group.add(mid5);

        // Bottom curved loop of 5 (using Torus segment)
        const loop5Geo = new THREE.TorusGeometry(0.62, 0.16, 16, 40, Math.PI * 1.5);
        const loop5 = new THREE.Mesh(loop5Geo, this.goldMaterial);
        loop5.position.set(0.05, -0.38, 0);
        loop5.rotation.z = -Math.PI * 0.85;
        num5Group.add(loop5);

        numberGroup.add(num5Group);

        // Construct 3D "0"
        const num0Group = new THREE.Group();
        num0Group.position.set(0.85, 0.05, 0);

        // Oval torus for 0
        const ring0Geo = new THREE.TorusGeometry(0.75, 0.17, 24, 64);
        const ring0 = new THREE.Mesh(ring0Geo, this.goldMaterial);
        ring0.scale.set(0.9, 1.25, 1.0);
        num0Group.add(ring0);

        // Diamond gem in center of 0
        const gemGeo = new THREE.OctahedronGeometry(0.32, 0);
        const gemMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.1,
            metalness: 0.2,
            transmission: 0.9,
            transparent: true,
            opacity: 0.95
        });
        const gem = new THREE.Mesh(gemGeo, gemMat);
        num0Group.add(gem);

        numberGroup.add(num0Group);
        this.emblemGroup.add(numberGroup);

        this.scene.add(this.emblemGroup);
    }

    // Build 3-Tier Birthday Cake
    createBirthdayCake() {
        this.cakeGroup = new THREE.Group();
        this.cakeGroup.position.set(0, -2.6, 0.5);

        // Golden Pedestal Stand
        const standBaseGeo = new THREE.CylinderGeometry(2.4, 2.7, 0.25, 48);
        const standBase = new THREE.Mesh(standBaseGeo, this.goldMaterial);
        standBase.position.y = -0.15;
        this.cakeGroup.add(standBase);

        const standPillarGeo = new THREE.CylinderGeometry(0.9, 1.2, 0.4, 32);
        const standPillar = new THREE.Mesh(standPillarGeo, this.darkGoldMaterial);
        standPillar.position.y = 0.15;
        this.cakeGroup.add(standPillar);

        const plateGeo = new THREE.CylinderGeometry(2.5, 2.3, 0.15, 48);
        const plate = new THREE.Mesh(plateGeo, this.goldMaterial);
        plate.position.y = 0.4;
        this.cakeGroup.add(plate);

        // Tier 1 (Bottom - Royal Velvet with Gold Pearls)
        const tier1Geo = new THREE.CylinderGeometry(2.0, 2.0, 0.85, 48);
        const tier1 = new THREE.Mesh(tier1Geo, this.cakeFrostingVelvet);
        tier1.position.y = 0.9;
        this.cakeGroup.add(tier1);

        // Tier 1 gold pearl border
        for (let i = 0; i < 28; i++) {
            const angle = (i / 28) * Math.PI * 2;
            const pearlGeo = new THREE.SphereGeometry(0.09, 16, 16);
            const pearl = new THREE.Mesh(pearlGeo, this.goldMaterial);
            pearl.position.set(Math.cos(angle) * 2.02, 1.3, Math.sin(angle) * 2.02);
            this.cakeGroup.add(pearl);
        }

        // Tier 2 (Middle - Ivory White with Gold Filigree)
        const tier2Geo = new THREE.CylinderGeometry(1.45, 1.45, 0.75, 48);
        const tier2 = new THREE.Mesh(tier2Geo, this.cakeFrostingWhite);
        tier2.position.y = 1.7;
        this.cakeGroup.add(tier2);

        // Gold ribbons on tier 2
        const ribbonGeo = new THREE.TorusGeometry(1.47, 0.05, 16, 48);
        const ribbon = new THREE.Mesh(ribbonGeo, this.goldMaterial);
        ribbon.position.y = 1.7;
        ribbon.rotation.x = Math.PI / 2;
        this.cakeGroup.add(ribbon);

        // Tier 3 (Top - Golden Royal Glaze)
        const tier3Geo = new THREE.CylinderGeometry(0.95, 0.95, 0.65, 48);
        const tier3 = new THREE.Mesh(tier3Geo, this.cakeFrostingGold);
        tier3.position.y = 2.4;
        this.cakeGroup.add(tier3);

        // Cherries / Ruby gems on top tier
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const cherryGeo = new THREE.SphereGeometry(0.08, 16, 16);
            const cherry = new THREE.Mesh(cherryGeo, this.rubyMaterial);
            cherry.position.set(Math.cos(angle) * 0.78, 2.75, Math.sin(angle) * 0.78);
            this.cakeGroup.add(cherry);
        }

        // Central Jubilee Candle
        const candleGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 24);
        const candleMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.3,
            metalness: 0.1
        });
        const candle = new THREE.Mesh(candleGeo, candleMat);
        candle.position.set(0, 3.1, 0);
        this.cakeGroup.add(candle);

        // Candle spiral gold stripe
        const stripeGeo = new THREE.TorusGeometry(0.105, 0.02, 12, 24);
        for (let j = 0; j < 4; j++) {
            const stripe = new THREE.Mesh(stripeGeo, this.goldMaterial);
            stripe.position.set(0, 2.85 + j * 0.16, 0);
            stripe.rotation.x = Math.PI / 2 + 0.2;
            this.cakeGroup.add(stripe);
        }

        // Candle Wick
        const wickGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.15, 8);
        const wickMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        const wick = new THREE.Mesh(wickGeo, wickMat);
        wick.position.set(0, 3.55, 0);
        this.cakeGroup.add(wick);

        // Flickering Flame (Tear-drop flame)
        const flameGeo = new THREE.ConeGeometry(0.12, 0.38, 16);
        flameGeo.translate(0, 0.19, 0);
        const flameMat = new THREE.MeshBasicMaterial({
            color: 0xffa500,
            transparent: true,
            opacity: 0.95
        });
        this.candleFlame = new THREE.Mesh(flameGeo, flameMat);
        this.candleFlame.position.set(0, 3.6, 0);
        this.cakeGroup.add(this.candleFlame);

        // Inner flame core (bright yellow-white)
        const coreGeo = new THREE.ConeGeometry(0.06, 0.22, 12);
        coreGeo.translate(0, 0.11, 0);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const flameCore = new THREE.Mesh(coreGeo, coreMat);
        this.candleFlame.add(flameCore);

        // Flame point light that flickers
        this.flameLight = new THREE.PointLight(0xff9e00, 2.5, 8);
        this.flameLight.position.set(0, 3.75, 0);
        this.cakeGroup.add(this.flameLight);

        this.scene.add(this.cakeGroup);
    }

    // Build Floating 3D Balloons
    createFloatingBalloons() {
        this.balloonsGroup = new THREE.Group();
        const balloonColors = [0xffd700, 0xd90429, 0xfffcf2, 0x1e3a8a, 0xf59e0b, 0x10b981];
        const count = 14;

        this.balloons = [];

        for (let i = 0; i < count; i++) {
            const bGroup = new THREE.Group();

            // Balloon sphere + tapered base
            const ballGeo = new THREE.SphereGeometry(0.7, 24, 24);
            ballGeo.scale(1, 1.25, 1);
            const color = balloonColors[i % balloonColors.length];
            const mat = new THREE.MeshStandardMaterial({
                color: color,
                metalness: 0.6,
                roughness: 0.25,
                clearcoat: 0.5
            });
            const balloonMesh = new THREE.Mesh(ballGeo, mat);
            bGroup.add(balloonMesh);

            // Knot
            const knotGeo = new THREE.ConeGeometry(0.12, 0.15, 12);
            const knot = new THREE.Mesh(knotGeo, mat);
            knot.position.y = -0.9;
            knot.rotation.x = Math.PI;
            bGroup.add(knot);

            // String line
            const lineMat = new THREE.LineBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.6 });
            const linePoints = [];
            for (let k = 0; k <= 10; k++) {
                linePoints.push(new THREE.Vector3(Math.sin(k * 0.5) * 0.05, -0.9 - k * 0.25, 0));
            }
            const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
            const stringLine = new THREE.Line(lineGeo, lineMat);
            bGroup.add(stringLine);

            // Random initial placement on left/right wings
            const side = i % 2 === 0 ? 1 : -1;
            const x = side * (3.2 + Math.random() * 3.5);
            const y = -1.5 + Math.random() * 6.0;
            const z = -2.0 + Math.random() * 4.0;

            bGroup.position.set(x, y, z);
            bGroup.userData = {
                baseX: x,
                baseY: y,
                baseZ: z,
                speedY: 0.8 + Math.random() * 0.8,
                swaySpeed: 1.0 + Math.random() * 1.5,
                phase: Math.random() * Math.PI * 2
            };

            this.balloons.push(bGroup);
            this.balloonsGroup.add(bGroup);
        }

        this.scene.add(this.balloonsGroup);
    }

    // Golden Stardust Particle Galaxy
    createGoldenParticles() {
        const particleCount = 1200;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const scales = new Float32Array(particleCount);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 35;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
            scales[i] = Math.random() * 0.08 + 0.02;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

        // Create glowing circular particle texture
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255, 235, 150, 1)');
        gradient.addColorStop(0.3, 'rgba(255, 200, 50, 0.7)');
        gradient.addColorStop(0.7, 'rgba(255, 160, 0, 0.2)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 64);

        const texture = new THREE.CanvasTexture(canvas);

        const material = new THREE.PointsMaterial({
            size: 0.45,
            map: texture,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.particleSystem = new THREE.Points(geometry, material);
        this.scene.add(this.particleSystem);
    }

    // Smoke particle burst when candle is blown
    spawnSmoke() {
        for (let i = 0; i < 30; i++) {
            const smokeGeo = new THREE.SphereGeometry(0.06 + Math.random() * 0.05, 8, 8);
            const smokeMat = new THREE.MeshBasicMaterial({
                color: 0xcccccc,
                transparent: true,
                opacity: 0.7
            });
            const smokeMesh = new THREE.Mesh(smokeGeo, smokeMat);
            smokeMesh.position.set(
                (Math.random() - 0.5) * 0.1,
                3.6 + Math.random() * 0.1,
                (Math.random() - 0.5) * 0.1
            );
            smokeMesh.userData = {
                vx: (Math.random() - 0.5) * 0.02,
                vy: 0.03 + Math.random() * 0.04,
                vz: (Math.random() - 0.5) * 0.02,
                scaleSpeed: 0.015,
                opacitySpeed: 0.012
            };
            this.cakeGroup.add(smokeMesh);
            this.smokeParticles.push(smokeMesh);
        }
    }

    // Action: Blow Out Birthday Candle!
    blowCandle() {
        if (!this.isCandleLit) return;
        this.isCandleLit = false;

        // Hide flame and light
        if (this.candleFlame) this.candleFlame.visible = false;
        if (this.flameLight) this.flameLight.intensity = 0;

        // Play sounds
        if (window.soundEngine) {
            window.soundEngine.playBlowSound();
            setTimeout(() => window.soundEngine.playApplause(), 300);
        }

        // Spawn smoke
        this.spawnSmoke();

        // Trigger fireworks and confetti explosion
        if (window.fireworksEngine) {
            window.fireworksEngine.massiveCelebration();
        }

        // Trigger celebratory greeting modal / banner
        if (window.app) {
            window.app.onCandleBlown();
        }
    }

    // Relight candle
    relightCandle() {
        this.isCandleLit = true;
        if (this.candleFlame) this.candleFlame.visible = true;
        if (this.flameLight) this.flameLight.intensity = 2.5;
        if (window.soundEngine) window.soundEngine.playChime(1.2);
    }

    bindEvents() {
        window.addEventListener('resize', () => this.onResize());

        window.addEventListener('mousemove', (e) => {
            this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
            this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.mouse.targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
                this.mouse.targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
            }
        });
    }

    onResize() {
        if (!this.camera || !this.renderer) return;
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    setCameraMode(mode) {
        this.cameraMode = mode;
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();
        const time = this.clock.getElapsedTime();

        // Smooth mouse damping
        this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
        this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

        // Camera target positioning based on mode
        let targetCamY = 1.2;
        let targetCamZ = 12.0;
        let targetLookAtY = 0.5;

        if (this.cameraMode === 'cake') {
            targetCamY = -0.5;
            targetCamZ = 8.5;
            targetLookAtY = -1.2;
        } else if (this.cameraMode === 'wishes') {
            targetCamY = 2.5;
            targetCamZ = 14.5;
            targetLookAtY = 1.0;
        }

        this.camera.position.x = this.mouse.x * 1.8;
        this.camera.position.y += (targetCamY - this.mouse.y * 1.2 - this.camera.position.y) * 0.05;
        this.camera.position.z += (targetCamZ - this.camera.position.z) * 0.05;
        this.camera.lookAt(0, targetLookAtY, 0);

        // Animate 3D Golden Emblem
        if (this.emblemGroup) {
            this.emblemGroup.rotation.y = Math.sin(time * 0.6) * 0.35 + this.mouse.x * 0.4;
            this.emblemGroup.rotation.x = Math.cos(time * 0.5) * 0.15 - this.mouse.y * 0.2;
            this.emblemGroup.position.y = 2.2 + Math.sin(time * 1.2) * 0.18;
        }

        // Animate Cake
        if (this.cakeGroup) {
            this.cakeGroup.rotation.y = time * 0.25;
        }

        // Animate Flame Flicker & Light
        if (this.candleFlame && this.isCandleLit) {
            const flicker = Math.sin(time * 18) * 0.12 + Math.cos(time * 26) * 0.08;
            this.candleFlame.scale.set(1 + flicker, 1 + flicker * 1.5, 1 + flicker);
            this.candleFlame.rotation.z = Math.sin(time * 12) * 0.1;
            if (this.flameLight) {
                this.flameLight.intensity = 2.4 + flicker * 1.8;
            }
        }

        // Animate Smoke
        for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
            const s = this.smokeParticles[i];
            s.position.x += s.userData.vx;
            s.position.y += s.userData.vy;
            s.position.z += s.userData.vz;
            s.scale.addScalar(s.userData.scaleSpeed);
            s.material.opacity -= s.userData.opacitySpeed;

            if (s.material.opacity <= 0) {
                this.cakeGroup.remove(s);
                s.geometry.dispose();
                s.material.dispose();
                this.smokeParticles.splice(i, 1);
            }
        }

        // Animate Balloons
        if (this.balloons) {
            this.balloons.forEach((b) => {
                const u = b.userData;
                b.position.y = u.baseY + Math.sin(time * u.swaySpeed + u.phase) * 0.6;
                b.rotation.z = Math.sin(time * u.swaySpeed * 0.8 + u.phase) * 0.12;
                b.rotation.x = Math.cos(time * u.swaySpeed * 0.7 + u.phase) * 0.08;
            });
        }

        // Animate Cosmic Dust Particles
        if (this.particleSystem) {
            this.particleSystem.rotation.y = time * 0.04;
            this.particleSystem.rotation.x = time * 0.02;
        }

        this.renderer.render(this.scene, this.camera);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.birthdayScene = new BirthdayScene();
});
