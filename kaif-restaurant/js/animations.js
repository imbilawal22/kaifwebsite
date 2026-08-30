/* ==========================================================
   KAIF RESTAURANT - ADVANCED MOTION & ANIMATION ENGINE
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initAmbientParticles();
    initCustomCursor();
    initScrollObserver();
    init3DTilt();
    initCounterAnimations();
    initHeroParallax();
});

/* --- 1. Ambient Firefly & Ember Canvas Particles --- */
function initAmbientParticles() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const particleCount = Math.min(45, Math.floor(window.innerWidth / 30));

    class EmberParticle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height + height * 0.2;
            this.size = Math.random() * 2.5 + 0.8;
            this.speedY = Math.random() * 0.6 + 0.2;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.opacity = Math.random() * 0.6 + 0.2;
            this.fadeSpeed = Math.random() * 0.005 + 0.002;
            this.color = Math.random() > 0.3 ? '212, 175, 55' : '245, 158, 11'; // Gold & Amber
        }

        update() {
            this.y -= this.speedY;
            this.x += this.speedX + Math.sin(this.y * 0.01) * 0.3;
            this.opacity -= this.fadeSpeed;

            if (this.y < -10 || this.opacity <= 0) {
                this.reset();
                this.y = height + 10;
            }
        }

        draw() {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
            ctx.shadowColor = `rgba(${this.color}, 0.8)`;
            ctx.shadowBlur = this.size * 6;
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new EmberParticle());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }

    animate();
}

/* --- 2. Custom Cursor Follower Physics --- */
function initCustomCursor() {
    // Only initialize on devices with fine pointer (mouse)
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    const follower = document.createElement('div');
    follower.className = 'custom-cursor-follower';

    document.body.appendChild(cursor);
    document.body.appendChild(follower);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let followerX = mouseX;
    let followerY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    function renderFollower() {
        // Smooth easing interpolation
        followerX += (mouseX - followerX) * 0.18;
        followerY += (mouseY - followerY) * 0.18;
        follower.style.transform = `translate(${followerX}px, ${followerY}px)`;
        requestAnimationFrame(renderFollower);
    }
    renderFollower();

    // Hover interactive elements
    const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .menu-card, .ambience-card, .btn');
    interactiveElements.forEach((el) => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
}

/* --- 3. Scroll Reveal Observer --- */
function initScrollObserver() {
    const revealElements = document.querySelectorAll('.reveal-fade, .reveal-left, .reveal-right, .reveal-scale');
    
    if (!('IntersectionObserver' in window)) {
        // Fallback for older browsers
        revealElements.forEach(el => el.classList.add('is-revealed'));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                obs.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.15
    });

    revealElements.forEach(el => observer.observe(el));
}

/* --- 4. 3D Card Tilt Effect --- */
function init3DTilt() {
    const tiltCards = document.querySelectorAll('.tilt-card');
    
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within card
            const y = e.clientY - rect.top;  // y position within card

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10; // max 10 deg
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    });
}

/* --- 5. Dynamic Numbers Counter Animation --- */
function initCounterAnimations() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    if (!statNumbers.length) return;

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const targetVal = parseInt(target.getAttribute('data-target') || target.innerText, 10);
                const suffix = target.getAttribute('data-suffix') || '';
                
                let current = 0;
                const duration = 1800; // ms
                const increment = targetVal / (duration / 16);

                const updateCount = () => {
                    current += increment;
                    if (current < targetVal) {
                        target.innerText = Math.floor(current) + suffix;
                        requestAnimationFrame(updateCount);
                    } else {
                        target.innerText = targetVal + suffix;
                    }
                };

                updateCount();
                observer.unobserve(target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(num => counterObserver.observe(num));
}

/* --- 6. Hero 3D Parallax Mouse Response --- */
function initHeroParallax() {
    const heroVisual = document.querySelector('.hero-visual');
    const heroDish = document.querySelector('.hero-dish-img');
    const badges = document.querySelectorAll('.floating-badge');

    if (!heroVisual || !heroDish) return;

    heroVisual.addEventListener('mousemove', (e) => {
        const rect = heroVisual.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / 20;
        const y = (e.clientY - rect.top - rect.height / 2) / 20;

        heroDish.style.transform = `translate(${x * 1.5}px, ${y * 1.5}px) rotate(${x * 0.5}deg)`;
        badges.forEach((b, idx) => {
            const factor = (idx + 1) * 1.2;
            b.style.transform = `translate(${-x * factor}px, ${-y * factor}px)`;
        });
    });

    heroVisual.addEventListener('mouseleave', () => {
        heroDish.style.transform = 'translate(0, 0) rotate(0deg)';
        badges.forEach(b => b.style.transform = 'translate(0, 0)');
    });
}
