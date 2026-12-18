const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-toggle');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.mast')) setMenu(false);
});
matchMedia('(max-width: 700px)').addEventListener('change', () => setMenu(false));

const whatsappSubject = document.querySelector('#assunto-alternativo');
const whatsappWeb = document.querySelector('#whatsapp-web');

document.querySelector('.intentions').addEventListener('click', event => {
  const contact = event.target.closest('.intent');
  if (!contact) return;

  const message = new URL(contact.href).searchParams.get('text');
  const webConversation = new URL(whatsappWeb.href);
  webConversation.searchParams.set('text', message);
  whatsappSubject.textContent = contact.querySelector('b').textContent;
  whatsappSubject.hidden = false;
  whatsappWeb.href = webConversation.href;
});

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const paths = [...document.querySelectorAll('[data-path]')].map(link => ({
  link,
  panel: document.getElementById(link.hash.slice(1)),
}));

function showPath(hash) {
  for (const { link, panel } of paths) {
    const selected = link.hash === hash;
    link.setAttribute('aria-expanded', String(selected));
    panel.hidden = !selected;
  }
}

function jumpTo(element) {
  element.scrollIntoView({ behavior: motionPreference.matches ? 'instant' : 'smooth', block: 'start' });
}

function syncPath() {
  showPath(location.hash);
  const current = paths.find(({ link }) => link.hash === location.hash);
  if (current) current.panel.scrollIntoView({ behavior: 'instant' });
}

syncPath();
window.addEventListener('hashchange', syncPath);
for (const { link, panel } of paths) {
  const close = panel.querySelector('.close-path');
  close.hidden = false;
  const heading = panel.querySelector('h3');
  heading.tabIndex = -1;
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showPath(link.hash);
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    heading.focus({ preventScroll: true });
    jumpTo(panel);
  });
  close.addEventListener('click', () => {
    showPath('');
    history.replaceState(null, '', '#caminhos');
    link.focus({ preventScroll: true });
    jumpTo(link);
  });
}

const dialog = document.querySelector('#ampliacao');
const fullPhoto = document.querySelector('#foto-grande');
const caption = document.querySelector('#legenda-foto');
let opener;

document.querySelectorAll('.photo').forEach(link => link.addEventListener('click', event => {
  if (typeof dialog.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  opener = link;
  fullPhoto.src = link.href;
  const description = document.getElementById(link.getAttribute('aria-describedby'));
  const alt = link.querySelector('img').alt;
  fullPhoto.alt = description ? `${alt}. ${description.textContent}` : alt;
  caption.textContent = link.dataset.caption;
  dialog.showModal();
}));
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => opener?.focus());

const presentation = document.querySelector('#apresentacao');
if (presentation.dataset.video) {
  const film = document.querySelector('#video-pessoal').content.cloneNode(true);
  const video = film.querySelector('video');
  video.src = presentation.dataset.video;
  if (presentation.dataset.poster) video.poster = presentation.dataset.poster;
  if (presentation.dataset.legendas) video.querySelector('track').src = presentation.dataset.legendas;
  else video.querySelector('track').remove();
  presentation.append(film);
}

const compositions = [...document.querySelectorAll('[data-assemble]')];
const groundedArtwork = [...document.querySelectorAll('[data-art-reveal]')];
let frame = 0;

function stageLayers() {
  frame = 0;
  if (motionPreference.matches) return;

  const windowHeight = window.innerHeight;

  for (const artwork of groundedArtwork) {
    const { top } = artwork.getBoundingClientRect();
    const offset = Math.max(0, Math.min(14, (top - windowHeight * .48) * .045));
    artwork.style.setProperty('--art-rise', offset + 'px');
  }

  for (const composition of compositions) {
    const bounds = composition.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top > windowHeight * 1.4) continue;
    const gap = Math.max(0, Math.min(48, (bounds.top - windowHeight * .42) * .09));
    composition.style.setProperty('--assemble-pos', gap + 'px');
    composition.style.setProperty('--assemble-neg', -gap + 'px');
  }
}

function queueLayers() {
  if (!frame && !motionPreference.matches) frame = requestAnimationFrame(stageLayers);
}

window.addEventListener('scroll', queueLayers, { passive: true });
window.addEventListener('resize', queueLayers);
motionPreference.addEventListener('change', queueLayers);
queueLayers();
