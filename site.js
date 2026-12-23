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
  const photos = [...hero.querySelectorAll('[data-hero-slide]')];
  const titles = [...hero.querySelectorAll('[data-hero-link]')];
  const count = hero.querySelector('[data-hero-count]');
  let current = 0;
  function showSlide(selection) {
    current = (selection + photos.length) % photos.length;
    photos.forEach((photo, index) => { photo.hidden = index !== current; });
    titles.forEach((title, index) => { title.hidden = index !== current; });
    count.textContent = `${current + 1} / ${photos.length}`;
  }
  hero.querySelector('[data-hero-prev]').addEventListener('click', () => showSlide(current - 1));
  hero.querySelector('[data-hero-next]').addEventListener('click', () => showSlide(current + 1));
  const controls = hero.querySelector('.varn-carousel-controls');
  controls.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showSlide(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
}
