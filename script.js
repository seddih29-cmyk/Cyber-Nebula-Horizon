const canvas = document.getElementById('nebulaCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let themeIndex = 0;
let pulse = 0;
let time = 0;
let stars = [];
let shockwaves = [];

const themes = [
    {
        primary: '#00ff88',
        secondary: '#00d9ff',
        glow: 'rgba(0, 255, 136, 0.35)',
        skyTop: '#030612',
        skyBottom: '#071b1c',
        gridSpeed: 1.4
    },
    {
        primary: '#e879f9',
        secondary: '#38bdf8',
        glow: 'rgba(232, 121, 249, 0.35)',
        skyTop: '#070312',
        skyBottom: '#1c092e',
        gridSpeed: 1.9
    },
    {
        primary: '#ff8800',
        secondary: '#ffd000',
        glow: 'rgba(255, 136, 0, 0.35)',
        skyTop: '#0c0503',
        skyBottom: '#261005',
        gridSpeed: 2.3
    }
];

const mouse = {
    x: null,
    y: null,
    smoothX: 0,
    smoothY: 0
};

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    if (mouse.smoothX === 0 && mouse.smoothY === 0) {
        mouse.smoothX = width / 2;
        mouse.smoothY = height * 0.45;
    }
}
window.addEventListener('resize', resize);
resize();

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

window.addEventListener('mousedown', (e) => {
    themeIndex = (themeIndex + 1) % themes.length;
    pulse = 1;

    shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: Math.max(width, height) * 0.45,
        alpha: 0.9
    });

    stars.forEach(star => {
        const dx = star.x - e.clientX;
        const dy = star.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < 280 && dist > 0) {
            const force = (280 - dist) / 280;
            star.vx += (dx / dist) * force * 10;
            star.vy += (dy / dist) * force * 10;
        }
    });
});

class Star {
    constructor() {
        this.reset(true);
    }

    reset(randomY = false) {
        this.x = Math.random() * width;
        this.y = randomY ? Math.random() * height * 0.72 : Math.random() * height * 0.65;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.25;
        this.size = Math.random() * 2 + 0.6;
        this.twinkleOffset = Math.random() * Math.PI * 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.96;
        this.vy *= 0.96;

        if (mouse.x !== null && mouse.y !== null) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 150 && dist > 0) {
                const pull = (150 - dist) / 150;
                this.x += (dx / dist) * pull * 1.6;
                this.y += (dy / dist) * pull * 1.6;
            }
        }

        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
        if (this.y < -20) this.y = height * 0.72;
        if (this.y > height * 0.75) this.y = 10;
    }

    draw(theme) {
        const alpha = 0.45 + 0.45 * Math.sin(time * 2.5 + this.twinkleOffset);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size + pulse * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = theme.secondary;
        ctx.globalAlpha = Math.min(1, alpha + pulse * 0.3);
        ctx.shadowBlur = 10;
        ctx.shadowColor = theme.primary;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }
}

function initStars() {
    stars = [];
    const count = Math.min(Math.floor((width * height) / 11000), 130);
    for (let i = 0; i < count; i++) {
        stars.push(new Star());
    }
}
initStars();

function drawSkyAndHorizon(theme, horizonY) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(0.62, theme.skyBottom);
    skyGrad.addColorStop(1, '#020308');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // هالة مضيئة خلف قرص الأفق
    const sunX = width / 2 + (mouse.smoothX - width / 2) * 0.08;
    const sunY = horizonY - 10;
    const sunRadius = Math.min(width, height) * (0.14 + pulse * 0.025);

    const aura = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.1, sunX, sunY, sunRadius * 3.2);
    aura.addColorStop(0, theme.glow);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 3.2, 0, Math.PI * 2);
    ctx.fill();

    // قرص الشمس / البوابة المخطط أفقياً
    ctx.save();
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.clip();

    const sunGrad = ctx.createLinearGradient(0, sunY - sunRadius, 0, sunY + sunRadius);
    sunGrad.addColorStop(0, theme.secondary);
    sunGrad.addColorStop(1, theme.primary);
    ctx.fillStyle = sunGrad;
    ctx.fillRect(sunX - sunRadius, sunY - sunRadius, sunRadius * 2, sunRadius * 2);

    // شرائح أفقية داكنة داخل القرص
    ctx.fillStyle = theme.skyBottom;
    for (let i = 1; i <= 5; i++) {
        const sliceY = sunY + (i * sunRadius * 0.16);
        const sliceH = i * 2.2;
        ctx.fillRect(sunX - sunRadius, sliceY, sunRadius * 2, sliceH);
    }
    ctx.restore();

    // خط الأفق المتوهج
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2 + pulse * 2;
    ctx.shadowBlur = 16;
    ctx.shadowColor = theme.primary;
    ctx.stroke();
    ctx.shadowBlur = 0;
}

function drawPerspectiveGrid(theme, horizonY) {
    const bottomHeight = height - horizonY;
    if (bottomHeight <= 0) return;

    const vanishX = width / 2 + (mouse.smoothX - width / 2) * 0.25;
    const speed = theme.gridSpeed + pulse * 4;
    const offset = (time * 45 * speed) % 40;

    ctx.strokeStyle = theme.glow;
    ctx.lineWidth = 1;

    // خطوط أفقية تتسع نحو الأسفل
    const rows = 14;
    for (let i = 0; i < rows; i++) {
        const progress = ((i * 40 + offset) % (rows * 40)) / (rows * 40);
        const y = horizonY + Math.pow(progress, 1.75) * bottomHeight;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }

    // خطوط عمودية تتلاقى عند نقطة التلاشي
    const cols = 18;
    for (let i = -cols; i <= cols; i++) {
        const bottomX = width / 2 + i * (width / cols) * 1.4;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
    }
}

function drawShockwaves(theme) {
    for (let i = shockwaves.length - 1; i >= 0; i--) {
        const w = shockwaves[i];
        w.radius += 12;
        w.alpha -= 0.022;

        if (w.alpha <= 0) {
            shockwaves.splice(i, 1);
            continue;
        }

        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.strokeStyle = theme.secondary;
        ctx.globalAlpha = Math.max(0, w.alpha);
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
}

function animate() {
    time += 0.016;
    const theme = themes[themeIndex];

    const targetX = mouse.x !== null ? mouse.x : width / 2;
    const targetY = mouse.y !== null ? mouse.y : height * 0.45;
    mouse.smoothX += (targetX - mouse.smoothX) * 0.08;
    mouse.smoothY += (targetY - mouse.smoothY) * 0.08;

    const horizonY = height * 0.62 + (mouse.smoothY - height * 0.45) * 0.05;

    drawSkyAndHorizon(theme, horizonY);
    drawPerspectiveGrid(theme, horizonY);

    stars.forEach(star => {
        star.update();
        star.draw(theme);
    });

    drawShockwaves(theme);

    if (pulse > 0) {
        pulse = Math.max(0, pulse - 0.035);
    }

    requestAnimationFrame(animate);
}
animate();
