/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-icon. Base: cards.
 * Source: dyson.co.za homepage. Two instances:
 *   1. .rtb-icon-set  (reasons-to-buy icon set)
 *   2. .contact__methods (contact methods footer)
 * Structure (from library-description.txt): 2 columns, multiple rows.
 *   Row 1: block name.
 *   Each subsequent row = one card:
 *     Cell 1: icon/image (mandatory).
 *     Cell 2: text content — title (heading) + description, or a linked label.
 * DM/Scene7 imgs are extracted as-is; dyson-dm-images transformer converts
 * them to carrier anchors in afterTransform.
 */
export default function parse(element, { document }) {
  const cells = [];

  // Instance A: reasons-to-buy icon set — cards live in ul.rtb-modal-list > li.
  const rtbItems = Array.from(element.querySelectorAll('ul.rtb-modal-list > li'));
  // Instance B: contact methods — cards live in ul > li.footer__component.
  const contactItems = Array.from(element.querySelectorAll('li.footer__component'));

  if (rtbItems.length > 0) {
    rtbItems.forEach((li) => {
      const img = li.querySelector('.icon-info__icon img, img');
      const title = li.querySelector('.icon-info__title, h3, h4');
      const desc = li.querySelector('.icon-info__text, p');
      if (!img && !title && !desc) return;

      const textCell = [];
      if (title) textCell.push(title);
      if (desc) textCell.push(desc);
      cells.push([img || '', textCell]);
    });
  } else if (contactItems.length > 0) {
    contactItems.forEach((li) => {
      const img = li.querySelector('.contact__methods__link img, img');
      // Visible label + link live in .contact__methods__text.
      const textEl = li.querySelector('.contact__methods__text');
      const textCell = [];
      if (textEl) {
        textCell.push(textEl);
      }
      if (!img && textCell.length === 0) return;
      cells.push([img || '', textCell.length ? textCell : '']);
    });
  }

  // Empty-block guard: no cards means nothing to render.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon', cells });
  element.replaceWith(block);
}
