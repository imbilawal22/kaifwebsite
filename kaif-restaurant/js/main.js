/* ==========================================================
   KAIF RESTAURANT - MAIN APPLICATION SCRIPT
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMobileNav();
    initMenuFilter();
    initAmbientAudioEngine();
    initSmoothScrollSpy();
});

/* --- 1. Sticky Header on Scroll --- */
function initHeaderScroll() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

/* --- 2. Mobile Navigation Toggle --- */
function initMobileNav() {
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mobileNav = document.getElementById('mobile-nav');
    const overlay = document.getElementById('mobile-nav-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    if (!hamburgerBtn || !mobileNav || !overlay) return;

    function toggleMenu() {
        mobileNav.classList.toggle('open');
        overlay.classList.toggle('open');
        document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    }

    hamburgerBtn.addEventListener('click', toggleMenu);
    overlay.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileNav.classList.remove('open');
            overlay.classList.remove('open');
            document.body.style.overflow = '';
        });
    });
}

/* --- 3. Interactive Menu Category Filtering --- */
function initMenuFilter() {
    const filterTabs = document.querySelectorAll('.menu-tab-btn');
    const menuCards = document.querySelectorAll('.menu-card');

    if (!filterTabs.length || !menuCards.length) return;

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const category = tab.getAttribute('data-filter');

            menuCards.forEach(card => {
                const itemCat = card.getAttribute('data-category');

                if (category === 'all' || itemCat === category) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

/* --- 4. Ambient Lounge Music Synthesizer (Web Audio API) --- */
function initAmbientAudioEngine() {
    const audioBtn = document.getElementById('audio-toggle-btn');
    if (!audioBtn) return;

    let audioCtx = null;
    let isPlaying = false;
    let oscillators = [];
    let masterGain = null;

    // Harmonious luxury chill ambient frequencies (Golden Pentatonic C Minor chord)
    const baseFreqs = [130.81, 164.81, 196.00, 246.94, 293.66, 392.00];

    function startAmbience() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioContext();

            masterGain = audioCtx.createGain();
            masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
            masterGain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 3);
            masterGain.connect(audioCtx.destination);

            oscillators = baseFreqs.map((freq, i) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                const panner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;

                osc.type = i % 2 === 0 ? 'sine' : 'triangle';
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

                gain.gain.setValueAtTime(0.12 / baseFreqs.length, audioCtx.currentTime);

                // Subtle LFO modulation for breathing acoustic feeling
                const lfo = audioCtx.createOscillator();
                lfo.frequency.setValueAtTime(0.1 + i * 0.05, audioCtx.currentTime);
                const lfoGain = audioCtx.createGain();
                lfoGain.gain.setValueAtTime(1.5, audioCtx.currentTime);
                lfo.connect(osc.frequency);
                lfo.start();

                osc.connect(gain);
                if (panner) {
                    panner.pan.setValueAtTime((i % 2 === 0 ? -0.4 : 0.4), audioCtx.currentTime);
                    gain.connect(panner);
                    panner.connect(masterGain);
                } else {
                    gain.connect(masterGain);
                }

                osc.start();
                return { osc, lfo };
            });

            isPlaying = true;
            audioBtn.classList.add('playing');
            audioBtn.setAttribute('title', 'Mute Ambient Lounge');
        } catch (e) {
            console.log('Web Audio could not start automatically: ', e);
        }
    }

    function stopAmbience() {
        if (!audioCtx) return;
        masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.5);
        setTimeout(() => {
            oscillators.forEach(o => {
                try {
                    o.osc.stop();
                    o.lfo.stop();
                } catch(err) {}
            });
            audioCtx.close();
            audioCtx = null;
            isPlaying = false;
            audioBtn.classList.remove('playing');
            audioBtn.setAttribute('title', 'Play Ambient Lounge Audio');
        }, 1600);
    }

    audioBtn.addEventListener('click', () => {
        if (!isPlaying) {
            startAmbience();
        } else {
            stopAmbience();
        }
    });
}

/* --- 5. Smooth Scroll Navigation Spy --- */
function initSmoothScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.pageYOffset + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}
