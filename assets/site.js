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
function keepSection() {
  const id = location.hash.slice(1);
  language.hash = document.getElementById(id)?.matches('section') ? id : '';
}
keepSection();
window.addEventListener('hashchange', keepSection);

const preview = document.querySelector('.preview');
const toolbar = preview.querySelector('.toolbar');
toolbar.hidden = false;
toolbar.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const next = button.getAttribute('aria-pressed') === 'true' ? 'scan' : button.dataset.effect;
  preview.dataset.tool = next;
  for (const tool of toolbar.querySelectorAll('button')) {
    tool.setAttribute('aria-pressed', String(tool.dataset.effect === next));
  }
});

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
      // Some Workers asset servers return 200 for a Range request. A local Blob keeps the
      // short demo seekable in that case, with a single transfer only after the user clicks.
      const response = await fetch(demo.href, { signal, redirect: 'error' });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('video/mp4')) throw Error('Invalid video');
      const clip = await response.blob();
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
