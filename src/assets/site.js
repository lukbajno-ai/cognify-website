const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const menu = $('.menu'),
  nav = $('nav');
function toggleMenu(show) {
  menu.setAttribute('aria-expanded', show);
  nav.classList.toggle('open', show);
  menu.querySelector('path').setAttribute('d', show ? 'M5 5l14 14M19 5 5 19' : 'M3 8h18M3 16h18');
}
menu.onclick = () => {
  toggleMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) nav.querySelector('a').focus({ preventScroll: true });
};
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const current = document.body.dataset.page;
const languages = $('.lang');
document.addEventListener('click', (e) => {
  if (!languages.contains(e.target)) languages.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  }
});
if (location.protocol !== 'file:') {
  for (const a of all('a[href]'))
    if (a.origin === location.origin && a.pathname.endsWith('/index.html'))
      a.pathname = a.pathname.slice(0, -10);
}
if (current === 'home') {
  const legacy = () => {
    const slug = new URLSearchParams(location.search).get('s') || location.hash.slice(1);
    if (['solutions', 'process', 'stack', 'case', 'contact', 'kariera'].includes(slug))
      location.replace($('nav a[href*="' + slug + '/"]').href);
  };
  legacy();
  addEventListener('hashchange', legacy);
}
const form = $('#napisz');
if (form) {
  const project = { andrzej: 'Andrzej', taskpilot: 'TaskPilot', socialboost: 'SocialBoost' }[
    new URLSearchParams(location.search).get('projekt')
  ];
  if (typeof project === 'string')
    form.elements.message.value = 'Interesuje mnie projekt ' + project + '. ';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const draft = [
      data.get('message'),
      '',
      [data.get('name'), data.get('company'), data.get('email'), data.get('phone')]
        .filter(Boolean)
        .join('\n'),
      '',
      'Wyrażam zgodę na przetwarzanie moich danych przez Cognify Sp. z o.o. w celu kontaktu w sprawie zapytania.',
    ].join('\n');
    location.href =
      'mailto:kontakt@cognify.pl?subject=' +
      encodeURIComponent('Rozmowa o wdrożeniu AI') +
      '&body=' +
      encodeURIComponent(draft);
  });
}
if ($('.example')) {
  const examples = all('.example'),
    buttons = all('.tabs button'),
    desc = $('#przyklady .explain');
  const texts = [
    desc.innerHTML,
    '<strong>AI odczytuje fakturę i porównuje kwotę z limitem.</strong> Kierownik sprawdza dokument i decyduje o płatności.',
    '<strong>AI zestawia dane z CRM i wskazuje zaległości.</strong> Ty ustalasz kolejność pracy zespołu.',
  ];
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        buttons.forEach((el, j) => {
          el.setAttribute('aria-pressed', j === i);
          examples[j].hidden = j !== i;
        });
        desc.innerHTML = texts[i];
        $('.scene').style.setProperty('--glow', ['#5351b3', '#226c85', '#8e386c'][i]);
      }),
  );
}
// Ruch kursora nie wpływa na układ ani na przewijanie dotykowe.
const pointer = matchMedia(
  '(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
);
for (const surface of all('.hero,.proj')) {
  const target = surface.querySelector('.art') ?? surface;
  surface.addEventListener('pointermove', (e) => {
    if (!pointer.matches || e.pointerType !== 'mouse') return;
    const box = surface.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5,
      y = (e.clientY - box.top) / box.height - 0.5;
    target.style.setProperty('--x', x);
    target.style.setProperty('--y', y);
  });
  const reset = () => {
    target.style.removeProperty('--x');
    target.style.removeProperty('--y');
  };
  surface.addEventListener('pointerleave', reset);
  pointer.addEventListener('change', reset);
}
let separation = 0;
if ($('.art')) {
  const art = $('.art'),
    canvas = art.querySelector('canvas'),
    ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let loop = 0,
    visible = false;
  function coord(t, u, v) {
    const c = Math.cos(t),
      s = Math.sin(t),
      d = Math.sin(2 * t),
      e = Math.cos(2 * t),
      a = 3 * t + 0.57;
    const f = Math.cos(a) * u + Math.sin(a) * v,
      g = Math.cos(a) * v - Math.sin(a) * u;
    const dx = 1280 * c,
      dy = -710 * e - 67 * c - 50 * d,
      w = (151 + 40 * c + 23 * d) / Math.hypot(dx, dy);
    return [
      (1280 * s + f * w * dy + g * 60 + 1800) / 2,
      (-355 * d - 67 * s + 25 * e - f * w * dx + g * 40 + 675) / 2,
    ];
  }
  function strands(ms) {
    if (!separation) return;
    const gradient = ctx.createLinearGradient(150, 0, 1650, 0);
    gradient.addColorStop(0, '#2fd9ff');
    gradient.addColorStop(0.52, '#a294ff');
    gradient.addColorStop(1, '#ff77bf');
    ctx.strokeStyle = gradient;
    for (let i = 0; i < 42; i++) {
      const n = i / 41 - 0.5;
      const wave = Math.sin(i * 0.15 + ms / 1900);
      const start = 338 + 455 * n;
      const split = n * separation * 450;
      ctx.globalAlpha = separation * (0.14 + 0.15 * Math.cos(n * 4));
      ctx.lineWidth = i % 7 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(-10, start);
      ctx.bezierCurveTo(445, start + 190 * wave, 636, 325 + split - wave * 64, 900, 330 + split);
      ctx.bezierCurveTo(
        1164,
        335 + split + wave * 64,
        1355,
        675 - start - 190 * wave,
        1810,
        675 - start,
      );
      ctx.stroke();
    }
  }
  function frame(ms) {
    ctx.clearRect(0, 0, 1800, 675);
    ctx.globalCompositeOperation = 'lighter';
    strands(ms);
    for (let j = 0; j < 42; j++) {
      const t = j * 2.39996 + ms * (0.00032 + 0.000055 * (j % 4)),
        u = 0.81 * Math.cos(j * 46.56),
        v = [0, 0.78, -0.66][j % 3];
      const [x, y] = coord(t, u, v),
        [x0, y0] = coord(t - 0.095, u, v);
      ctx.globalAlpha =
        (1 - separation) *
        (0.28 + 0.7 * Math.pow(Math.sin(j + ms * 0.001), 4)) *
        (Math.cos(t) < 0 ? 0.4 : 1);
      const color = x < 800 ? '113,203,255' : x > 1200 ? '255,175,219' : '188,167,255';
      const line = ctx.createLinearGradient(x0, y0, x, y);
      line.addColorStop(0, 'rgba(' + color + ',0)');
      line.addColorStop(1, 'rgba(' + color + ',.92)');
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = line;
      ctx.beginPath();
      for (let k = 0; k <= 7; k++) ctx.lineTo(...coord(t - 0.095 * (1 - k / 7), u, v));
      ctx.stroke();
      const spot = ctx.createRadialGradient(x, y, 0, x, y, 13);
      spot.addColorStop(0, 'white');
      spot.addColorStop(0.15, 'rgba(' + color + ',.83)');
      spot.addColorStop(1, 'rgba(' + color + ',0)');
      ctx.fillStyle = spot;
      ctx.fillRect(x - 13, y - 13, 26, 26);
    }
    loop = requestAnimationFrame(frame);
  }
  function play() {
    cancelAnimationFrame(loop);
    if (visible && !reduce.matches && !document.hidden) loop = requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, 1800, 675);
  }
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    play();
  }).observe(art);
  reduce.addEventListener('change', play);
  document.addEventListener('visibilitychange', play);
}

