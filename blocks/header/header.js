import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

// media query match that indicates mobile/tablet width
const isDesktop = window.matchMedia('(min-width: 900px)');

function closeAllDropdowns(navSections, except) {
  navSections.querySelectorAll('.nav-drop[aria-expanded="true"]').forEach((drop) => {
    if (drop !== except) drop.setAttribute('aria-expanded', 'false');
  });
}

function toggleMenu(nav, forceExpanded = null) {
  const expanded = forceExpanded !== null
    ? !forceExpanded
    : nav.getAttribute('aria-expanded') === 'true';
  const button = nav.querySelector('.nav-hamburger button');
  document.body.style.overflowY = (expanded || isDesktop.matches) ? '' : 'hidden';
  nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  if (button) button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
}

const MOST_SEARCHED = [
  { t: 'Dyson Gen5detect™ cordless vacuums', href: '/products/vacuum-cleaners/dyson-gen5detect/overview' },
  { t: 'Dyson Cordless vacuums', href: '/products/vacuum-cleaners/cordless' },
  { t: 'Dyson Airstrait™ wet to dry straightener', href: '/products/hair-care/hair-straighteners' },
  { t: 'Dyson Airwrap™ multi-styler', href: '/products/hair-care/hair-stylers' },
  { t: 'Dyson Supersonic™ hair dryer', href: '/products/hair-care/hair-dryers' },
  { t: 'Dyson Purifiers & Humidifiers', href: '/products/air-treatment/purifiers' },
];

/**
 * Builds the full-screen search portal (black overlay with a large input and
 * "Most searched for" links). Opened from the header search trigger.
 */
function buildSearchPortal() {
  const portal = document.createElement('div');
  portal.className = 'nav-search-portal';
  portal.setAttribute('aria-hidden', 'true');
  const links = MOST_SEARCHED
    .map((l) => `<li><a href="${l.href}">${l.t}</a></li>`)
    .join('');
  portal.innerHTML = `
    <button type="button" class="nav-search-portal-close" aria-label="Close search"></button>
    <div class="nav-search-portal-inner">
      <form class="nav-search-portal-form" role="search" action="/catalogsearch/result/" method="get">
        <input type="search" name="q" placeholder="dyson.co.za" aria-label="Search" autocomplete="off">
        <button type="submit" class="nav-search-portal-submit" aria-label="Search"></button>
      </form>
      <p class="nav-search-portal-label">Most searched for</p>
      <ul class="nav-search-portal-list">${links}</ul>
    </div>`;
  return portal;
}

function openSearchPortal(portal) {
  portal.setAttribute('aria-hidden', 'false');
  document.body.style.overflowY = 'hidden';
  const input = portal.querySelector('input');
  if (input) input.focus();
}

function closeSearchPortal(portal) {
  portal.setAttribute('aria-hidden', 'true');
  document.body.style.overflowY = '';
}

/**
 * Builds the header search trigger (a button styled like a search box).
 */
function buildSearch(portal) {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'nav-search';
  trigger.setAttribute('aria-label', 'Search products and parts');
  trigger.innerHTML = `
    <span class="nav-search-icon"></span>
    <span class="nav-search-placeholder">Search products and parts</span>`;
  trigger.addEventListener('click', () => openSearchPortal(portal));
  return trigger;
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  // load nav as fragment
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/content/nav';
  const fragment = await loadFragment(navPath);

  // decorate nav DOM
  block.textContent = '';
  const nav = document.createElement('nav');
  nav.id = 'nav';
  while (fragment.firstElementChild) nav.append(fragment.firstElementChild);

  // Fragment sections (in order): brand, utility, main nav, tools.
  const classes = ['brand', 'utility', 'sections', 'tools'];
  classes.forEach((c, i) => {
    const section = nav.children[i];
    if (section) section.classList.add(`nav-${c}`);
  });

  // Dropdown behaviour for main nav items that contain a nested <ul>.
  const navSections = nav.querySelector('.nav-sections');
  if (navSections) {
    navSections.querySelectorAll(':scope .default-content-wrapper > ul > li').forEach((navItem) => {
      if (navItem.querySelector('ul')) {
        navItem.classList.add('nav-drop');
        navItem.setAttribute('aria-expanded', 'false');
        navItem.addEventListener('click', (e) => {
          // Let nested submenu links navigate normally.
          if (e.target.closest('ul')) return;
          const expanded = navItem.getAttribute('aria-expanded') === 'true';
          closeAllDropdowns(navSections, navItem);
          navItem.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        });
      }
    });
  }

  // Search: a trigger in the tools area opens a full-screen search portal.
  const portal = buildSearchPortal();
  const navTools = nav.querySelector('.nav-tools');
  if (navTools) navTools.prepend(buildSearch(portal));
  portal.querySelector('.nav-search-portal-close').addEventListener('click', () => closeSearchPortal(portal));
  portal.addEventListener('click', (e) => { if (e.target === portal) closeSearchPortal(portal); });
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && portal.getAttribute('aria-hidden') === 'false') closeSearchPortal(portal);
  });
  document.body.append(portal);

  // Hamburger for mobile.
  const hamburger = document.createElement('div');
  hamburger.classList.add('nav-hamburger');
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.addEventListener('click', () => toggleMenu(nav));
  nav.prepend(hamburger);
  nav.setAttribute('aria-expanded', 'false');

  // Reset menu/dropdown state when crossing the desktop breakpoint.
  isDesktop.addEventListener('change', () => {
    toggleMenu(nav, isDesktop.matches);
    if (navSections) closeAllDropdowns(navSections);
  });

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
