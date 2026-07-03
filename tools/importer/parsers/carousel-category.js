/* eslint-disable */
/* global WebImporter */
/**
 * Parser for carousel-category. Base: carousel.
 * Source: dyson.co.za homepage (.sub-category-nav__wrapper).
 * Structure (from library-description.txt): 2 columns, multiple rows.
 *   Row 1: block name.
 *   Each subsequent row = one slide:
 *     Cell 1: image (mandatory, image only).
 *     Cell 2: text content — here the linked category label (CTA).
 * Six category tiles: each is a linked image + label text.
 * DM/Scene7 imgs are extracted as-is; dyson-dm-images transformer converts
 * them to carrier anchors in afterTransform.
 */
export default function parse(element, { document }) {
  const items = Array.from(element.querySelectorAll('ul.sub-category-nav > li.sub-category-nav__list, li.sub-category-nav__list'));

  const cells = [];

  items.forEach((li) => {
    const link = li.querySelector('a.sub-category-nav__link, a');
    const img = li.querySelector('img.sub-category__image, img');
    // Prefer the primary label; fall back to the secondary label div.
    let labelText = '';
    const primaryLabel = li.querySelector('.sub-category-nav__txt');
    const secondaryLabel = li.querySelector('.sub-category-nav-label__txt');
    if (primaryLabel && primaryLabel.textContent.trim()) {
      labelText = primaryLabel.textContent.trim();
    } else if (secondaryLabel && secondaryLabel.textContent.trim()) {
      labelText = secondaryLabel.textContent.trim();
    }

    if (!img) return; // image is mandatory for a slide

    // Cell 2: linked category label as a CTA (preserves the destination href).
    let textCell = '';
    if (link && link.getAttribute('href') && labelText) {
      const cta = document.createElement('a');
      cta.setAttribute('href', link.getAttribute('href'));
      cta.textContent = labelText;
      textCell = cta;
    } else if (labelText) {
      textCell = labelText;
    }

    cells.push([img, textCell]);
  });

  // Empty-block guard: no slides means nothing to render.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-category', cells });
  element.replaceWith(block);
}
