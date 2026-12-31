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
const english = document.documentElement.lang === 'en';
const steps = document.querySelector('#steps');
const showTask = createDisplay(start);
const switcher = start.querySelector('.switcher');
const picker = switcher.querySelector('.pick-task');
function showTasks(open) {
  picker.setAttribute('aria-expanded', String(open));
}
picker.onclick = () => showTasks(picker.getAttribute('aria-expanded') !== 'true');
small.addEventListener('change', () => showTasks(false));
start.addEventListener('keydown', event => {
  if (event.key === 'Escape' && picker.getAttribute('aria-expanded') === 'true') {
    showTasks(false);
    picker.focus();
  }
});
switcher.querySelectorAll('.step-task').forEach((button, i) => button.onclick = () => {
  const route = start.querySelector('.route:not([hidden])');
  const tasks = [...route.querySelectorAll('.lesson:not([data-legacy])')];
  const index = tasks.findIndex(el => el.getAttribute('aria-current') === 'true');
  tasks[index < 0 ? 0 : (index + (i ? 1 : -1) + tasks.length) % tasks.length].click();
});
function selectTask(target) {
  const active = target?.closest('.route') || targetOf(roles[0]);
  for (const role of roles) {
    const panel = targetOf(role);
    panel.hidden = panel !== active;
    role.setAttribute('aria-current', String(panel === active));
  }
  const tasks = active.querySelectorAll('[data-task]');
  const lesson = target?.matches('.lesson') ? target : tasks[0];
  const current = [...tasks].filter(task => !task.hasAttribute('data-legacy'));
  switcher.hidden = active.id === 'features';
  picker.setAttribute('aria-controls', active.id);
  picker.querySelector('small').textContent = current.includes(lesson) ? `${current.indexOf(lesson) + 1}/${current.length}` : '+';
  picker.querySelector('strong').textContent = lesson.querySelector('.long-label').textContent;
  showTasks(false);
  for (const task of tasks) {
    if (task.hasAttribute('data-legacy')) task.hidden = task !== lesson;
    task.setAttribute('aria-current', String(task === lesson));
  }
  showTask(lesson);
}

function prepareSample(sample) {
  const slider = sample.querySelector('.wipe input');
  if (slider) {
    slider.oninput = () => {
      slider.parentElement.style.setProperty('--cut', `${slider.value}%`);
      slider.setAttribute('aria-valuetext', `${slider.value}% ${english ? 'original' : '原图'}`);
    };
    slider.oninput();
  }
  const pan = sample.querySelector('.pan [tabindex]');
  if (pan) {
    const indicator = sample.querySelector('.map i');
    const update = () => {
      indicator.style.height = `${100 * pan.clientHeight / pan.scrollHeight}%`;
      indicator.style.top = `${100 * pan.scrollTop / pan.scrollHeight}%`;
    };
    pan.onscroll = update;
    pan.firstElementChild.onload = update;
    const observer = new ResizeObserver(update);
    observer.observe(pan);
    return () => observer.disconnect();
  }
  const buttons = [...sample.querySelectorAll('.picks button')];
  const frames = sample.querySelectorAll('.frames div');
  buttons.forEach(button => button.onclick = () => buttons.forEach((item, i) => {
    item.setAttribute('aria-pressed', String(item === button));
    frames[i].hidden = item !== button;
  }));
}

function createDisplay(section) {
  const root = section.querySelector('.display');
  const player = root.querySelector('.theater');
  const sample = root.querySelector('.sample');
  const selectClip = createPlayer(player);
  const footer = root.querySelector('.display-footer');
  const toggle = footer.querySelector('button');
  const detail = footer.querySelector('a');
  if (steps.showModal) detail.setAttribute('aria-haspopup', 'dialog');
  detail.querySelector('b').textContent = steps.showModal ? (english ? 'View steps' : '查看步骤') : (english ? 'Manual' : '使用手册');
  let cleanup;
  root.hidden = false;
  return link => {
    const { task, topic, source } = link.dataset;
    const guide = document.getElementById('help-' + topic);
    const template = document.getElementById('sample-' + task);
    detail.setAttribute('href', '#' + guide.id);
    toggle.hidden = !template;
    const showVideo = () => {
      cleanup?.();
      cleanup = null;
      sample.replaceChildren();
      sample.hidden = true;
      player.hidden = false;
      toggle.textContent = english ? 'View sample' : '查看示例';
      footer.querySelector('span').textContent = source;
      selectClip(link);
    };
    showVideo();
    toggle.onclick = () => {
      if (!sample.hidden) return showVideo();
      player.hidden = true;
      selectClip(null);
      sample.hidden = false;
      toggle.textContent = english ? 'Back to video' : '返回演示';
      footer.querySelector('span').textContent = english ? 'Preview sample' : '测试版示例';
      sample.replaceChildren(template.content.cloneNode(true));
      cleanup = prepareSample(sample);
      for (const img of sample.querySelectorAll('img')) img.onerror = () => {
        if (!sample.contains(img)) return;
        cleanup?.();
        sample.replaceChildren(guide.querySelector('.answer').cloneNode(true));
      };
    };
  };
}

