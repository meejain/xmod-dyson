import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

const isMobile = window.matchMedia('(max-width: 899px)');

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  // load footer as fragment
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
  const fragment = await loadFragment(footerPath);

  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  while (fragment.firstElementChild) footer.append(fragment.firstElementChild);

  // Section 1 = link columns, section 2 = legal + copyright.
  const [columnsSection, legalSection] = footer.children;
  if (columnsSection) columnsSection.classList.add('footer-columns');
  if (legalSection) legalSection.classList.add('footer-legal');

  // The columns arrive as a flat list of <h2> + <ul> pairs inside a single
  // content wrapper. Group each heading with its list into its own column so
  // the grid has one item per column.
  if (columnsSection) {
    const source = columnsSection.querySelector('.default-content-wrapper') || columnsSection;
    let currentCol = null;
    [...source.children].forEach((el) => {
      if (el.tagName === 'H2') {
        currentCol = document.createElement('div');
        currentCol.classList.add('footer-column');
        columnsSection.append(currentCol);
      }
      if (currentCol) currentCol.append(el);
    });
    // Drop the now-empty source wrapper if it was a separate element.
    if (source !== columnsSection) source.remove();

    // Each column heading toggles its list on mobile (accordion).
    columnsSection.querySelectorAll(':scope > .footer-column').forEach((col) => {
      const heading = col.querySelector('h2');
      const list = col.querySelector('ul');
      if (heading && list) {
        heading.setAttribute('role', 'button');
        heading.setAttribute('tabindex', '0');
        col.setAttribute('aria-expanded', 'false');
        const toggle = () => {
          if (!isMobile.matches) return;
          const expanded = col.getAttribute('aria-expanded') === 'true';
          col.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        };
        heading.addEventListener('click', toggle);
        heading.addEventListener('keydown', (e) => {
          if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); toggle(); }
        });
      }
    });
  }

  // Reset accordion state when crossing the breakpoint.
  isMobile.addEventListener('change', () => {
    footer.querySelectorAll('.footer-column').forEach((col) => col.setAttribute('aria-expanded', 'false'));
  });

  block.append(footer);
}
