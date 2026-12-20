const scenes = [
  '.hero__visual',
  '.metric__dots',
  '.ceiling__art',
  '.principle',
  '.steps li',
  '.chart',
  '.contact',
];

export function initScrollEffects(reducedMotion) {
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('in-view');
        observer.unobserve(target);
      }
    },
    { threshold: 0.12 },
  );

  function sync() {
    observer.disconnect();
    if (reducedMotion.matches) return;
    document.querySelectorAll(scenes.join(',')).forEach((scene) => {
      if (!scene.classList.contains('in-view')) observer.observe(scene);
    });
  }

  reducedMotion.addEventListener('change', sync);
  sync();
}