const search = document.querySelector('.search');
const field = search.querySelector('input');
const clear = search.querySelector('button');
const results = document.querySelector('.results');
const normalize = text => text.toLowerCase().replace(/[\s+＋/]/g, '');
const filters = document.querySelector('.filters');
const chapters = [...document.querySelectorAll('.chapter')];
let category = chapters[0];
const topics = [...document.querySelectorAll('.chapter details')].map(el => ({
  el, text: normalize(el.dataset.alias + el.parentElement.querySelector('h3').textContent + el.dataset.taskTitle + el.textContent),
}));
function filter() {
  const q = normalize(field.value);
  let count = 0;
  for (const { el, text } of topics) {
    el.hidden = !text.includes(q);
    if (!el.hidden) count++;
  }
  for (const group of chapters) {
    group.hidden = q ? !group.querySelector('details:not([hidden])') : Boolean(category && category !== group);
    group.querySelector('h3').hidden = !q && Boolean(category);
  }
  filters.value = category?.id ?? 'all';
  filters.hidden = Boolean(q);
  document.querySelector('.keys').hidden = Boolean(q);
  clear.hidden = !field.value;
  results.textContent = !q ? '' : count ? `${count} ${results.dataset.unit}` : results.dataset.empty;
}
search.hidden = false;
filters.addEventListener('change', () => {
  category = chapters.find(group => group.id === filters.value) ?? null;
  filter();
});
field.addEventListener('input', filter);
clear.addEventListener('click', () => { field.value = ''; filter(); field.focus(); });

if (steps.showModal) {
  steps.querySelector('a').addEventListener('click', event => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) steps.close();
  });
}
function previewGuide(guide) {
  const badge = guide.querySelector('summary small');
  steps.querySelector('.steps-bar span').textContent = badge?.textContent ?? guide.closest('.chapter').querySelector('h3').textContent;
  steps.querySelector('h2').textContent = guide.dataset.taskTitle;
  const content = guide.querySelectorAll('.answer > :is(p,ol)');
  steps.querySelector('.answer').replaceChildren(...[...content].map(node => node.cloneNode(true)));
  steps.querySelector('a').setAttribute('href', '#' + guide.id);
  steps.showModal();
  steps.scrollTop = 0;
  document.dispatchEvent(new Event('tourchange'));
}