// One scroll clock for the active page. All distances are native scroll offsets.
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)'),
    tall = matchMedia('(min-height: 600px)');
  const small = matchMedia('(max-width:760px)');
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, v) => {
    const u = clamp((v - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  const { cos, sin, PI } = Math,
    tau = 2 * PI;
  const color = (h, l, a) => 'hsla(' + h + ',97%,' + l + '%,' + a + ')';
  function begin(canvas, cx, cy, h, r) {
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.save();
    c.translate(cx, cy);
    const bg = c.createRadialGradient(0, 0, 0, 0, 0, r);
    bg.addColorStop(0, color(h, 53, 0.26));
    bg.addColorStop(1, color(h, 40, 0));
    c.fillStyle = bg;
    c.fillRect(-cx, -cy, 2 * cx, 2 * cy);
    c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(-r * 0.64, -r * 0.54, r * 0.64, r * 0.54);
    g.addColorStop(0, color(h - 28, 67, 0.94));
    g.addColorStop(0.45, color(h, 57, 0.44));
    g.addColorStop(1, color(h + 31, 76, 0.94));
    c.strokeStyle = g;
    return c;
  }
  function sculpture(canvas, i, p) {
    const team = i === 3;
    const c = begin(canvas, 420, team ? 350 : 259, [206, 264, 324, 245][i], team ? 347 : 267);
    c.rotate([-0.28, -0.43, 0.32, -0.34][i] + p * [0.21, -0.18, 0.44, 0.28][i]);
    for (let n = 0; n < 94; n++) {
      const u = n / 93,
        t = u * tau;
      c.beginPath();
      if (!i) {
        c.ellipse(
          32 * sin(t + 2.6 * p),
          248 * (u - 0.5),
          186 + 34 * cos(t - 2.7 * p),
          64 + 10 * cos(t + 1.6 * p),
          0.1 * p * sin(t),
          0,
          tau,
        );
      }
      if (i === 1) {
        c.save();
        c.translate((u - 0.5) * (190 - 60 * p), (u - 0.5) * 140);
        c.rotate((u - 0.5) * (1.48 + 1.1 * p));
        c.roundRect(-130, -119, 260, 238, 32);
        c.restore();
      }
      if (i === 2) {
        c.ellipse(
          cos(t) * 75,
          sin(t) * 75,
          148,
          65 + 16 * p * sin(t * 3),
          t * 1.5 + 1.7 * p,
          0,
          tau,
        );
      }
      if (team) {
        c.ellipse(
          141 * cos(t + 1.5 * p),
          88 * sin(2 * t + 1.3 * p),
          173,
          78 + 37 * sin(t * 3),
          t + p,
          0,
          tau,
        );
      }
      c.lineWidth = n % 15 === 0 ? 2.45 : 1.55;
      c.globalAlpha = 0.53 + 0.36 * cos(2 * t + p * 2);
      c.stroke();
    }
    c.restore();
  }
  // Sample the same number of points on each contour so its path can be
  // interpolated continuously between successive chapters, in both directions.
  const quality = current === 'stack';
  const hues = quality ? [265, 196, 320, 228] : [204, 264, 320, 186];
  const N = 92,
    M = 72;
  function mesh(shape) {
    const pts = new Float32Array(N * M * 2);
    for (let j = 0, k = 0; j < N; j++) {
      const u = j / (N - 1),
        t = tau * u;
      let a,
        b,
        dx,
        dy,
        rz,
        scaleY = 1,
        power = 1;
      if (quality) {
        const offset = [175, 166 + 43 * cos(4 * t), 120, 145][shape];
        dx = offset * cos(t);
        dy = offset * sin(t);
        a = [124, 97, 163, 134][shape];
        b = 27 + 68 * (0.5 + 0.5 * sin(t * (shape + 2)));
        rz = t * (1 + shape * 0.5);
      } else if (!shape) {
        dx = 0;
        dy = (u - 0.5) * 337 + 27 * (Math.floor(u * 2.999) - 1);
        rz = PI * 0.25 + 0.13 * cos(t);
        scaleY = 0.48;
        a = b = 212;
        power = 0.21;
      } else if (shape === 1) {
        a = 299;
        b = 76 + 26 * cos(5 * t);
        rz = t * 0.5 + 0.4;
        dx = 28 * sin(t * 2);
        dy = 0;
      } else if (shape === 2) {
        dx = (u - 0.5) * 213;
        dy = (u - 0.5) * 145;
        rz = -0.35 + 0.75 * u;
        power = 0.22;
        a = 197;
        b = 165;
      } else {
        dx = (u - 0.5) * 437;
        dy = 42 * sin(t) - (u - 0.5) * 163;
        rz = -0.43 + 0.23 * sin(t);
        a = 68 + 23 * sin(2 * t);
        b = 204 + 43 * cos(2 * t);
      }
      const ci = cos(rz),
        si = sin(rz);
      for (let i = 0; i < M; i++) {
        const v = (i * tau) / M,
          xx = cos(v),
          yy = sin(v);
        const x = a * Math.sign(xx) * Math.pow(Math.abs(xx), power),
          y = b * Math.sign(yy) * Math.pow(Math.abs(yy), power);
        pts[k++] = dx + ci * x - si * y;
        pts[k++] = dy + scaleY * (si * x + ci * y);
      }
    }
    return pts;
  }
  const panel = $('.diagram canvas');
  const meshes = panel ? [0, 1, 2, 3].map(mesh) : [];
  function drawMesh(position, phase) {
    const start = Math.min(2, Math.floor(position)),
      f = ease(0.17, 0.83, position - start);
    const A = meshes[start],
      B = meshes[start + 1];
    const c = begin(panel, 460, 380, mix(hues[start], hues[start + 1], f), 378);
    const swell = Math.sin(f * PI);
    c.rotate(0.1 * sin(phase * PI) + 0.17 * swell);
    c.scale(1 - 0.055 * swell, 1 - 0.055 * swell);
    for (let j = 0, k = 0; j < N; j++) {
      const u = j / (N - 1),
        wave = sin(2 * PI * (phase - u));
      const turn = (0.029 + 0.083 * swell) * wave,
        ci = cos(turn),
        si = sin(turn);
      c.beginPath();
      for (let i = 0; i < M; i++, k += 2) {
        const x = mix(A[k], B[k], f),
          y = mix(A[k + 1], B[k + 1], f);
        c.lineTo(x * ci - y * si, y * ci + x * si);
      }
      c.closePath();
      c.lineWidth = j % 10 ? 1.9 : 3.1;
      c.globalAlpha = 0.58 + 0.33 * cos(6 * PI * u - phase * 3.2);
      c.stroke();
    }
    c.restore();
  }
  const spot = $('.spot'),
    choice = $('.choice'),
    figure = $('.diagram');
  const story = panel ? document.createElement('div') : null;
  const rail = panel ? document.createElement('div') : null;
  const originals = all('.choice details');
  let chapters = [],
    dots = [],
    active = -1,
    lastShape = '',
    scrollStory = false;
  if (panel) {
    story.className = 'choice';
    rail.className = 'rail';
    rail.setAttribute('role', 'group');
    rail.setAttribute('aria-label', choice.getAttribute('aria-label'));
    originals.forEach((detail, i) => {
      const part = document.createElement('article');
      const title = detail.querySelector('summary').lastChild.textContent;
      part.className = 'beat';
      part.style.setProperty('--tint', color(hues[i], 77, 1));
      const h = document.createElement('h2');
      h.textContent = title;
      part.append(
        detail.querySelector('b').cloneNode(true),
        h,
        detail.querySelector('p').cloneNode(true),
      );
      story.append(part);
      chapters.push(part);
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', title);
      dot.title = title;
      dot.onclick = () => {
        const el = part.getBoundingClientRect();
        scrollBy({ top: el.top + el.height / 2 - targetY(), behavior: 'smooth' });
      };
      rail.append(dot);
      dots.push(dot);
      detail.addEventListener('toggle', () => {
        if (!scrollStory && detail.open) drawMesh(i, 0);
      });
    });
    figure.append(rail);
  }
  function targetY() {
    if (!small.matches) return innerHeight * 0.5 + 34;
    const top = 60 + figure.offsetHeight;
    return (innerHeight + top) * 0.5;
  }
  function updateChapters() {
    const bounds = spot.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight) return;
    const y = targetY(),
      centers = chapters.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height * 0.5;
      });
    const base = Math.min(2, Math.max(0, centers.filter((x) => x <= y).length - 1));
    const pos = base + clamp((y - centers[base]) / (centers[base + 1] - centers[base]));
    const phase = ((innerHeight - bounds.top) / (innerHeight + bounds.height)) * 3;
    const key = Math.round(pos * 230) + ':' + Math.round(phase * 185);
    if (lastShape !== key) {
      lastShape = key;
      drawMesh(pos, phase);
    }
    const next = Math.round(pos);
    if (next !== active) {
      active = next;
      dots.forEach((b, i) => {
        if (i === active) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
    }
    chapters.forEach(
      (el, i) => (el.style.opacity = 1 - 0.31 * ease(0.24, 0.91, Math.abs(i - pos))),
    );
  }
  const art = $('.art'),
    hero = $('.hero'),
    scene = $('.scene'),
    intro = all('.hero .tag,.hero h1'),
    bottom = all('.hero .desc,.hero .jump');
  const steps = all('.step'),
    features = all('.features>div,.tools>div,.workbench'),
    band = $('.band,.reach');
  const sculptures = all('.proj canvas,.showcase canvas,.team').map((el, i) => ({
    el,
    i: el.classList.contains('team') ? 3 : Number(el.dataset.shape ?? i),
    last: null,
  }));
  const jobs = all('.jobs details,#internship>h2,#internship>.lead');
  let enabled = false,
    raf = 0;
  const reading = $('.legal');
  const line = document.createElement('i');
  line.className = 'prog';
  line.setAttribute('aria-hidden', 'true');
  if (reading) $('header').append(line);
  function fadeUp(el, p, amount) {
    el.style.opacity = 0.32 + 0.68 * p;
    el.style.translate = '0 ' + amount * (1 - p) + 'px';
  }
  function render() {
    raf = 0;
    if (!enabled) return;
    const H = innerHeight,
      mobile = small.matches,
      Y = Math.max(0, scrollY);
    if (art) {
      // Taller heroes must scroll naturally until the CTA fits on screen.
      const extra = Math.max(0, hero.offsetHeight + hero.parentElement.offsetTop - H);
      const distance = Math.max(0, Y - extra);
      const span = hero.offsetHeight - extra;
      const t = clamp(distance / span);
      separation = ease(0.13, 0.64, t);
      art.querySelector('img').style.opacity = 1 - 0.92 * separation;
      const p = ease(0.1, 0.99, t);
      const scale = 1 + (mobile ? 1.32 : 1.72) * p;
      const dy = Math.min(span, distance) * 0.81;
      art.style.transform = 'translate3d(0,' + dy + 'px,0) scale(' + scale + ')';
      art.style.opacity = (1 - ease(0.31, 1, t)) * (1 - 0.4 * p);
      for (const el of intro) {
        el.style.opacity = 1 - ease(0.015, 0.23, t);
        el.style.transform = 'translateY(' + -t * 70 + 'px)';
      }
      for (const el of bottom) {
        const f = ease(0.035, 0.222, t);
        el.style.opacity = 1 - f;
        el.style.transform = 'translateY(' + Math.min(220, distance) * 0.86 + 'px)';
        if (el.tagName === 'A') el.style.pointerEvents = f > 0.98 ? 'none' : '';
      }
      const r = scene.getBoundingClientRect();
      const s = ease(0, 1, (H - r.top) / Math.min(H * 0.42, r.height * 0.84));
      scene.style.scale = 0.92 + 0.08 * s;
      scene.style.opacity = 0.42 + s * 0.58;
    }
    if (scrollStory) updateChapters();
    for (const entry of sculptures) {
      const { el, i } = entry;
      const r = el.getBoundingClientRect(),
        card = el.closest('.proj');
      if ((r.top > H || r.bottom < 0) && entry.last !== null) continue;
      const progress = ease(-0.04, 0.93, (H - r.top) / (H + r.height));
      const tick = Math.round(progress * 150);
      if (entry.last !== tick) {
        entry.last = tick;
        sculpture(el, i, progress);
        if (!card) el.style.scale = 0.94 + 0.13 * progress;
      }
    }
    for (const [i, el] of steps.entries()) {
      const top = el.getBoundingClientRect().top;
      const offset = innerWidth > 1100 ? i * 0.18 : mobile ? 0 : (i % 2) * 0.14;
      const u = (H - top) / H - offset;
      el.style.setProperty('--fill', ease(0.01, 0.3, u));
      el.style.setProperty('--light', ease(-0.02, 0.16, u));
    }
    for (const el of [...features, ...jobs]) {
      const rect = el.getBoundingClientRect();
      fadeUp(el, ease(0.005, 0.24, (H - rect.top) / H), 18);
    }
    if (band) {
      const r = band.getBoundingClientRect(),
        u = clamp((H - r.top) / (H + r.height));
      band.style.setProperty('--shift', (u - 0.44) * (form ? 19 : 45) + '%');
      band.style.setProperty('--power', 0.2 + 0.8 * ease(0.04, 0.55, u));
    }
    if (reading)
      line.style.transform =
        'scaleX(' + clamp(Y / Math.max(1, document.documentElement.scrollHeight - H)) + ')';
  }
  function schedule() {
    if (!raf && enabled) raf = requestAnimationFrame(render);
  }
  function configure() {
    enabled = !rm.matches;
    document.documentElement.classList.toggle('playing', enabled);
    if (panel) {
      scrollStory = enabled && tall.matches;
      spot.classList.toggle('story', scrollStory);
      rail.hidden = !scrollStory;
      rail.style.display = scrollStory ? '' : 'none';
      if (scrollStory) {
        if (choice.isConnected) choice.replaceWith(story);
        lastShape = '';
        active = -1;
      } else {
        if (story.isConnected) story.replaceWith(choice);
        drawMesh(
          Math.max(
            0,
            originals.findIndex((d) => d.open),
          ),
          0,
        );
      }
    }
    if (!enabled) {
      separation = 0;
      if (art) art.querySelector('img').style.removeProperty('opacity');
      for (const el of [
        art,
        ...intro,
        ...bottom,
        scene,
        ...jobs,
        ...features,
        ...steps,
        band,
        line,
      ].filter(Boolean)) {
        for (const key of [
          'transform',
          'translate',
          'scale',
          'opacity',
          'pointer-events',
          '--light',
          '--fill',
          '--shift',
          '--power',
        ])
          el.style.removeProperty(key);
      }
      for (const item of sculptures) {
        item.last = null;
        item.el.style.removeProperty('scale');
        sculpture(item.el, item.i, 0);
      }
    } else render();
  }
  for (const pref of [rm, tall, small]) pref.addEventListener('change', configure);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  new ResizeObserver(schedule).observe(document.body);
  document.fonts.ready.then(schedule);
  configure();
})();
