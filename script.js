// Confetti Canvas
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// ===== Browser-Based Camera Blow Detection =====
let videoElement = null;
let cameraStream = null;
let isDetecting = false;
let cameraEnabled = false;
let cameraToggleBtn = null;
let lastBlowTime = 0;
const BLOW_COOLDOWN = 1500; // 1.5 seconds between blows
let previousFrameData = null;
let motionThreshold = 15; // Motion sensitivity

async function initCamera() {
    if (!cameraEnabled) {
        console.log('📷 Camera is disabled by user');
        updateStatusIndicator(false, 'Camera is OFF');
        return;
    }
    
    try {
        console.log('📷 Requesting camera access...');
        updateStatusIndicator(false, 'Requesting camera access...');
        
        cameraStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'user',
                width: { ideal: 640 },
                height: { ideal: 480 }
            }
        });
        
        // Create hidden video element
        videoElement = document.createElement('video');
        videoElement.srcObject = cameraStream;
        videoElement.autoplay = true;
        videoElement.playsInline = true;
        videoElement.style.display = 'none';
        document.body.appendChild(videoElement);
        
        videoElement.onloadedmetadata = () => {
            isDetecting = true;
            console.log('✅ Camera connected! Blow detection active!');
            updateStatusIndicator(true, '🌬️ Blow at the camera to blow candles!');
            startBlowDetection();
        };
        
    } catch (error) {
        console.error('Camera access denied or unavailable:', error);
        updateStatusIndicator(false, 'Camera access denied - Click camera button to try again');
        isDetecting = false;
    }
}

function startBlowDetection() {
    if (!isDetecting || !videoElement) return;
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    function detectMotion() {
        if (!isDetecting || !videoElement.videoWidth) {
            requestAnimationFrame(detectMotion);
            return;
        }
        
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
        
        // Draw current frame
        ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
        
        // Get pixel data from center region (face/mouth area)
        const centerX = Math.floor(canvas.width * 0.35);
        const centerY = Math.floor(canvas.height * 0.4);
        const regionWidth = Math.floor(canvas.width * 0.3);
        const regionHeight = Math.floor(canvas.height * 0.3);
        
        const currentFrame = ctx.getImageData(centerX, centerY, regionWidth, regionHeight);
        
        if (previousFrameData) {
            // Calculate motion by comparing frames
            let motionPixels = 0;
            let totalMotion = 0;
            
            for (let i = 0; i < currentFrame.data.length; i += 4) {
                const rDiff = Math.abs(currentFrame.data[i] - previousFrameData.data[i]);
                const gDiff = Math.abs(currentFrame.data[i + 1] - previousFrameData.data[i + 1]);
                const bDiff = Math.abs(currentFrame.data[i + 2] - previousFrameData.data[i + 2]);
                
                const avgDiff = (rDiff + gDiff + bDiff) / 3;
                totalMotion += avgDiff;
                
                if (avgDiff > motionThreshold) {
                    motionPixels++;
                }
            }
            
            const motionPercentage = (motionPixels / (currentFrame.data.length / 4)) * 100;
            const avgMotion = totalMotion / (currentFrame.data.length / 4);
            
            // Detect blow: significant motion in face region
            const now = Date.now();
            if (motionPercentage > 20 && avgMotion > 10 && now - lastBlowTime > BLOW_COOLDOWN) {
                console.log('🌬️ BLOW DETECTED!', { motion: motionPercentage.toFixed(1) + '%', avgMotion: avgMotion.toFixed(1) });
                handleBlowDetection();
                lastBlowTime = now;
            }
        }
        
        previousFrameData = currentFrame;
        requestAnimationFrame(detectMotion);
    }
    
    detectMotion();
}

function toggleCamera() {
    cameraEnabled = !cameraEnabled;
    if (cameraToggleBtn) {
        cameraToggleBtn.classList.toggle('disabled', !cameraEnabled);
        cameraToggleBtn.textContent = cameraEnabled ? '📷 Camera ON' : '📷 Camera OFF';
        cameraToggleBtn.setAttribute('aria-pressed', cameraEnabled ? 'true' : 'false');
    }
    
    if (cameraEnabled) {
        console.log('📷 Camera turned ON');
        updateStatusIndicator(false, 'Connecting camera...');
        initCamera();
    } else {
        console.log('📷 Camera turned OFF');
        updateStatusIndicator(false, 'Camera is OFF');
        isDetecting = false;
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }
        if (videoElement) {
            videoElement.remove();
            videoElement = null;
        }
        previousFrameData = null;
    }
}

