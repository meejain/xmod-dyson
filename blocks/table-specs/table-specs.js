/*
 * Table Specs Block
 * Renders a product specification set as a wrapping grid of items.
 * Each authored row is one spec: cell 1 = label, cell 2 = value.
 * Mirrors the Dyson PDP "Specifications" layout (stacked label + value,
 * 2 columns on mobile, 4 columns on desktop, thin divider under each item).
 */

import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const list = document.createElement('dl');
  list.className = 'spec-set';

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const labelCell = cells[0];
    const valueCell = cells[1];

    const item = document.createElement('div');
    item.className = 'spec-item';
    moveInstrumentation(row, item);

    const label = document.createElement('dt');
    label.className = 'spec-label';
    if (labelCell) label.innerHTML = labelCell.innerHTML;

    const value = document.createElement('dd');
    value.className = 'spec-value';
    if (valueCell) value.innerHTML = valueCell.innerHTML;

    item.append(label, value);
    list.append(item);
  });

  block.replaceChildren(list);
}
