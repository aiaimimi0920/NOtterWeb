const header = document.querySelector('header');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#navigation');
const small = matchMedia('(max-width: 820px)');

function showMenu(open) {
  nav.hidden = small.matches && !open;
  menu.hidden = !small.matches;
  menu.setAttribute('aria-expanded', String(open));
  if (open) nav.querySelector('a').focus({ preventScroll: true });
}

showMenu(false);
small.addEventListener('change', () => showMenu(false));
menu.addEventListener('click', () => showMenu(nav.hidden));
document.addEventListener('click', event => {
  if (!menu.hidden && !nav.hidden && !menu.contains(event.target)) showMenu(false);
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden && !nav.hidden) {
    showMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) showMenu(false);
});

const language = document.querySelector('.language');
const start = document.querySelector('#start');
const roles = [...start.querySelectorAll('[data-role]')];
// Preserve bookmarks for the two roles merged into Study and Design.
function targetOf(a) {
  const id = a.hash.slice(1).replace(/^(role|demo)-(teach|camera)(?=-|$)/,
    (_, type, role) => `${type}-${role === 'teach' ? 'study' : 'pen'}`);
  return document.getElementById(id);
}
const selectClip = createPlayer(start.querySelector('.theater'));
function selectTask(target) {
  const active = target?.closest('.route') || targetOf(roles[0]);
  for (const role of roles) {
    const panel = targetOf(role);
    panel.hidden = panel !== active;
    role.setAttribute('aria-current', String(panel === active));
  }
  const tasks = active.querySelectorAll('[data-task]');
  const lesson = target?.matches('.lesson') ? target : tasks[0];
  for (const task of tasks) {
    task.setAttribute('aria-current', String(task === lesson));
  }
  selectClip(lesson);
}

const search = document.querySelector('.search');
const field = search.querySelector('input');
const clear = search.querySelector('button');
const results = document.querySelector('.results');
const normalize = text => text.toLowerCase().replace(/[\s+＋]/g, '');
const topics = [...document.querySelectorAll('.chapter details')].map(el => ({
  el, text: normalize(el.parentElement.querySelector('h3').textContent + el.dataset.taskTitle + el.textContent),
}));
function filter() {
  const q = normalize(field.value);
  let count = 0;
  for (const { el, text } of topics) {
    el.hidden = !text.includes(q);
    if (!el.hidden) count++;
  }
  for (const group of document.querySelectorAll('.chapter')) {
    group.hidden = Boolean(q) && !group.querySelector('details:not([hidden])');
  }
  clear.hidden = !field.value;
  results.textContent = !q ? '' : count ? `${count} ${results.dataset.unit}` : results.dataset.empty;
}
search.hidden = false;
field.addEventListener('input', filter);
clear.addEventListener('click', () => { field.value = ''; filter(); field.focus(); });

function followLink() {
  const anchor = targetOf(location);
  const target = anchor?.closest('#manual details') || anchor;
  language.hash = target?.matches('section,.lesson,.route,#manual details') ? target.id : '';
  if (target?.matches('.lesson,.route')) {
    selectTask(target);
    start.scrollIntoView();
  } else if (target?.matches('#manual details')) {
    field.value = '';
    filter();
    target.open = true;
    target.querySelector('summary').focus({ preventScroll: true });
    target.scrollIntoView();
  }
}
selectTask(targetOf(location));
filter();
followLink();
window.addEventListener('hashchange', followLink);
start.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.matches('[data-role],[data-task]')) {
    event.preventDefault();
    const target = link.matches('[data-task]') ? link : targetOf(link);
    selectTask(target);
    history.replaceState(null, '', '#' + target.id);
    language.hash = target.id;
  } else if (link.hash === location.hash) {
    event.preventDefault();
    followLink();
  }
});

async function fetchClip(url, signal) {
  // Workers can return 200 even for a Range request. A blob stays seekable in that case.
  const response = await fetch(url, { signal, redirect: 'error' });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('video/mp4')) throw Error('Invalid video');
  return response.blob();
}

