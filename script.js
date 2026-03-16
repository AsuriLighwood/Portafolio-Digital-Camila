const animatedItems = document.querySelectorAll('.fade-up');
const directions = ['from-left', 'from-right', 'from-bottom', 'from-top'];

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  animatedItems.forEach((item) => item.classList.add('in'));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
    }
  );

  animatedItems.forEach((item, index) => {
    item.classList.add(directions[index % directions.length]);
    item.style.transitionDelay = `${index * 110}ms`;
    observer.observe(item);
  });
}

const carousels = document.querySelectorAll('[data-carousel]');
carousels.forEach((carousel) => {
  const track = carousel.querySelector('.tool-track');
  const dots = carousel.querySelectorAll('[data-carousel-dot]');
  const slides = track ? Array.from(track.querySelectorAll('.tool-chip')) : [];

  if (!track) return;

  const getStep = () => {
    const firstItem = slides[0];
    if (!firstItem) return Math.max(240, Math.floor(track.clientWidth * 0.8));
    const gap = parseFloat(window.getComputedStyle(track).gap || '0') || 0;
    return firstItem.getBoundingClientRect().width + gap;
  };

  const scrollToIndex = (index) => {
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    const slide = slides[clamped];
    if (!slide) return;
    slide.scrollIntoView({ inline: 'center', block: 'nearest' });
  };

  const setActiveDot = (index) => {
    if (dots.length === 0) return;
    dots.forEach((dot, i) => dot.setAttribute('aria-current', i === index ? 'true' : 'false'));
  };

  if (dots.length > 0) {
    setActiveDot(0);
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const index = Number(dot.getAttribute('data-carousel-dot')) || 0;
        scrollToIndex(index);
      });
    });
  }

  track.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    track.scrollBy({ left: dir * getStep() });
  });

  if (dots.length > 0 && slides.length > 0) {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const trackRect = track.getBoundingClientRect();
        const trackCenter = trackRect.left + trackRect.width / 2;
        let bestIndex = 0;
        let bestDistance = Infinity;

        slides.forEach((slide, i) => {
          const rect = slide.getBoundingClientRect();
          const center = rect.left + rect.width / 2;
          const dist = Math.abs(center - trackCenter);
          if (dist < bestDistance) {
            bestDistance = dist;
            bestIndex = i;
          }
        });

        setActiveDot(bestIndex);
      });
    };

    track.addEventListener('scroll', onScroll, { passive: true });
  }
});

document.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof Element)) return;
  const disabledLink = target.closest('a[aria-disabled="true"]');
  if (!disabledLink) return;
  e.preventDefault();
});