function updateStatusIndicator(connected, text) {
    const indicator = document.getElementById('status-indicator');
    const dot = indicator.querySelector('.status-dot');
    const statusText = document.getElementById('status-text');
    
    if (connected) {
        dot.classList.add('connected');
        dot.classList.remove('disconnected');
    } else {
        dot.classList.remove('connected');
        dot.classList.add('disconnected');
    }
    
    statusText.textContent = text;
}

function handleBlowDetection() {
    // Auto-blow the next unblown candle
    const candles = document.querySelectorAll('.candle');
    
    for (let i = 0; i < candles.length; i++) {
        if (candles[i].dataset.blown !== 'true') {
            blowOutCandle(i);
            break;
        }
    }
}

// Confetti Canvas
class Confetti {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height - canvas.height;
        this.size = Math.random() * 8 + 4;
        this.speedX = Math.random() * 4 - 2;
        this.speedY = Math.random() * 3 + 2;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
        
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;
        this.speedY += 0.1; // gravity

        if (this.y > canvas.height) {
            this.reset();
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

const confettiPieces = Array.from({ length: 80 }, () => new Confetti());

function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiPieces.forEach(piece => {
        piece.update();
        piece.draw();
    });
    requestAnimationFrame(animateConfetti);
}

animateConfetti();

// Create stars
function createStars() {
    const starsContainer = document.querySelector('.stars');
    for (let i = 0; i < 50; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.width = Math.random() * 3 + 'px';
        star.style.height = star.style.width;
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 3 + 's';
        star.style.animationDuration = (Math.random() * 2 + 3) + 's';
        starsContainer.appendChild(star);
    }
}

createStars();

// Floating emojis positioning
function positionEmojis() {
    const emojis = document.querySelectorAll('.emoji');
    emojis.forEach((emoji, index) => {
        emoji.style.left = Math.random() * 90 + '%';
        emoji.style.bottom = Math.random() * -200 + 'px';
        emoji.style.animationDuration = (Math.random() * 4 + 6) + 's';
        emoji.style.animationDelay = Math.random() * 2 + 's';
    });
}

positionEmojis();

// Create sparkles on click
function createSparkles(x, y) {
    const sparklesContainer = document.querySelector('.sparkles');
    const sparkleCount = 20;

    for (let i = 0; i < sparkleCount; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = x + 'px';
        sparkle.style.top = y + 'px';

        const angle = (i / sparkleCount) * Math.PI * 2;
        const distance = Math.random() * 150 + 50;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;

        sparkle.style.setProperty('--tx', tx + 'px');
        sparkle.style.setProperty('--ty', ty + 'px');

        sparklesContainer.appendChild(sparkle);

        setTimeout(() => sparkle.remove(), 2000);
    }
}

// Wish button interaction
const wishBtn = document.getElementById('wishBtn');
let clickCount = 0;

wishBtn.addEventListener('click', function() {
    clickCount++;
    
    // Create sparkles around button
    const rect = wishBtn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    createSparkles(x, y);
    
    // Trigger confetti burst
    burstConfetti();
    
    // Show celebration message
    showCelebration(clickCount);
    
    // Add random shake
    document.body.style.animation = 'none';
    setTimeout(() => {
        document.body.style.animation = 'shake 0.5s ease-in-out';
    }, 10);
});

function burstConfetti() {
    // Add extra confetti burst
    for (let i = 0; i < 30; i++) {
        const piece = new Confetti();
        piece.y = canvas.height / 2;
        piece.x = canvas.width / 2;
        piece.speedX = (Math.random() - 0.5) * 8;
        piece.speedY = (Math.random() - 0.5) * 8 - 4;
        confettiPieces.push(piece);
    }
}

// Celebration messages
const celebrationMessages = [
    '🎉 Woohoo! 🎉',
    '🎊 Yay! 🎊',
    '🎈 Amazing! 🎈',
    '⭐ Fantastic! ⭐',
    '🎂 Delicious! 🎂',
    '🎁 Keep celebrating! 🎁',
    '✨ You rock! ✨',
    '🌟 Keep the party going! 🌟',
];

function showCelebration(count) {
    const message = document.createElement('div');
    message.textContent = celebrationMessages[count % celebrationMessages.length];
    message.style.cssText = `
        position: fixed;
        font-size: 2rem;
        font-weight: bold;
        z-index: 1000;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        animation: popUp 1s ease-out forwards;
        pointer-events: none;
    `;
    document.body.appendChild(message);
    
    setTimeout(() => message.remove(), 1000);
}

// Add shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    @keyframes popUp {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -200%) scale(1);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Handle window resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        wishBtn.click();
    }
});

// Auto-trigger celebration on page load with massive confetti blast
window.addEventListener('load', () => {
    setTimeout(() => {
        massiveConfettiBurst();
        showCelebration(0);
    }, 800);
});

