/* eslint-disable */
/* global WebImporter */
/**
 * Parser for table-specs. Base: table.
 * Source: Dyson V8 Cyclone PDP — #maincontent .column.main > div.spec-container
 *   A specifications block with a leading <h2>Specifications</h2> title and a set
 *   of spec items: .spec-set__item > span.spec > (strong.spec__label + em.spec__data).
 *
 * Structure (from library-description.txt): first row = block name; each
 * subsequent row = a data row. Here we build a 2-column table: [label, value],
 * one row per spec item. The "Specifications" heading is emitted as default
 * content immediately before the block, not as a table row.
 * Generated: 2026-07-03
 */
export default function parse(element, { document }) {
  // Leading section heading (default content), if present.
  const heading = element.querySelector('.spec-set__title, :scope h1, :scope h2');

  // One row per specification item.
  const items = Array.from(element.querySelectorAll('.spec-set__item'));

  const cells = [];

  items.forEach((item) => {
    const labelEl = item.querySelector('.spec__label');
    const valueEl = item.querySelector('.spec__data .spec__text, .spec__data, .spec__text');

    const label = labelEl ? labelEl.textContent.trim() : '';
    const value = valueEl ? valueEl.textContent.trim() : '';

    // Keep 2 columns even if a side is empty (pad with '').
    if (label || value) {
      cells.push([label, value]);
    }
  });

  // Empty-block guard: no spec rows found — unwrap in place.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'table-specs', cells });

  // Emit the "Specifications" heading as default content before the block.
  if (heading) {
    element.replaceWith(heading, block);
  } else {
    element.replaceWith(block);
  }
}
