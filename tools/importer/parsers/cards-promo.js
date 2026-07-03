/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-promo. Base: cards.
 * Source: dyson.co.za homepage (.promos__list).
 * Structure (from library-description.txt): 2 columns, multiple rows.
 *   Row 1: block name.
 *   Each subsequent row = one card:
 *     Cell 1: image (mandatory) — here a linked image (<a><img></a>).
 *     Cell 2: text content — the promo copy (bold title + description).
 * Four promo cards, each a linked image + description paragraph.
 * DM/Scene7 imgs are extracted as-is; dyson-dm-images transformer converts
 * them (incl. linked imgs) to carrier anchors in afterTransform.
 */
export default function parse(element, { document }) {
  const items = Array.from(element.querySelectorAll('li > .promos__item, .promos__item'));

  const cells = [];

  items.forEach((item) => {
    // Linked image lives inside .promos__item__title.
    const linkedImageAnchor = item.querySelector('.promos__item__title a');
    const img = item.querySelector('.promos__item__title img, .promos__item__media img, img');
    // Description copy (bold heading + text) lives in .promos__item__copy.
    const copy = item.querySelector('p.promos__item__copy, .promo__description-block p');

    if (!img && !copy) return; // nothing meaningful in this card

    // Cell 1: prefer the linked image (round-trips as a linked DM image);
    // fall back to a bare img if no anchor is present.
    const imageCell = linkedImageAnchor || img || '';

    // Cell 2: promo description.
    const textCell = copy || '';

    cells.push([imageCell, textCell]);
  });

  // Empty-block guard: no cards means nothing to render.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-promo', cells });
  element.replaceWith(block);
}
