/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Dyson (dyson.co.za) site-wide cleanup.
 *
 * All selectors are taken from the captured DOM in migration-work/cleaned.html.
 * The scraper already stripped the site shell (header, footer, nav, cookie
 * consent, Magento mini-cart / search chrome) leaving only
 * <main id="maincontent">, so this transformer focuses on the remaining
 * non-authorable elements found inside the content:
 *   - carousel slider paddle buttons (js-paddle-prev / js-paddle-next)
 *   - stray <link>/<noscript>/<iframe>/<source> nodes
 *   - lazy-loading / tabindex / role / aria attributes that add noise to the import
 */

const TransformHook = {
  beforeTransform: 'beforeTransform',
  afterTransform: 'afterTransform',
};

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Remove promo countdown containers that are collapsed (height:0, expired
    // offer) on the source and must not appear in the migrated content — e.g.
    // the Black Friday countdown (#scrollidcountdownblackfriday) and the empty
    // countdown CSS holder (#scrollidcountdowncss).
    WebImporter.DOMUtils.remove(element, [
      '#scrollidcountdownblackfriday',
      '#scrollidcountdowncss',
    ]);
  }

  if (hookName === TransformHook.afterTransform) {
    // Non-authorable interactive chrome and safe-to-remove elements.
    // Found in cleaned.html:
    //   line 16: <button class="sub-category-nav-slider__prev js-paddle-prev">
    //            <button class="sub-category-nav-slider__next js-paddle-next">
    //   line 6:  <link rel="canonical">
    WebImporter.DOMUtils.remove(element, [
      '.js-paddle-prev',
      '.js-paddle-next',
      '.sub-category-nav-slider__prev',
      '.sub-category-nav-slider__next',
      'link',
      'noscript',
      'iframe',
      'source',
    ]);

    // Clean noise attributes left on content elements.
    element.querySelectorAll('*').forEach((el) => {
      el.removeAttribute('loading');
      el.removeAttribute('tabindex');
      el.removeAttribute('height-applied');
      el.removeAttribute('data-row-target');
    });

    // Hero background video is handled entirely client-side in hero-banner.js
    // (the megadays hero is identified by its "VideoFallback" fallback image and
    // the self-hosted /videos/hero-megadays.mp4 is injected as a background
    // <video>). Nothing to author into the content here.

    // Section styling: the contact section (#scrollidcontactusfooter) renders on
    // a full-bleed dark background (#242424, white text) on the source. Wrap it in
    // its own EDS section by inserting a section break before it and appending a
    // section-metadata block (Style = dark) after it. The disclaimers that precede
    // it stay on the default (white) section.
    const doc = element.ownerDocument;

    // Helper: isolate a source section into its own EDS section with a
    // background style. A section break (<hr>) is inserted BEFORE it, the
    // Section Metadata block (Style = value) is appended as the section's last
    // block, and a trailing <hr> closes the section so following content starts
    // a fresh (default/white) section. Without the trailing break the styled
    // background would bleed onto every following sibling until the next break.
    // md2da recognises the block built via WebImporter.Blocks.createBlock.
    const styleSection = (sectionEl, styleValue, closeAfter = true) => {
      if (!sectionEl) return;
      sectionEl.parentNode.insertBefore(doc.createElement('hr'), sectionEl);
      const metaBlock = WebImporter.Blocks.createBlock(doc, {
        name: 'Section Metadata',
        cells: [['Style', styleValue]],
      });
      sectionEl.insertAdjacentElement('afterend', metaBlock);
      if (closeAfter) {
        metaBlock.insertAdjacentElement('afterend', doc.createElement('hr'));
      }
    };

    // Reasons-to-buy renders on a full-bleed light-grey band (#fbfbfb) on the
    // source; isolate it into its own grey section (the following banners and
    // promos return to the default white background).
    styleSection(element.querySelector('#scrollidreasonstobuy-allproductstop-june2020'), 'grey');

    // Contact section renders full-bleed dark (#242424, white text) on source.
    // It is the last section, so no trailing break is needed.
    styleSection(element.querySelector('#scrollidcontactusfooter'), 'dark', false);

    // Product-page specifications table sits in a grey container
    // (.spec-container / clr-dy-grey-05-fill) on the source; give it a grey
    // section. Only present on PDP templates (selector no-ops elsewhere).
    styleSection(element.querySelector('.spec-container'), 'grey');
  }
}
