const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileLayout = window.matchMedia('(max-width: 820px)');

const menu = document.querySelector('.menu-toggle');
const menuLabel = menu.querySelector('.menu-label');
const navigation = document.querySelector('.site-nav');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menuLabel.textContent = open ? 'Kapat' : 'Menü';
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
mobileLayout.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const hero = document.querySelector('.hero');
const scenes = [...hero.querySelectorAll('[data-hero-scene]')];
const sceneButtons = [...hero.querySelectorAll('[data-hero-to]')];
const motionButton = hero.querySelector('.motion-toggle');
const positionLabel = hero.querySelector('[data-hero-position]');
let currentScene = 0;
let paused = reducedMotion.matches;
let heroVisible = true;
let rotation;
let sceneRequest = 0;

function prepareScene(index) {
  const scene = scenes[index];
  const source = scene.querySelector('source');
  const image = scene.querySelector('img');

  if (!image.hasAttribute('src')) {
    source.srcset = source.dataset.src;
    image.src = image.dataset.src;
  }
  return image;
}

function scheduleRotation() {
  window.clearTimeout(rotation);
  if (!paused && heroVisible && !document.hidden && !document.querySelector('dialog[open]')) {
    rotation = window.setTimeout(() => showScene((currentScene + 1) % scenes.length), 7500);
  }
}

async function showScene(index) {
  const request = ++sceneRequest;
  const image = prepareScene(index);
  try {
    await image.decode();
  } catch {
    if (request === sceneRequest) scheduleRotation();
    return;
  }
  if (request !== sceneRequest) return;

  scenes[currentScene].classList.remove('is-active');
  sceneButtons[currentScene].setAttribute('aria-pressed', 'false');
  currentScene = index;
  scenes[index].classList.add('is-active');
  sceneButtons[index].setAttribute('aria-pressed', 'true');
  positionLabel.textContent = String(index + 1).padStart(2, '0');
  scheduleRotation();
}

function setPaused(value) {
  paused = value;
  hero.classList.toggle('is-paused', paused);
  motionButton.setAttribute('aria-label', paused ? 'Görsel geçişlerini başlat' : 'Görsel geçişlerini duraklat');
  scheduleRotation();
}

sceneButtons.forEach((button, index) => button.addEventListener('click', () => {
  window.clearTimeout(rotation);
  showScene(index);
}));
motionButton.addEventListener('click', () => setPaused(!paused));
reducedMotion.addEventListener('change', () => setPaused(reducedMotion.matches));
document.addEventListener('visibilitychange', scheduleRotation);
setPaused(paused);

if ('IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.intersectionRatio >= 0.3;
    scheduleRotation();
  }, { threshold: 0.3 });
  heroObserver.observe(hero);

  const floatingWhatsApp = document.querySelector('[data-floating-whatsapp]');
  const inlineActions = document.querySelectorAll('.hero-actions, .sales-steps a, .contact-actions');
  const visibleActions = new Set();
  const contactObserver = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visibleActions.add(target);
      else visibleActions.delete(target);
    });
    floatingWhatsApp.hidden = visibleActions.size > 0;
  });
  inlineActions.forEach(action => contactObserver.observe(action));

  if (!reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.replace('will-reveal', 'is-revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('[data-reveal]').forEach(element => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.classList.add('will-reveal');
      revealObserver.observe(element);
    });
  }
}

