/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-product. Base: cards (2 columns: image + text).
 * Source: dyson.co.za PDP In-the-box section (.contents__body).
 * Row 1: block name. Each subsequent row is one card:
 *   Cell 1: image (mandatory).
 *   Cell 2: text — bold title + description paragraph.
 * A lead "main product" item (image + bold name, no description) precedes the
 * accessory tools grid. Each tool item (.whats-in-the-box__tool-title) carries
 * an image, a name (.whats-in-the-box__tool-name) and a description
 * (.toolDesc p), wrapped in an <a href="javascript:void(0);"> that must be
 * discarded (it produced the tripled-text / empty-link noise in the generic
 * import).
 * DM/Scene7 imgs are extracted as-is; dyson-dm-images transformer converts
 * them to carrier anchors in afterTransform.
 */
export default function parse(element, { document }) {
  const doc = document;
  const cells = [];

  const pushCard = (img, titleText, descText) => {
    if (!img && !titleText) return;
    let imageCell = '';
    if (img) {
      const p = doc.createElement('p');
      p.appendChild(img);
      imageCell = p;
    }
    const textCell = doc.createElement('div');
    if (titleText) {
      const strong = doc.createElement('strong');
      strong.textContent = titleText;
      const tp = doc.createElement('p');
      tp.appendChild(strong);
      textCell.appendChild(tp);
    }
    if (descText) {
      const dp = doc.createElement('p');
      dp.textContent = descText;
      textCell.appendChild(dp);
    }
    cells.push([imageCell, textCell]);
  };

  // Lead item: the main product (image + bold name), no description.
  const mainItem = element.querySelector('.contents__main .contents__item');
  if (mainItem) {
    const img = mainItem.querySelector('img');
    const name = mainItem.querySelector('.box_prod_name');
    pushCard(img, name ? name.textContent.trim() : '', '');
  }

  // Accessory tools grid.
  element.querySelectorAll('.whats-in-the-box__tool-title').forEach((tool) => {
    const img = tool.querySelector('.whats-in-the-box__tool-image, img');
    const name = tool.querySelector('.whats-in-the-box__tool-name');
    const desc = tool.querySelector('.toolDesc p, .toolDesc');
    pushCard(
      img,
      name ? name.textContent.trim() : '',
      desc ? desc.textContent.trim() : '',
    );
  });

  // Empty-block guard.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, {
    name: 'cards-product',
    cells,
  });
  element.replaceWith(block);
}