function followLink() {
  if (steps.open) steps.close();
  const anchor = targetOf(location);
  const target = anchor?.closest('.chapter details') || anchor;
  language.hash = target?.matches('section,.lesson,.route,.chapter details,.resource') ? target.id : '';
  if (target?.matches('.resource')) {
    target.open = true;
    target.querySelector('summary').focus({ preventScroll: true });
    target.scrollIntoView();
  } else if (target?.matches('.lesson,.route')) {
    selectTask(target);
    start.scrollIntoView();
  } else if (target?.matches('.chapter details')) {
    target.closest('.resource').open = true;
    category = target.closest('.chapter');
    field.value = '';
    filter();
    target.open = true;
    target.querySelector('summary').focus({ preventScroll: true });
    target.scrollIntoView();
  }
}
const initial = targetOf(location);
if (!initial?.matches('.lesson,.route')) selectTask(null);
filter();
followLink();
// The initial fragment scroll can land on a task rather than the player.
// Re-align after that native scroll, but leave back/forward restoration alone.
if (initial?.matches('.lesson,.route')) {
  window.addEventListener('pageshow', event => {
    if (event.persisted) return;
    requestAnimationFrame(() => {
      if (targetOf(location) === initial) initial.closest('section').scrollIntoView({ behavior: 'instant' });
    });
  }, { once: true });
}
window.addEventListener('hashchange', followLink);
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.matches('.display-footer a[aria-haspopup]')) {
    event.preventDefault();
    previewGuide(targetOf(link));
  } else if (link.matches('.chapter .answer a[href^="#demo-"], .chapter .answer a[href^="#show-"]')) {
    event.preventDefault();
    history.pushState(null, '', link.hash);
    followLink();
    const sample = start.querySelector('.sample-toggle');
    if (!sample.hidden) sample.click();
    (sample.hidden ? (small.matches && !switcher.hidden ? picker : targetOf(link)) : sample).focus({ preventScroll: true });
  } else if (link.matches('[data-role],[data-task]')) {
    event.preventDefault();
    const target = link.matches('[data-task]') ? link : targetOf(link);
    selectTask(target);
    if (small.matches && !switcher.hidden && link.matches('.lesson') && event.isTrusted) {
      picker.focus({ preventScroll: true });
      switcher.scrollIntoView({ block: 'nearest' });
    }
    history.replaceState(null, '', '#' + target.id);
    language.hash = target.id;
  } else if (link.hash && link.hash === location.hash && link.getAttribute('href').startsWith('#')) {
    if (targetOf(link)?.matches('.lesson,.route,.chapter details,.resource')) {
      event.preventDefault();
      followLink();
    }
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
    const current = Math.min(2, Math.floor(time / 4));
    stages.forEach((el, i) => el.setAttribute('aria-current', String(i === current)));
    root.classList.toggle('playing', !media.paused);
    toggle.ariaLabel = media.paused ? playLabel : toggle.dataset.pause;
  }
  async function sync() {
    if (!visible || document.hidden || !selected || document.querySelector('dialog[open]')) return media.pause();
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
  stages[1].onclick = () => jump(4, true);
  stages[2].onclick = () => jump(10.75);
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
  document.addEventListener('tourchange', sync);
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
    if (!lesson) return;
    media.ariaLabel = lesson.querySelector('.long-label').textContent;
    find('.clip-description').textContent = lesson.dataset.cue || lesson.dataset.description;
    find('.error a').href = '#help-' + lesson.dataset.topic;
    find('.error').hidden = true;
    find('.loading').hidden = false;
    controls(false);
    update();
    sync();
  };
}

for (const modal of document.querySelectorAll('dialog')) {
  modal.querySelector('button').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) modal.close();
  });
  modal.addEventListener('close', () => document.dispatchEvent(new Event('tourchange')));
}

const demo = document.querySelector('.demo');
const dialog = document.querySelector('#tour');
const video = dialog.querySelector('video');
const loading = dialog.querySelector('[role="status"]');
const failure = dialog.querySelector('.error');
if (dialog.showModal && video.canPlayType('video/mp4')) {
  let request, opener;
  const title = dialog.querySelector('h2');
  const description = dialog.querySelector('#description');
  const tourTitle = title.textContent;
  const tourCopy = [...description.childNodes];
  video.addEventListener('error', () => { if (dialog.open) failure.hidden = false; });
  for (const link of [demo, ...document.querySelectorAll('.watch-topic')]) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', openFilm);
  }
  async function openFilm(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = event.currentTarget;
    const topic = opener.closest('.chapter details');
    title.textContent = topic?.dataset.taskTitle ?? tourTitle;
    if (topic) description.textContent = opener.dataset.source + ' · ' + topic.querySelector('.answer p').textContent;
    else description.replaceChildren(...tourCopy);
    failure.hidden = true;
    loading.hidden = false;
    dialog.showModal();
    document.dispatchEvent(new Event('tourchange'));
    request = new AbortController();
    const { signal } = request;
    try {
      const clip = await fetchClip(opener.href, signal);
      if (signal.aborted) return;
      video.src = URL.createObjectURL(clip);
      await video.play();
    } catch (error) {
      // Autoplay may be restricted. Native controls remain available.
      if (!signal.aborted && error.name !== 'NotAllowedError') failure.hidden = false;
    } finally {
      if (!signal.aborted) loading.hidden = true;
    }
  }
  dialog.addEventListener('close', () => {
    request.abort();
    video.pause();
    if (video.src) URL.revokeObjectURL(video.src);
    video.removeAttribute('src');
    video.load();
    opener.focus({ preventScroll: true });
  });
}
