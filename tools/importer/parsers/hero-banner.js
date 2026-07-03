/* eslint-disable */
/* global WebImporter */
/**
 * Parser for hero-banner. Base: hero.
 * Source: dyson.co.za homepage (section.rich-content-component).
 * Structure (from library-description.txt): 1 column, 3 rows.
 *   Row 1: block name.
 *   Row 2: background image (optional picture/img).
 *   Row 3: title (heading), subheading, CTA — all in one cell.
 * Handles 3 instances: video hero banner and two static promo banners.
 * DM/Scene7 img elements are extracted as-is; dyson-dm-images transformer
 * converts them to carrier anchors in afterTransform.
 */
export default function parse(element, { document }) {
  // Background image: video hero uses picture.rcc-media-picture directly on the
  // section; static banners nest the picture inside .rcc__media .image.
  const bgPicture = element.querySelector('picture.rcc-media-picture, .rcc__media picture, .rcc__media img');
  const bgImage = bgPicture && bgPicture.tagName === 'PICTURE'
    ? (bgPicture.querySelector('img') || bgPicture)
    : bgPicture;

  // Optional in-content logo/motif image (e.g. Piston Animal static banner).
  const logoImage = element.querySelector('.rcc__image img');

  // Text content lives inside .hgroup.
  const eyebrow = element.querySelector('.hgroup h5');
  const title = element.querySelector('.hgroup h1, .hgroup h2, .hgroup h3');
  const subheading = element.querySelector('.hgroup p.hgroup__content, .hgroup > p');
  const ctaLinks = Array.from(element.querySelectorAll('.hgroup__action a.button, .hgroup__action a'));

  // Empty-block guard: no title and no CTA means nothing meaningful to render.
  if (!title && ctaLinks.length === 0 && !subheading) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const cells = [];

  // Row 2: background image (only if present).
  if (bgImage) {
    cells.push([bgImage]);
  }

  // Row 3: single cell holding title, subheading, CTA(s).
  const contentCell = [];
  if (logoImage) contentCell.push(logoImage);
  if (eyebrow) contentCell.push(eyebrow);
  if (title) contentCell.push(title);
  if (subheading) contentCell.push(subheading);
  contentCell.push(...ctaLinks);
  cells.push([contentCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-banner', cells });
  element.replaceWith(block);
}
