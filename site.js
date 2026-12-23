document.documentElement.classList.add('js');

const menu = document.querySelector('[data-menu]');
const nav = document.querySelector('#site-nav');
if (menu && nav) {
  function setMenu(isOpen) {
    menu.setAttribute('aria-expanded', String(isOpen));
    nav.classList.toggle('open', isOpen);
    menu.textContent = isOpen ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
}

const filters = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('[data-project-type]')];
filters.forEach((button) => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filters.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  projects.forEach((project) => { project.hidden = category !== 'all' && project.dataset.projectType !== category; });
  const count = projects.filter((project) => !project.hidden).length;
  document.querySelector('[data-filter-status]').textContent = `${count} ${count === 1 ? 'project' : 'projects'} shown`;
}));

const views = [...document.querySelectorAll('[data-view]')];
views.forEach((button) => button.addEventListener('click', () => {
  views.forEach((item) => {
    const active = item === button;
    item.setAttribute('aria-pressed', String(active));
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
}));

const brief = document.querySelector('[data-brief-form]');
if (brief) {
  const output = document.querySelector('[data-brief-output]');
  const download = document.querySelector('[data-download]');
  let report = '';
  function clearOutput() {
    output.hidden = true;
    report = '';
    download.disabled = true;
  }
  brief.addEventListener('input', () => { if (report) clearOutput(); });
  brief.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(brief);
    const fields = [
      ['Type of project', 'type'],
      ['Site or area', 'area'],
      ['Current stage', 'stage'],
      ['Target timing', 'timing'],
      ['What needs to change', 'goal']
    ];
    report = [
      'PROJECT BRIEF · STUDIO VARNLEIGH DEMONSTRATION',
      'Prepared locally. This brief has not been submitted to anyone.',
      '',
      ...fields.map(([label, field]) => `${label}: ${String(data.get(field) || '').trim() || 'Not decided'}`),
      ''
    ].join('\n');
    output.querySelector('pre').textContent = report;
    output.hidden = false;
    download.disabled = false;
    output.querySelector('h2').focus();
  });
  download.addEventListener('click', () => {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'varnleigh-project-brief.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

const hero = document.querySelector('[data-hero-carousel]');
if (hero) {
  const scenes = [...hero.querySelectorAll('[data-hero-slide]')];
  const projects = [...hero.querySelectorAll('[data-hero-link]')];
  const count = hero.querySelector('[data-hero-count]');
  const status = hero.querySelector('[data-hero-announcement]');
  const auto = hero.querySelector('[data-hero-auto]');
  const autoIcon = hero.querySelector('[data-hero-auto-icon]');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const autoplayDelay = 8100;
  let current = 0;
  let active = false;
  let requested = !preference.matches;
  let inView = true;
  let timer;
  let transitionEnd;
  let touchStart = null;
  let pending = 0;

  function isPlaying() {
    return requested && !preference.matches && !document.hidden && inView;
  }

  function syncClock() {
    clearTimeout(timer);
    hero.classList.toggle('is-playing', isPlaying());
    autoIcon.textContent = requested ? 'Ⅱ' : '▷';
    auto.setAttribute('aria-label', requested ? 'Pause slideshow' : 'Play slideshow');
    auto.hidden = preference.matches;
    if (isPlaying() && !active) timer = window.setTimeout(() => show(1, false), autoplayDelay);
  }

  function choosePlay(value) {
    requested = Boolean(value) && !preference.matches;
    if (requested) prepareDetail(scenes[current]);
    syncClock();
  }

  // Load the second shot behind the wide frame; a failed detail never covers it.
  function prepareDetail(scene) {
    if (preference.matches || scene.dataset.detail) return;
    const detail = scene.querySelector('[data-detail-shot]');
    if (!detail) return;
    scene.dataset.detail = 'loading';
    const ready = () => {
      if (detail.naturalWidth) scene.dataset.detail = 'ready';
      else scene.dataset.detail = 'unavailable';
    };
    const failed = () => { scene.dataset.detail = 'unavailable'; };
    detail.loading = 'eager';
    if (typeof detail.decode === 'function') detail.decode().then(ready, () => {
      if (detail.complete) ready();
      else {
        detail.addEventListener('load', ready, {once:true});
        detail.addEventListener('error', failed, {once:true});
      }
    });
    else if (detail.complete) ready();
    else {
      detail.addEventListener('load', ready, {once:true});
      detail.addEventListener('error', failed, {once:true});
    }
  }

  function resetScene(scene) {
    scene.classList.remove('is-current', 'is-arriving', 'is-leaving');
    scene.hidden = true;
  }

  async function show(direction, userAction) {
    if (userAction) choosePlay(false);
    if (active) {
      if (userAction) pending = direction;
      return;
    }
    clearTimeout(timer);
    active = true;
    const next = (current + direction + scenes.length) % scenes.length;
    const old = scenes[current];
    const incoming = scenes[next];
    const incomingImage = incoming.querySelector('img');
    incomingImage.loading = 'eager';
    if (requested) prepareDetail(incoming);
    if (incomingImage.decode && !incomingImage.complete) {
      try { await incomingImage.decode(); } catch {}
    }
    if (!userAction && !pending && !isPlaying()) {
      active = false;
      return;
    }
    hero.dataset.direction = direction > 0 ? 'next' : 'previous';
    hero.classList.remove('is-changing');
    void hero.offsetWidth;
    hero.classList.add('is-changing');

    old.classList.add('is-leaving');
    incoming.hidden = false;
    incoming.classList.add('is-arriving');
    projects[current].hidden = true;
    projects[next].hidden = false;
    current = next;
    const projectName = projects[current].querySelector('.film-project-name').textContent;
    count.textContent = [current + 1, scenes.length].map(number => String(number).padStart(2, '0')).join(' / ');
    if (userAction) status.textContent = `${projectName}, project ${current + 1} of ${scenes.length}.`;

    const finish = () => {
      resetScene(old);
      incoming.classList.remove('is-arriving');
      incoming.classList.add('is-current');
      hero.classList.remove('is-changing');
      active = false;
      finishIfReduced = null;
      if (pending) {
        const nextDirection = pending;
        pending = 0;
        show(nextDirection, true);
      } else syncClock();
    };
    if (preference.matches) finish();
    else {
      transitionEnd = window.setTimeout(finish, 1120);
      finishIfReduced = () => { clearTimeout(transitionEnd); finish(); };
    }
  }
  let finishIfReduced = null;

  hero.querySelector('[data-hero-prev]').addEventListener('click', () => show(-1, true));
  hero.querySelector('[data-hero-next]').addEventListener('click', () => show(1, true));
  auto.addEventListener('click', () => choosePlay(!requested));
  hero.addEventListener('focusin', event => { if (event.target !== auto) choosePlay(false); });
  hero.querySelector('.film-controls').addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(event.key === 'ArrowRight' ? 1 : -1, true);
  });
  hero.addEventListener('touchstart', event => {
    if (event.touches.length !== 1 || event.target.closest('button, a')) return;
    const {clientX, clientY} = event.touches[0];
    touchStart = {x: clientX, y: clientY};
  }, {passive:true});
  hero.addEventListener('touchend', event => {
    if (!touchStart || !event.changedTouches.length) return;
    const {clientX, clientY} = event.changedTouches[0];
    const x = clientX - touchStart.x;
    const y = clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.55) show(x < 0 ? 1 : -1, true);
  }, {passive:true});
  hero.addEventListener('touchcancel', () => { touchStart = null; }, {passive:true});
  document.addEventListener('visibilitychange', syncClock);
  preference.addEventListener('change', event => {
    if (event.matches) {
      if (finishIfReduced) finishIfReduced();
      choosePlay(false);
    } else syncClock();
  });
  if ('IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncClock();
    }, {threshold:0.18});
    watcher.observe(hero);
  }
  hero.classList.add('film-ready');
  if (requested) prepareDetail(scenes[current]);
  syncClock();
}

// Extend the homepage's architectural shutter to photographs and chapter changes.
(() => {
  const main = document.querySelector('main');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!main || motion.matches) return;
  main.classList.add('vn-motion');
  const chapters = main.querySelectorAll(
    '.vn-work-rows .project-card, .vn-case-notes, .vn-case-next, .varn-studio, .varn-guide-img, .steps, .vn-faq, .vn-brief-form'
  );
  chapters.forEach(section => [...section.querySelectorAll('article, .steps li')].forEach((item, i) => {
    item.style.setProperty('--index-beat', String(Math.min(i,4)));
  }));
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      target.classList.add('vn-in-view');
      observer.unobserve(target);
    });
  }, {threshold:.10});
  chapters.forEach(section => observer.observe(section));
})();
