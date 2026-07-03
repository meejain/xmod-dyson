/**
 * Hero Banner block.
 *
 * Authored structure (2 rows, single cell each):
 *   row 1: background media (picture/img)
 *   row 2: text content (eyebrow, heading, paragraph, CTA link)
 *
 * The block renders the media as a full-bleed background layer with the
 * text content overlaid, left-aligned, within a centered max-width column.
 * Text colour follows the media brightness: dark media -> white text
 * (default), light media -> dark text (`.light` variant).
 */

function markMediaRow(block) {
  const rows = [...block.children];
  const mediaRow = rows.find((row) => row.querySelector(':scope picture, :scope img'));
  const contentRow = rows.find((row) => row !== mediaRow);

  if (mediaRow) mediaRow.classList.add('hero-banner-media');
  else block.classList.add('no-image');

  if (contentRow) contentRow.classList.add('hero-banner-content');
  return { mediaRow, contentRow };
}

/**
 * Map of background videos keyed by a substring of the hero's fallback image.
 * The source hero plays a looping, muted Brightcove MP4 behind the text with a
 * JPG fallback; the signed Brightcove URL expires, so the asset is self-hosted.
 */
const BACKGROUND_VIDEOS = [
  { match: 'VideoFallback', src: '/videos/hero-megadays.mp4' },
  { match: 'WEB-285M-SIGNPOST-FALLBACK', src: '/videos/pdp-fade-free.mp4' },
  { match: 'WEB-285M-PDP-FALLBACK-IMAGE-MODULE-5', src: '/videos/pdp-power-modes.mp4' },
];

/**
 * If this hero's fallback image matches a known background-video hero, render
 * the self-hosted video as a looping, muted, autoplaying background layer,
 * keeping the still image as poster/fallback beneath it.
 */
function decorateBackgroundVideo(block, mediaRow) {
  if (!mediaRow) return;
  const img = mediaRow.querySelector('img');
  if (!img) return;
  const imgSrc = img.getAttribute('src') || img.currentSrc || img.src || '';
  const match = BACKGROUND_VIDEOS.find((v) => imgSrc.includes(v.match));
  if (!match) return;

  const video = document.createElement('video');
  video.className = 'hero-banner-video';
  video.setAttribute('autoplay', '');
  video.setAttribute('loop', '');
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.setAttribute('preload', 'none');
  video.muted = true;
  if (img.currentSrc || img.src) {
    video.setAttribute('poster', img.currentSrc || img.src);
  }
  const source = document.createElement('source');
  source.setAttribute('src', match.src);
  source.setAttribute('type', 'video/mp4');
  video.append(source);

  mediaRow.append(video);
  block.classList.add('has-video');
}

function decorateCta(contentRow) {
  if (!contentRow) return;
  // The CTA is the last standalone link in the content cell. EDS does not
  // auto-button it here (mixed content / nested images), so style it as a
  // button explicitly.
  const links = [...contentRow.querySelectorAll('a')];
  const cta = links[links.length - 1];
  if (cta && !cta.querySelector('img')) {
    cta.classList.add('button');
    const p = cta.closest('p');
    if (p) p.classList.add('button-container');
  }
}

function detectTheme(block, mediaRow) {
  const img = mediaRow && mediaRow.querySelector('img');
  if (!img) return;

  const sampleFrom = (source) => {
    try {
      const w = 40;
      const h = 40;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      // Sample the top-left region where the text overlay sits.
      const sw = source.naturalWidth * 0.4;
      const sh = source.naturalHeight * 0.6;
      ctx.drawImage(source, 0, 0, sw, sh, 0, 0, w, h);
      const { data } = ctx.getImageData(0, 0, w, h);
      let total = 0;
      for (let i = 0; i < data.length; i += 4) {
        total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      const avg = total / (data.length / 4);
      if (avg > 150) block.classList.add('light');
      return true;
    } catch (e) {
      // Cross-origin taint: fall through to a CORS-enabled reload.
      return false;
    }
  };

  const run = () => {
    // The page <img> is loaded without crossOrigin, so its pixels are
    // canvas-tainted. Reload the same source with CORS to sample it.
    const src = img.currentSrc || img.src;
    if (!src) return;
    const probe = new Image();
    probe.crossOrigin = 'anonymous';
    probe.onload = () => sampleFrom(probe);
    probe.src = src;
  };

  if (img.complete && img.naturalWidth) run();
  else img.addEventListener('load', run, { once: true });
}

export default function decorate(block) {
  const { mediaRow, contentRow } = markMediaRow(block);
  decorateBackgroundVideo(block, mediaRow);
  decorateCta(contentRow);
  detectTheme(block, mediaRow);
}