const galleries = {
  cadde: [
    ['hero-render', 'Caddeye açılan köşe yapının mimari görseli'],
    ['cadde', 'Caddeye açılan köşe ve gri-beyaz cephe'],
    ['cadde-2', 'Aynı cephenin sokak seviyesinden görünümü'],
    ['cadde-3', 'Köşe balkonları ve farklı cephe malzemeleri'],
    ['cadde-4', 'Yapı sırasının cadde boyunca uzanan cephesi'],
    ['cadde-5', 'Cadde cephesine havadan bakış']
  ],
  'kirmizi-cati': [
    ['kirmizi-cati-render', 'Kırmızı çatı ve cam balkonların mimari görseli'],
    ['kirmizi-cati', 'Kırmızı çatı ve cam balkonların havadan görünümü'],
    ['kirmizi-cati-2', 'Çatı ve ön cephenin karşıdan görünümü'],
    ['kirmizi-cati-3', 'Cam balkonların sokak seviyesinden görünümü'],
    ['kirmizi-cati-4', 'Kırmızı çatılı yapının yan cephesi']
  ],
  'sari-cephe': [
    ['sari-cephe-render', 'Sarı şeritli cephenin mimari görseli'],
    ['sari-cephe', 'Sarı düşey şeritlerin belirlediği köşe cephe'],
    ['sari-cephe-2', 'Sarı cepheye ve çevresindeki çatılara havadan bakış'],
    ['sari-cephe-3', 'Pencerelerin ve cephe şeritlerinin sokak seviyesinden görünümü'],
    ['sari-cephe-4', 'Köşe yapının arka cephesi']
  ],
  'kose-yapi': [
    ['kose-yapi-render', 'Açık renk cepheli köşe yapının mimari görseli'],
    ['kose-yapi', 'Açık renk cephe ve koyu köşe balkonları'],
    ['kose-yapi-2', 'Köşe balkonlarının havadan yakın görünümü'],
    ['kose-yapi-3', 'Yapının sokakla buluştuğu ön cephe']
  ],
  'mert-bey': [
    ['mert-bey-render', 'Mert Bey Konağı’nın mimari görseli'],
    ['mert-bey', 'Mert Bey Konağı’nın sokaktan görünümü'],
    ['mert-bey-2', 'Cephe ve cam balkonların yakın görünümü']
  ],
  asya: [
    ['asya-render', 'Asya Apartmanı’nın mimari görseli'],
    ['asya-on-cephe', 'Asya Apartmanı’nın giriş cephesi'],
    ['asya-cephe', 'Asya Apartmanı’nın başka bir açıdan çekilen cephe fotoğrafı']
  ]
};

const gallery = document.querySelector('#gallery-dialog');
const galleryTitle = gallery.querySelector('#gallery-title');
const galleryImage = gallery.querySelector('[data-gallery-image]');
const galleryCaption = gallery.querySelector('[data-gallery-caption]');
const galleryCount = gallery.querySelector('[data-gallery-count]');
const projectInquiry = gallery.querySelector('[data-project-inquiry]');
const inquiryLink = new URL(projectInquiry.href);
const film = document.querySelector('#film-dialog');
const filmTitle = film.querySelector('#film-title');
const video = film.querySelector('video');
const filmDownload = video.querySelector('a');
let activeGallery;
let galleryIndex = 0;
let galleryMotion;

galleryImage.addEventListener('load', () => {
  if (!gallery.open || reducedMotion.matches || typeof galleryImage.animate !== 'function') return;
  galleryMotion?.cancel();
  galleryMotion = galleryImage.animate(
    [{ opacity: 0.3 }, { opacity: 1 }],
    { duration: 260, easing: 'ease-out' }
  );
});

function renderGallery(index) {
  galleryIndex = (index + activeGallery.length) % activeGallery.length;
  const [asset, caption] = activeGallery[galleryIndex];
  galleryImage.src = `assets/${asset}.webp`;
  galleryImage.alt = caption;
  galleryCaption.textContent = caption;
  galleryCount.textContent = `${galleryIndex + 1} / ${activeGallery.length}`;
}

function activateDialogLinks(selector, dialog, beforeOpen, afterOpen) {
  if (typeof dialog.showModal !== 'function') return;

  let opener;
  document.querySelectorAll(selector).forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      beforeOpen?.(link);
      dialog.showModal();
      scheduleRotation();
      afterOpen?.();
    });
  });

  dialog.querySelector('.close-button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    scheduleRotation();
  });
}

activateDialogLinks('[data-project]', gallery, link => {
  const name = link.querySelector('h3').textContent;
  activeGallery = galleries[link.dataset.project];
  galleryTitle.textContent = name;
  inquiryLink.searchParams.set('text', `Merhaba, ${name} için güncel fiyat ve proje detayları hakkında bilgi almak istiyorum.`);
  projectInquiry.href = inquiryLink.href;
  renderGallery(0);
});
gallery.querySelector('[data-gallery-prev]').addEventListener('click', () => renderGallery(galleryIndex - 1));
gallery.querySelector('[data-gallery-next]').addEventListener('click', () => renderGallery(galleryIndex + 1));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    renderGallery(galleryIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

activateDialogLinks('[data-open-film]', film, link => {
  const source = link.getAttribute('href');
  filmTitle.textContent = link.dataset.filmTitle;
  video.poster = link.dataset.filmPoster;
  if (video.getAttribute('src') !== source) video.src = source;
  filmDownload.href = source;
}, () => video.play().catch(() => {}));
film.addEventListener('close', () => video.pause());
document.querySelector('[data-year]').textContent = new Date().getFullYear();
