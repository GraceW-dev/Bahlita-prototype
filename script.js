const body = document.body;
const header = document.querySelector('.site-header');
const nav = document.querySelector('.nav');
const menu = document.querySelector('.menu-toggle');
const backTop = document.querySelector('.back-to-top');
const progress = document.querySelector('.scroll-progress span');

function closeMenu(){
  nav?.classList.remove('open');
  menu?.classList.remove('is-open');
  menu?.setAttribute('aria-expanded','false');
  body.classList.remove('no-scroll');
}

menu?.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  if(window.innerWidth <= 900) body.classList.toggle('no-scroll', open);
});

document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', closeMenu));
window.addEventListener('resize', () => { if(window.innerWidth > 900) closeMenu(); });

document.getElementById('year').textContent = new Date().getFullYear();

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

const counters = document.querySelectorAll('[data-count]');
let countersStarted = false;
function animateCounters(){
  if(countersStarted) return;
  countersStarted = true;
  counters.forEach(counter => {
    const target = Number(counter.dataset.count);
    const duration = target > 1000 ? 1300 : 900;
    const start = performance.now();
    function tick(now){
      const progressValue = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      counter.textContent = Math.round(target * eased).toLocaleString();
      if(progressValue < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
const heroStats = document.querySelector('.hero-stats');
if(heroStats) new IntersectionObserver(entries => { if(entries[0].isIntersecting) animateCounters(); }, {threshold:.5}).observe(heroStats);

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    }
  });
}, {rootMargin:'-35% 0px -55% 0px', threshold:0});
sections.forEach(section => sectionObserver.observe(section));

function updateScrollUI(){
  const scrollTop = window.scrollY;
  const total = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${total > 0 ? (scrollTop / total) * 100 : 0}%`;
  header?.classList.toggle('scrolled', scrollTop > 12);
  backTop?.classList.toggle('show', scrollTop > 650);
}
window.addEventListener('scroll', updateScrollUI, {passive:true});
updateScrollUI();
backTop?.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));

const filters = [...document.querySelectorAll('.filter')];
const galleryItems = [...document.querySelectorAll('.gallery-item')];
filters.forEach(filter => filter.addEventListener('click', () => {
  filters.forEach(f => { f.classList.remove('active'); f.setAttribute('aria-selected','false'); });
  filter.classList.add('active');
  filter.setAttribute('aria-selected','true');
  const category = filter.dataset.filter;
  galleryItems.forEach(item => {
    const show = category === 'all' || item.dataset.category === category;
    item.classList.toggle('is-hidden', !show);
  });
}));

const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('p');
let current = 0;
let visibleItems = galleryItems;
let lastFocused = null;

function openLightbox(item){
  visibleItems = galleryItems.filter(i => !i.classList.contains('is-hidden'));
  current = Math.max(0, visibleItems.indexOf(item));
  lastFocused = document.activeElement;
  updateLightbox();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden','false');
  body.classList.add('no-scroll');
  lightbox.querySelector('.lightbox-close').focus();
}
function updateLightbox(){
  const item = visibleItems[current];
  if(!item) return;
  lightboxImg.src = item.dataset.image;
  lightboxImg.alt = item.querySelector('img').alt;
  lightboxCaption.textContent = item.dataset.caption;
}
function closeLightbox(){
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden','true');
  lightboxImg.src = '';
  body.classList.remove('no-scroll');
  lastFocused?.focus();
}
function stepLightbox(direction){
  if(!visibleItems.length) return;
  current = (current + direction + visibleItems.length) % visibleItems.length;
  updateLightbox();
}
galleryItems.forEach(item => item.addEventListener('click', () => openLightbox(item)));
lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.querySelector('.lightbox-prev').addEventListener('click', () => stepLightbox(-1));
lightbox.querySelector('.lightbox-next').addEventListener('click', () => stepLightbox(1));
lightbox.addEventListener('click', e => { if(e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
  if(!lightbox.classList.contains('open')) return;
  if(e.key === 'Escape') closeLightbox();
  if(e.key === 'ArrowLeft') stepLightbox(-1);
  if(e.key === 'ArrowRight') stepLightbox(1);
});
