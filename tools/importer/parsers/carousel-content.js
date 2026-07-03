/* eslint-disable */
/* global WebImporter */
/**
 * Parser for carousel-content. Base: carousel.
 * Source: Dyson V8 Cyclone PDP — #scrollid...pdpourkeycarousel .carousel
 *         and #scrollid...engineeredcarousel .carousel
 * Structure (from library-description.txt): 2 columns, multiple rows.
 *   Row 1: block name.
 *   Each slide row: [image cell, text cell (title heading + description + optional CTA)].
 *
 * Note: the live page uses the slick carousel, which CLONES slides
 *   (.slick-slide.slick-cloned) for infinite looping. We must extract only the
 *   real slides once. We prefer .slick-slide:not(.slick-cloned); when slick has
 *   not run (raw source), we fall back to .rcc-template_N wrappers / any
 *   rich-content-component sections.
 * Generated: 2026-07-03
 */
export default function parse(element, { document }) {
  // Collect the rich-content-component section for each real (non-cloned) slide.
  const seen = new Set();
  const slideSections = [];

  const addSection = (section) => {
    if (section && !seen.has(section)) {
      seen.add(section);
      slideSections.push(section);
    }
  };

  // 1) Slick-rendered live DOM: real slides are .slick-slide, minus clones.
  const slickSlides = Array.from(
    element.querySelectorAll('.slick-slide:not(.slick-cloned)'),
  );
  if (slickSlides.length > 0) {
    slickSlides.forEach((slide) => {
      addSection(slide.querySelector('section.rich-content-component') || slide);
    });
  } else {
    // 2) Raw (un-decorated) source: slides are .rcc-template_N wrappers.
    const rawSlides = Array.from(
      element.querySelectorAll(':scope .carousel-slider > [class*="rcc-template"], :scope [class*="rcc-template"]'),
    );
    if (rawSlides.length > 0) {
      rawSlides.forEach((slide) => {
        addSection(slide.querySelector('section.rich-content-component') || slide);
      });
    } else {
      // 3) Last-resort fallback: every rich-content-component section.
      Array.from(element.querySelectorAll('section.rich-content-component')).forEach(addSection);
    }
  }

  const cells = [];

  slideSections.forEach((section) => {
    // Image cell — the slide's media image.
    const image = section.querySelector('.rcc__media img, picture img, img');

    // Text cell — title heading, description paragraph(s), optional CTA links.
    const textCell = [];
    const heading = section.querySelector(
      '.hgroup h1, .hgroup h2, .hgroup h3, .hgroup h4, h3[class*="title-size"], .rcc__content h3',
    );
    if (heading) textCell.push(heading);

    const descriptions = Array.from(
      section.querySelectorAll('.hgroup p.hgroup__content, .hgroup > p, .rcc__content p'),
    );
    descriptions.forEach((p) => {
      if (!textCell.includes(p)) textCell.push(p);
    });

    // Optional CTA links rendered at the bottom of the text cell.
    const ctaLinks = Array.from(section.querySelectorAll('.hgroup__action a, .rcc__content a'));
    ctaLinks.forEach((a) => {
      if (!textCell.includes(a)) textCell.push(a);
    });

    // Only emit a slide row when it has an image and/or text content.
    if (image || textCell.length > 0) {
      cells.push([image || '', textCell]);
    }
  });

  // Empty-block guard: nothing usable extracted — unwrap in place.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-content', cells });
  element.replaceWith(block);
}
