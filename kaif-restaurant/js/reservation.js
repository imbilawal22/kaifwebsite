/* ==========================================================
   KAIF RESTAURANT - RESERVATION & VIP PASS GENERATOR
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initReservationSystem();
    initQuickViewModal();
    initNewsletter();
});

function initReservationSystem() {
    const reservationForm = document.getElementById('reservation-form');
    const modalBackdrop = document.getElementById('reservation-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const printBtn = document.getElementById('print-ticket-btn');

    if (!reservationForm || !modalBackdrop) return;

    // Set minimum date to today
    const dateInput = document.getElementById('res-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        dateInput.value = today;
    }

    reservationForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Extract form values
        const name = document.getElementById('res-name').value.trim();
        const email = document.getElementById('res-email').value.trim();
        const phone = document.getElementById('res-phone').value.trim();
        const guests = document.getElementById('res-guests').value;
        const date = document.getElementById('res-date').value;
        const time = document.getElementById('res-time').value;
        const zone = document.getElementById('res-zone').value;
        const notes = document.getElementById('res-notes').value.trim();

        if (!name || !email || !phone || !date || !time) {
            alert('Please fill out all required fields to secure your reservation.');
            return;
        }

        // Generate unique VIP Pass ID
        const passId = 'KF-' + Math.floor(100000 + Math.random() * 900000);

        // Format Date nicely
        const formattedDate = new Date(date).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        // Populate Modal VIP Pass Elements
        document.getElementById('pass-id-display').innerText = passId;
        document.getElementById('pass-name-display').innerText = name;
        document.getElementById('pass-guests-display').innerText = `${guests} Connoisseur(s)`;
        document.getElementById('pass-datetime-display').innerText = `${formattedDate} @ ${time}`;
        document.getElementById('pass-zone-display').innerText = zone;

        // Open Modal
        modalBackdrop.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Trigger celebratory sound/animation if active
        triggerConfettiOrFeedback();
    });

    // Close Modal
    function closeModal() {
        modalBackdrop.classList.remove('active');
        document.body.style.overflow = '';
        reservationForm.reset();
    }

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }

    modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
    });

    // Print / Save Pass
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            window.print();
        });
    }
}

function triggerConfettiOrFeedback() {
    console.log('Reservation confirmed with VIP luxury status.');
}

/* --- Quick View Dish Modal System --- */
function initQuickViewModal() {
    const quickViewButtons = document.querySelectorAll('.quick-view-btn');
    const dishModal = document.getElementById('dish-quickview-modal');
    const closeDishBtn = document.getElementById('dish-modal-close-btn');

    if (!dishModal) return;

    quickViewButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const card = btn.closest('.menu-card');
            if (!card) return;

            const title = card.querySelector('.menu-card-title')?.innerText || 'Culinary Delight';
            const price = card.querySelector('.menu-card-price')?.innerText || '$45';
            const desc = card.querySelector('.menu-card-desc')?.innerText || '';
            const imgSrc = card.querySelector('.menu-card-img')?.src || '';
            const badge = card.querySelector('.menu-card-badge')?.innerText || 'Special';

            document.getElementById('dish-modal-title').innerText = title;
            document.getElementById('dish-modal-price').innerText = price;
            document.getElementById('dish-modal-desc').innerText = desc;
            document.getElementById('dish-modal-img').src = imgSrc;
            document.getElementById('dish-modal-badge').innerText = badge;

            dishModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    function closeDishModal() {
        dishModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (closeDishBtn) {
        closeDishBtn.addEventListener('click', closeDishModal);
    }

    dishModal.addEventListener('click', (e) => {
        if (e.target === dishModal) closeDishModal();
    });
}

/* --- VIP Newsletter Submission --- */
function initNewsletter() {
    const form = document.getElementById('newsletter-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        if (!input || !input.value) return;

        const btn = form.querySelector('button');
        const origText = btn.innerHTML;

        btn.innerHTML = '<i class="lucide-check"></i> Subscribed';
        btn.style.background = '#10b981';
        btn.style.color = '#fff';
        input.value = '';

        setTimeout(() => {
            btn.innerHTML = origText;
            btn.style.background = '';
            btn.style.color = '';
        }, 3500);
    });
}
