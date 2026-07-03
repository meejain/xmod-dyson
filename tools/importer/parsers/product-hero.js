/* eslint-disable */
/* global WebImporter */
/**
 * Parser for product-hero. Base: columns (2-column gallery + buybox).
 * Source: dyson.co.za PDP (.hero.hero--product-variant--perfect).
 * The source hero is a commerce widget carrying a lot of non-authorable
 * chrome (reviews modal, loading spinner, hidden mobile duplicate, video
 * players). This parser keeps only:
 *   Left cell  — the product gallery images (main slider slides).
 *   Right cell — the buybox: New badge, product title, feature claim
 *                groups, stock status, price (current/was/save) and the
 *                Add to basket CTA.
 * DM/Scene7 imgs are extracted as-is; dyson-dm-images transformer converts
 * them to carrier anchors in afterTransform.
 */
export default function parse(element, { document }) {
  const doc = document;

  // ---- Left: gallery images (main slides only, skip thumbnails/video) ----
  const gallery = doc.createElement('div');
  const seen = new Set();
  element
    .querySelectorAll('.pdp-gallery-slider .slider-single .slider__list__slide .slide-image img, .pdp-gallery-slider .slider-single .slider__list__slide > img')
    .forEach((img) => {
      const src = img.getAttribute('src');
      if (!src || seen.has(src)) return;
      seen.add(src);
      const p = doc.createElement('p');
      p.appendChild(img);
      gallery.appendChild(p);
    });

  // ---- Right: buybox ----
  const buybox = doc.createElement('div');
  const info = element.querySelector('.product__info__section .product__info') || element;

  // Badge (New / New technology)
  const newLabel = info.querySelector('.new-product-label span');
  const badge = info.querySelector('.product-badge');
  if (newLabel || badge) {
    const badgeP = doc.createElement('p');
    if (newLabel) {
      const em = doc.createElement('em');
      em.textContent = newLabel.textContent.trim();
      badgeP.appendChild(em);
    }
    if (badge) {
      if (badgeP.childNodes.length) badgeP.appendChild(doc.createTextNode(' '));
      badgeP.appendChild(doc.createTextNode(badge.textContent.trim()));
    }
    buybox.appendChild(badgeP);
  }

  // Title
  const title = info.querySelector('.hgroup__prefix span, .hgroup__prefix');
  if (title) {
    const h2 = doc.createElement('h2');
    h2.textContent = title.textContent.trim();
    buybox.appendChild(h2);
  }

  // Feature claim groups (intro line + bold headings + bullet lists)
  element.querySelectorAll('.product__claims__features .product__claims__features__feature').forEach((feature) => {
    feature.querySelectorAll('p, ul').forEach((node) => {
      if (node.tagName === 'P' && !node.textContent.trim() && !node.querySelector('img')) return;
      buybox.appendChild(node.cloneNode(true));
    });
  });

  // Stock status
  const stock = element.querySelector('.product_stock_status');
  if (stock && stock.textContent.trim()) {
    const stockP = doc.createElement('p');
    stockP.textContent = stock.textContent.trim();
    buybox.appendChild(stockP);
  }

  // Price (current / was / save)
  const priceNow = element.querySelector('.price__is .price-wrapper');
  const priceWas = element.querySelector('.price__was .price-wrapper');
  const priceSave = element.querySelector('.price__save .price');
  if (priceNow) {
    const nowP = doc.createElement('p');
    const strong = doc.createElement('strong');
    strong.textContent = priceNow.textContent.trim();
    nowP.appendChild(strong);
    buybox.appendChild(nowP);
  }
  if (priceWas || priceSave) {
    const subP = doc.createElement('p');
    if (priceWas) {
      const del = doc.createElement('del');
      del.textContent = `Was ${priceWas.textContent.trim()}`;
      subP.appendChild(del);
    }
    if (priceSave) {
      if (subP.childNodes.length) subP.appendChild(doc.createTextNode(' '));
      const em = doc.createElement('em');
      em.textContent = `Save ${priceSave.textContent.trim()}`;
      subP.appendChild(em);
    }
    buybox.appendChild(subP);
  }

  // Add to basket CTA
  // The source markup is heavily malformed; a real browser often drops the
  // inner <span> and reparents the add-to-cart <form>, so target the button
  // itself and fall back to a document-wide lookup.
  const cartBtn = element.querySelector('.product__action__add-to-cart, button.toCart')
    || doc.querySelector('.product__action__add-to-cart, button.toCart');
  const cartText = cartBtn ? cartBtn.textContent.trim() : '';
  if (cartText) {
    const ctaP = doc.createElement('p');
    const a = doc.createElement('a');
    a.setAttribute('href', 'https://www.dyson.co.za/checkout/cart/');
    a.textContent = cartText;
    ctaP.appendChild(a);
    buybox.appendChild(ctaP);
  }

  // Empty-block guard.
  if (!gallery.childNodes.length && !buybox.childNodes.length) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, {
    name: 'product-hero',
    cells: [[gallery, buybox]],
  });
  element.replaceWith(block);
}
