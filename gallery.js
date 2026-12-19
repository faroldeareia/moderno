document.addEventListener('DOMContentLoaded', () => {
    const galleryCards = document.querySelectorAll('.gallery-card');
    const modal = document.getElementById('gallery-lightbox');

    if (galleryCards.length === 0 || !modal) return;

    const modalImg = document.getElementById('lightbox-image');
    const modalCaption = document.getElementById('lightbox-caption');
    const closeBtn = modal.querySelector('.lightbox-close');
    const prevBtn = modal.querySelector('.lightbox-nav.prev');
    const nextBtn = modal.querySelector('.lightbox-nav.next');

    const galleryData = [];
    let currentIndex = 0;

    galleryCards.forEach((card, index) => {
        const isLocked = card.dataset.locked === 'true' || !card.dataset.src;

        galleryData.push({
            src: card.dataset.src || '',
            caption: card.dataset.caption || '',
            locked: isLocked
        });

        if (isLocked) {
            card.setAttribute('aria-disabled', 'true');
        }

        card.addEventListener('click', (e) => {
            e.preventDefault();
            if (galleryData[index].locked) return;
            openModal(index);
        });
    });

    function openModal(index) {
        if (index < 0 || index >= galleryData.length) return;
        const data = galleryData[index];
        if (data.locked || !data.src) return;

        currentIndex = index;
        modalImg.src = data.src;
        modalCaption.textContent = data.caption;
        modal.style.display = 'block';
        updateNavButtons();
    }

    function closeModal() {
        modal.style.display = 'none';
        modalImg.src = '';
    }

    function showNext() {
        for (let i = currentIndex + 1; i < galleryData.length; i++) {
            if (!galleryData[i].locked && galleryData[i].src) {
                openModal(i);
                return;
            }
        }
    }

    function showPrev() {
        for (let i = currentIndex - 1; i >= 0; i--) {
            if (!galleryData[i].locked && galleryData[i].src) {
                openModal(i);
                return;
            }
        }
    }

    function updateNavButtons() {
        const hasPrev = galleryData.slice(0, currentIndex).some((item) => !item.locked && item.src);
        const hasNext = galleryData.slice(currentIndex + 1).some((item) => !item.locked && item.src);

        prevBtn.classList.toggle('disabled', !hasPrev);
        nextBtn.classList.toggle('disabled', !hasNext);
    }

    closeBtn.addEventListener('click', closeModal);
    nextBtn.addEventListener('click', showNext);
    prevBtn.addEventListener('click', showPrev);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (modal.style.display !== 'block') return;
        if (e.key === 'Escape') closeModal();
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'ArrowLeft') showPrev();
    });
});
