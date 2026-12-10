/*
 * From Uiverse.io by kamehame-ha - https://uiverse.io/kamehame-ha/chilly-snake-91
 * MIT License, Copyright (c) kamehame-ha (kameHame HA)
 */
const galleryImages = document.querySelectorAll('.project-gallery-item img, .residentCarousel .carousel-item img');

if (galleryImages.length) {
    const viewer = document.createElement('dialog');
    viewer.className = 'project-image-viewer';
    viewer.setAttribute('aria-labelledby', 'project-viewer-caption');
    viewer.innerHTML = `
        <form method="dialog"><button class="project-viewer-close" autofocus></button></form>
        <figure>
            <img class="project-viewer-image" alt="" />
            <figcaption id="project-viewer-caption"></figcaption>
        </figure>
    `;
    document.body.append(viewer);
    const image = viewer.querySelector('img');
    const caption = viewer.querySelector('figcaption');
    const close = viewer.querySelector('button');
    let activeThumbnail;

    function updateViewerText() {
        const common = portfolioTranslations?.projectCommon;
        close.textContent = common?.closeImage || 'Cerrar';
        const text = activeThumbnail?.querySelector('span')?.textContent.trim();
        caption.textContent = text || document.querySelector('.project-detail-hero h1').textContent;
        image.alt = caption.textContent;
    }

    galleryImages.forEach((thumbnail) => {
        const item = thumbnail.closest('.project-gallery-item');
        if (item && !item.querySelector('span') && !thumbnail.alt) {
            thumbnail.alt = document.querySelector('.project-detail-hero h1').textContent;
        }
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.setAttribute('aria-haspopup', 'dialog');
        if (item) {
            trigger.className = item.className;
            trigger.append(...item.childNodes);
            item.replaceWith(trigger);
        } else {
            trigger.className = 'project-gallery-trigger';
            thumbnail.replaceWith(trigger);
            trigger.append(thumbnail);
            thumbnail.alt = document.querySelector('.project-detail-hero h1').textContent;
        }
        trigger.addEventListener('click', () => {
            activeThumbnail = trigger;
            image.src = thumbnail.src;
            updateViewerText();
            const carousel = trigger.closest('.carousel');
            if (carousel && window.bootstrap) bootstrap.Carousel.getInstance(carousel)?.pause();
            viewer.showModal();
            document.body.classList.add('project-viewer-open');
        });
    });

    viewer.addEventListener('click', (event) => {
        if (event.target !== viewer) return;
        const bounds = viewer.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
    });
    viewer.addEventListener('close', () => {
        if (viewer.open) return;
        document.body.classList.remove('project-viewer-open');
        activeThumbnail?.focus({ preventScroll: true });
        const carousel = activeThumbnail?.closest('.carousel');
        if (carousel && window.bootstrap) bootstrap.Carousel.getInstance(carousel)?.cycle();
    });
    document.addEventListener('portfolio:languagechange', updateViewerText);
}