// Massive confetti burst for page load
function massiveConfettiBurst() {
    for (let i = 0; i < 100; i++) {
        const piece = new Confetti();
        piece.y = canvas.height / 3;
        piece.x = canvas.width / 2 + (Math.random() - 0.5) * 200;
        piece.speedX = (Math.random() - 0.5) * 12;
        piece.speedY = Math.random() * -8 - 3; // Initial upward velocity
        confettiPieces.push(piece);
    }
}

// Candle blow out functionality
function setupCandleInteraction() {
    const candles = document.querySelectorAll('.candle');
    const flames = document.querySelectorAll('.flame');
    
    candles.forEach((candle, index) => {
        candle.style.cursor = 'pointer';
        candle.addEventListener('click', (e) => {
            e.stopPropagation();
            blowOutCandle(index);
        });
    });
}

let candlesBlownOut = 0;

function blowOutCandle(index) {
    const candles = document.querySelectorAll('.candle');
    const flame = candles[index].querySelector('.flame');
    
    if (flame && candles[index].dataset.blown !== 'true') {
        // Mark candle as blown
        candles[index].dataset.blown = 'true';
        
        // Create wind effect particles
        createWindEffect(candles[index]);
        
        // Fade out flame
        flame.style.animation = 'none';
        flame.style.opacity = '0';
        flame.style.transform = 'rotate(45deg) translateY(-30px) scaleY(0)';
        flame.style.transition = 'all 0.4s ease-out';
        
        // Disable further clicks
        candles[index].style.cursor = 'default';
        
        candlesBlownOut++;
        
        // Show celebration
        showCelebration(candlesBlownOut + 10);
        
        // Burst confetti when all candles blown
        if (candlesBlownOut === 3) {
            setTimeout(() => {
                burstConfetti();
                showCelebration(20);
            }, 300);
        }
    }
}

// Create wind/blow effect
function createWindEffect(candle) {
    const rect = candle.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Create wind particles
    for (let i = 0; i < 15; i++) {
        const windParticle = document.createElement('div');
        windParticle.style.cssText = `
            position: fixed;
            left: ${centerX}px;
            top: ${centerY}px;
            width: 6px;
            height: 6px;
            background: rgba(255, 255, 255, 0.7);
            border-radius: 50%;
            pointer-events: none;
            animation: windBlow 0.8s ease-out forwards;
        `;
        
        const angle = (i / 15) * Math.PI * 2;
        const distance = Math.random() * 100 + 50;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance - 30;
        
        windParticle.style.setProperty('--windX', x + 'px');
        windParticle.style.setProperty('--windY', y + 'px');
        
        document.body.appendChild(windParticle);
        setTimeout(() => windParticle.remove(), 800);
    }
}

// Add wind blow animation style
const windStyle = document.createElement('style');
windStyle.textContent = `
    @keyframes windBlow {
        0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
        }
        100% {
            transform: translate(var(--windX), var(--windY)) scale(0);
            opacity: 0;
        }
    }
`;
document.head.appendChild(windStyle);

// Initialize candle interaction
setupCandleInteraction();

// Mouse tracking - create sparkles on mouse move (occasional)
let sparkleChance = 0;
document.addEventListener('mousemove', (e) => {
    sparkleChance++;
    if (sparkleChance > 50) {
        if (Math.random() > 0.95) {
            createSparkles(e.clientX, e.clientY);
        }
        sparkleChance = 0;
    }
});

// Add particles on scroll
window.addEventListener('scroll', () => {
    burstConfetti();
});

// Double-click anywhere for extra celebration
document.addEventListener('dblclick', (e) => {
    if (e.target !== wishBtn) {
        createSparkles(e.clientX, e.clientY);
        burstConfetti();
        showCelebration(Math.floor(Math.random() * celebrationMessages.length));
    }
});

console.log('🎉 Happy Birthday! 🎉');
console.log('Click the button, press Space, or double-click anywhere for more fun!');
console.log('🎥 Attempting to connect to face detection system...');

// Setup camera toggle button
// Setup camera toggle button
cameraToggleBtn = document.getElementById('camera-toggle');
if (cameraToggleBtn) {
    cameraToggleBtn.textContent = '📷 Enable Camera';
    cameraToggleBtn.setAttribute('aria-pressed', 'false');
    cameraToggleBtn.classList.add('disabled');
    cameraToggleBtn.addEventListener('click', toggleCamera);
}

// User needs to click to enable camera (browser security requirement)
console.log('📷 Click the camera button to enable blow detection!');
updateStatusIndicator(false, 'Click camera button to enable blow detection');