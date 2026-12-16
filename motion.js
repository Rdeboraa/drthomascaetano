if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add('is-revealing');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  document.querySelectorAll('[data-reveal]').forEach((section) => {
    observer.observe(section);
  });
}

document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('.review-grid');
  const next = carousel.querySelector('.review-next:not(.carousel-previous)');
  const previous = carousel.querySelector('.carousel-previous');
  const loop = carousel.hasAttribute('data-loop');
  const cards = Array.from(track.children);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let ready = !loop;
  function cycleWidth() {
    return cards[0].offsetLeft - track.firstElementChild.offsetLeft;
  }

  if (loop) {
    function copies() {
      return cards.map((card) => {
        const duplicate = card.cloneNode(true);
        duplicate.setAttribute('aria-hidden', 'true');
        return duplicate;
      });
    }

    track.prepend(...copies());
    track.append(...copies());
    requestAnimationFrame(() => {
      track.scrollLeft = cycleWidth();
      ready = true;
    });

    let settle;
    track.addEventListener('scroll', () => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        const width = cycleWidth();
        if (!width) return;
        if (track.scrollLeft < width - 2) track.scrollLeft += width;
        if (track.scrollLeft >= width * 2 - 2) track.scrollLeft -= width;
      }, 140);
    });
  }

  function advance(direction = 1) {
    if (!ready) return;
    const step = track.children[1].offsetLeft - track.firstElementChild.offsetLeft;
    const end = track.scrollWidth - track.clientWidth;
    const pageSize = Number(getComputedStyle(track).getPropertyValue('--page-size')) || 1;
    const pageWidth = step * pageSize;
    if (end <= 2 || pageWidth <= 0) return;
    if (loop) {
      const width = cycleWidth();
      if (!width) return;
      const position = ((track.scrollLeft % width) + width) % width;
      const nearestCard = Math.round(position / step);
      const left = width + nearestCard * step + direction * pageWidth;
      track.scrollLeft = width + nearestCard * step;
      track.scrollTo({ left, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      return;
    }
    const pages = Array.from({ length: Math.ceil(end / pageWidth) + 1 }, (_, index) =>
      Math.min(index * pageWidth, end)
    );
    const target = direction > 0
      ? pages.find((position) => position > track.scrollLeft + 2)
      : pages.findLast((position) => position < track.scrollLeft - 2);
    const left = target ?? (direction > 0 ? 0 : end);
    track.scrollTo({ left, behavior: reducedMotion.matches || target === undefined ? 'instant' : 'smooth' });
  }

  next.hidden = false;
  next.addEventListener('click', () => advance());
  if (previous) {
    previous.hidden = false;
    previous.addEventListener('click', () => advance(-1));
  }
  if (!carousel.hasAttribute('data-autoplay')) return;

  window.setInterval(() => {
    if (document.hidden || reducedMotion.matches || carousel.matches(':hover, :focus-within')) return;
    const bounds = track.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < window.innerHeight) advance();
  }, loop ? 11000 : 6500);
});


const bookingDialog = document.querySelector('#booking-dialog');
if (bookingDialog && typeof bookingDialog.showModal === 'function') {
  document.querySelectorAll('[data-booking]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      bookingDialog.showModal();
    });
  });
}
