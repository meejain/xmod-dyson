import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  /* change to ul, li */
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-icon-card-image';
      else div.className = 'cards-icon-card-body';
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    // Icons are small square assets served by a Scene7/DAM host. Requesting a
    // large width returns a distorted rendition (width scaled, height capped at
    // native -> e.g. 2000x256). Point the image straight at a small square
    // rendition instead, and skip createOptimizedPicture's responsive sources.
    const url = new URL(img.src, window.location.href);
    if (url.hostname.includes('assetsadobe') || url.searchParams.has('wid') || url.searchParams.has('scl')) {
      url.searchParams.set('wid', '128');
      url.searchParams.delete('hei');
      // Preserve transparency for icons that are transparent PNGs
      // (e.g. white contact icons on a dark background). EDS may rewrite the
      // format to jpg upstream, so force png-alpha for .png sources.
      if (/\.png(\?|$)/i.test(url.pathname + url.search) || /\.png/i.test(url.pathname)) {
        url.searchParams.set('fmt', 'png-alpha');
      }
      img.src = url.toString();
      img.removeAttribute('srcset');
      const picture = img.closest('picture');
      if (picture) picture.querySelectorAll('source').forEach((s) => s.remove());
    } else {
      const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '128' }]);
      moveInstrumentation(img, optimizedPic.querySelector('img'));
      img.closest('picture').replaceWith(optimizedPic);
    }
  });
  block.textContent = '';
  block.append(ul);
}
