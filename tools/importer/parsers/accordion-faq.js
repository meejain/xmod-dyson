/* eslint-disable */
/* global WebImporter */
/**
 * Parser for accordion-faq. Base: accordion.
 * Source: Dyson V8 Cyclone PDP — three instance shapes:
 *   1) #scrollid...pdpfaqs — .faqs-dropdown with a leading <h2> and many
 *      .faqs-collapsible items (title = p.faqs-collapsible__questions,
 *      content = .faqs-dropdown-collapsible__content).
 *   2) #scrollid...pdpproductdescriptionaccordion  and
 *   3) #scrollid...motorbarpdpdiscoveraccordion — .accordion-module__dropdown
 *      with .accordion-module-collapsible items (title =
 *      .accordion-module-collapsible__questions, content =
 *      .accordion-module-dropdown-collapsible__content).
 *
 * Structure (from library-description.txt): 2 columns, multiple rows.
 *   Row 1: block name.
 *   Each item row: [title cell, content cell].
 * A leading section heading (e.g. "Frequently asked questions") is emitted as
 * default content immediately before the block, not as a table row.
 * Generated: 2026-07-03
 */
export default function parse(element, { document }) {
  // Leading section heading (default content), if present.
  const leadingHeading = element.querySelector(':scope h1, :scope h2, .faqs-dropdown__main h1, .faqs-dropdown__main h2');

  // Collect accordion items from either structure.
  const items = Array.from(element.querySelectorAll('.faqs-collapsible, .accordion-module-collapsible'));

  const cells = [];

  items.forEach((item) => {
    // Title — prefer the specific question/label text element (avoids pulling in
    // the chevron SVG that lives in the button/heading wrapper). Fall back to the
    // heading or button when the specific text element is absent.
    const titleEl = item.querySelector(
      '.faqs-collapsible__questions, .accordion-module-collapsible__questions',
    ) || item.querySelector('.accordion__heading-text, button');

    // Content — the collapsible body.
    const contentEl = item.querySelector(
      '.faqs-dropdown-collapsible__content, .accordion-module-dropdown-collapsible__content, [id^="faq-content"]',
    );

    // Build cells; keep 2 columns even if one side is missing (pad with '').
    const titleCell = titleEl || '';
    const contentCell = contentEl || '';

    if (titleEl || contentEl) {
      cells.push([titleCell, contentCell]);
    }
  });

  // Empty-block guard: no accordion items found — unwrap in place.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion-faq', cells });

  // Emit the leading heading as default content before the block.
  if (leadingHeading) {
    element.replaceWith(leadingHeading, block);
  } else {
    element.replaceWith(block);
  }
}
