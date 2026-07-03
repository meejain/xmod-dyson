export default function decorate(block) {
  const [galleryCol, buyboxCol] = block.children[0].children;

  // ---- Gallery: main image + thumbnail strip ----
  galleryCol.classList.add('product-hero-gallery');
  const pictures = [...galleryCol.querySelectorAll('picture')];
  galleryCol.textContent = '';

  const main = document.createElement('div');
  main.className = 'product-hero-gallery-main';
  const thumbs = document.createElement('div');
  thumbs.className = 'product-hero-gallery-thumbs';

  pictures.forEach((pic, i) => {
    const slide = document.createElement('div');
    slide.className = 'product-hero-gallery-slide';
    if (i === 0) slide.classList.add('active');
    slide.append(pic);
    main.append(slide);

    const thumbImg = pic.querySelector('img');
    const thumb = document.createElement('button');
    thumb.className = 'product-hero-gallery-thumb';
    thumb.type = 'button';
    if (i === 0) thumb.classList.add('active');
    thumb.setAttribute('aria-label', `View image ${i + 1}`);
    if (thumbImg) {
      const t = document.createElement('img');
      t.src = thumbImg.src;
      t.alt = '';
      t.loading = 'lazy';
      thumb.append(t);
    }
    thumb.addEventListener('click', () => {
      main.querySelectorAll('.product-hero-gallery-slide').forEach((s) => s.classList.remove('active'));
      thumbs.querySelectorAll('.product-hero-gallery-thumb').forEach((s) => s.classList.remove('active'));
      slide.classList.add('active');
      thumb.classList.add('active');
    });
    thumbs.append(thumb);
  });

  galleryCol.append(main);
  if (pictures.length > 1) galleryCol.append(thumbs);

  // ---- Buybox ----
  buyboxCol.classList.add('product-hero-buybox');

  // Tag the price paragraph (a <p> whose only child is a <strong> that holds a
  // currency amount). Feature headings are also <p><strong> only-children, so
  // require a digit to avoid mis-tagging them.
  [...buyboxCol.querySelectorAll('p')].forEach((p) => {
    if (p.childElementCount === 1 && p.firstElementChild.tagName === 'STRONG'
      && p.textContent.trim() === p.firstElementChild.textContent.trim()
      && /\d/.test(p.textContent)) {
      p.classList.add('product-hero-price');
    }
  });

  // Tag the Add to basket CTA (last standalone link).
  const cta = buyboxCol.querySelector('p:last-child a');
  if (cta) cta.classList.add('product-hero-cta');
}