function createPlayer(root) {
  const find = selector => root.querySelector(selector);
  const media = find('video');
  const toggle = find('.toggle');
  const enlarge = find('.enlarge');
  const seek = find('input');
  const stages = [...root.querySelectorAll('.stages button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const playLabel = toggle.ariaLabel;
  const enterLabel = enlarge.ariaLabel;
  let selected, request, visible = false, wantsPlay = false;
  root.hidden = false;
  function controls(ready) {
    for (const el of [toggle, seek, find('.replay'), ...stages]) el.disabled = !ready;
  }
  function failed() {
    find('.loading').hidden = true;
    find('.error').hidden = false;
    controls(false);
  }
  function update() {
    const time = media.currentTime;
    seek.value = time.toFixed(1);
    find('.clock').textContent = '0:' + String(Math.floor(time)).padStart(2, '0');
    const current = time >= media.duration - 2.5 ? 2 : time >= 2.34 ? 1 : 0;
    stages.forEach((el, i) => el.setAttribute('aria-current', String(i === current)));
    root.classList.toggle('playing', !media.paused);
    toggle.ariaLabel = media.paused ? playLabel : toggle.dataset.pause;
  }
  async function sync() {
    if (!visible || document.hidden || !selected) return media.pause();
    if (!request) {
      request = new AbortController();
      const { signal } = request;
      try {
        const blob = await fetchClip(selected.href, signal);
        if (!signal.aborted) media.src = URL.createObjectURL(blob);
      } catch {
        if (!signal.aborted) failed();
      }
    } else if (!wantsPlay) media.pause();
    else if (!toggle.disabled && media.paused) {
      try { await media.play(); }
      catch (error) {
        if (error.name === 'NotAllowedError') wantsPlay = false;
        else if (error.name !== 'AbortError') failed();
      }
    }
  }
  media.addEventListener('loadeddata', () => {
    find('.loading').hidden = true;
    seek.max = media.duration;
    controls(true);
    update();
    sync();
  });
  media.addEventListener('error', failed);
  for (const name of ['play', 'pause', 'timeupdate', 'seeked']) media.addEventListener(name, update);
  toggle.onclick = () => { wantsPlay = media.paused; sync(); };
  media.onclick = () => toggle.click();
  function jump(time, play = false) {
    wantsPlay = play;
    media.currentTime = time;
    sync();
    update();
  }
  find('.replay').onclick = () => jump(0, true);
  seek.oninput = () => jump(seek.valueAsNumber);
  stages[0].onclick = () => jump(0);
  stages[1].onclick = () => jump(2.4, true);
  stages[2].onclick = () => jump(media.duration - 2.25);
  enlarge.hidden = !document.fullscreenEnabled && !media.webkitEnterFullscreen;
  enlarge.onclick = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (!document.fullscreenEnabled) return media.webkitEnterFullscreen();
    try { await root.requestFullscreen(); } catch { window.location.assign(selected.href); }
  };
  document.addEventListener('fullscreenchange', () => {
    enlarge.ariaLabel = document.fullscreenElement === root ? enlarge.dataset.exit : enterLabel;
  });
  reduced.addEventListener('change', () => { if (reduced.matches) { wantsPlay = false; sync(); } });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    sync();
  }, { threshold: .25 }).observe(root);
  return lesson => {
    if (selected === lesson && find('.error').hidden) return;
    request?.abort();
    request = null;
    selected = lesson;
    wantsPlay = !reduced.matches;
    media.pause();
    if (media.src) URL.revokeObjectURL(media.src);
    media.removeAttribute('src');
    media.load();
    media.ariaLabel = lesson.textContent.trim();
    find('#clip-description').textContent = lesson.dataset.description;
    find('.error').hidden = true;
    find('.loading').hidden = false;
    controls(false);
    update();
    sync();
  };
}

const demo = document.querySelector('.demo');
const dialog = document.querySelector('dialog');
const video = dialog.querySelector('video');
const loading = dialog.querySelector('[role="status"]');
const failure = dialog.querySelector('.error');
if (dialog.showModal && video.canPlayType('video/mp4')) {
  let request;
  video.addEventListener('error', () => { if (dialog.open) failure.hidden = false; });
  demo.setAttribute('aria-haspopup', 'dialog');
  demo.addEventListener('click', async event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    failure.hidden = true;
    loading.hidden = false;
    dialog.showModal();
    request = new AbortController();
    const { signal } = request;
    try {
      const clip = await fetchClip(demo.href, signal);
      if (signal.aborted) return;
      video.src = URL.createObjectURL(clip);
      await video.play();
    } catch (error) {
      // Autoplay may be restricted. Native controls remain available.
      if (!signal.aborted && error.name !== 'NotAllowedError') failure.hidden = false;
    } finally {
      if (!signal.aborted) loading.hidden = true;
    }
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    request.abort();
    video.pause();
    if (video.src) URL.revokeObjectURL(video.src);
    video.removeAttribute('src');
    video.load();
    demo.focus({ preventScroll: true });
  });
}
