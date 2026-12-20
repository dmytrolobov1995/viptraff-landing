const svgNS = 'http://www.w3.org/2000/svg';
const travelTime = 520;
const cracks = [
  'M248 0 241 9 243 14 230 26 233 34 219 46 224 53 215 64',
  'M230 26 216 23 210 17 196 15 187 0 M233 34 249 38 255 47 274 52 282 64',
  'M219 46 202 45 196 52 183 54 171 64 M241 9 258 13 264 10 283 16 300 12',
  'M0 38 21 31 28 34 42 26 37 15 47 0 M42 26 56 30 67 23 82 21 96 7 112 0',
  'M28 34 34 43 49 48 53 60 62 64 M56 30 63 44 78 50 86 64',
];

function addVeins(link) {
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 300 64');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('glass-veins');
  const paths = cracks.map((shape) => {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', shape);
    path.setAttribute('pathLength', '1');
    path.style.transitionDelay = svg.childElementCount * 12 + 'ms';
    svg.append(path);
    return path;
  });
  link.prepend(svg);
  return paths;
}

// Adjacent triangles share vertices, so their edges fit before the impact.
function triangles(columns) {
  const rows = [0, 1, 2].map((row) =>
    Array.from({ length: columns + 1 }, (_, i) => [
      (i + (i && i < columns ? Math.random() * 0.7 - 0.35 : 0)) / columns,
      row === 1 ? 0.28 + Math.random() * 0.44 : row / 2,
    ]),
  );
  const pieces = [];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < columns; i++) {
      const a = rows[row][i],
        b = rows[row][i + 1];
      const c = rows[row + 1][i],
        d = rows[row + 1][i + 1];
      if (Math.random() < 0.5) pieces.push([a, b, c], [b, c, d]);
      else pieces.push([a, b, d], [a, c, d]);
    }
  }
  return pieces;
}

function burst(link, event) {
  const { left, top, width, height } = link.getBoundingClientRect();
  const impactX = event.detail ? event.clientX - left : width * 0.75;
  const impactY = event.detail ? event.clientY - top : height / 2;
  const small = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const layer = document.createElement('div');
  layer.className = 'glass-burst';
  layer.setAttribute('aria-hidden', 'true');
  const surface = document.createElement('div');
  surface.className = 'button glass-shard';
  Object.assign(surface.style, {
    left: left + 'px',
    top: top + 'px',
    width: width + 'px',
    height: height + 'px',
  });
  for (const span of link.querySelectorAll('span')) surface.append(span.cloneNode(true));

  for (const points of triangles(small ? 3 : 5)) {
    const shard = surface.cloneNode(true);
    const x = (points.reduce((sum, point) => sum + point[0], 0) * width) / 3;
    const y = (points.reduce((sum, point) => sum + point[1], 0) * height) / 3;
    const dx = (x - impactX) * 0.6 + (Math.random() - 0.5) * 55;
    const dy = (y - impactY) * 2.8 - 36 - Math.random() * 55;
    const spin = Math.random() * 230 - 115;
    const polygon = points.map(([u, v]) => u * 100 + '% ' + v * 100 + '%');
    shard.style.clipPath = 'polygon(' + polygon.join(',') + ')';
    shard.style.transformOrigin = x + 'px ' + y + 'px';
    shard.style.setProperty('--shine', spin + 'deg');
    layer.append(shard);
    // Sample the ballistic path once. The compositor handles the actual flight.
    const frames = Array.from({ length: 7 }, (_, i) => {
      const t = i / 6;
      const fall = dy * t + 165 * t * t;
      return {
        transform:
          'translate(' +
          dx * t +
          'px,' +
          fall +
          'px) rotate(' +
          spin * t +
          'deg) rotateY(' +
          spin * 2 * t +
          'deg)',
        opacity: Math.min(1, (1 - t) * 2),
      };
    });
    shard.animate(frames, { duration: travelTime - 100, fill: 'both' });
  }
  document.body.append(layer);
  link.classList.add('is-breaking');
  return layer;
}

export function initGlass(reducedMotion) {
  if (!Element.prototype.animate || !('IntersectionObserver' in window)) return;
  const visible = new Set();
  const paths = new Map();
  const stages = new Map();
  let frame = 0;
  let pending;

  function draw() {
    frame = 0;
    const height = window.innerHeight;
    const remaining = document.documentElement.scrollHeight - height - window.scrollY;
    const positions = [...visible].map((link) => [link, link.getBoundingClientRect().top]);
    for (const [link, top] of positions) {
      if (link === pending?.link) continue;
      // The first button starts intact. The last one reaches full stress at the footer.
      const progress = link.closest('.contact')
        ? (height - top) / Math.max(1, height - top + remaining)
        : window.scrollY / Math.max(1, window.scrollY + top);
      const amount = Math.round(Math.min(1, Math.max(0, progress)) * cracks.length);
      if (stages.get(link) === amount) continue;
      stages.set(link, amount);
      paths.get(link).forEach((path, i) => {
        path.style.strokeDashoffset = i < amount ? 0 : 1;
      });
    }
  }

  function schedule() {
    if (!frame && visible.size && !reducedMotion.matches) frame = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    schedule();
  });

  function clear() {
    if (!pending) return;
    clearTimeout(pending.impact);
    clearTimeout(pending.navigate);
    pending.layer?.remove();
    pending.link.classList.remove('is-breaking');
    stages.delete(pending.link);
    pending = null;
    schedule();
  }

  function activate(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      reducedMotion.matches
    )
      return;
    const link = event.currentTarget;
    event.preventDefault();
    if (pending) return;
    pending = { link };
    paths.get(link).forEach((path) => {
      path.style.strokeDashoffset = 0;
    });
    pending.navigate = setTimeout(() => {
      clear();
      window.location.assign(link.href);
    }, travelTime);
    pending.impact = setTimeout(() => {
      pending.layer = burst(link, event);
    }, 100);
  }

  for (const link of document.querySelectorAll('a.button')) {
    paths.set(link, addVeins(link));
    observer.observe(link);
    link.addEventListener('click', activate);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', schedule);
  reducedMotion.addEventListener('change', schedule);
}
