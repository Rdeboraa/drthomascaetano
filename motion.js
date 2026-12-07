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

const loopMotion = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');

document.querySelectorAll('.loop-track').forEach((track) => {
  const items = Array.from(track.children);
  const copies = items.map((item) => {
    const copy = item.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.dataset.loopCopy = '';
    copy.querySelectorAll('summary').forEach((summary) => {
      summary.tabIndex = -1;
    });
    return copy;
  });

  function configureLoop() {
    track.classList.toggle('is-looping', loopMotion.matches);
    if (!loopMotion.matches) {
      copies.forEach((copy) => copy.remove());
      return;
    }
    track.append(...copies);
    track.style.setProperty('--loop-duration', `${items.length * 11}s`);
  }

  configureLoop();
  loopMotion.addEventListener('change', configureLoop);
});

document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('.review-grid');
  const next = carousel.querySelector('.review-next');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function advance() {
    const step = track.children[1].offsetLeft - track.firstElementChild.offsetLeft;
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    const left = atEnd ? 0 : track.scrollLeft + step;
    track.scrollTo({ left, behavior: reducedMotion.matches || atEnd ? 'instant' : 'smooth' });
  }

  next.hidden = false;
  next.addEventListener('click', advance);
  if (!carousel.hasAttribute('data-autoplay')) return;

  window.setInterval(() => {
    if (document.hidden || reducedMotion.matches || carousel.matches(':hover, :focus-within')) return;
    const bounds = track.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < window.innerHeight) advance();
  }, 6500);
});
