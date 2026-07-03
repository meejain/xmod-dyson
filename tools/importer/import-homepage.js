/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import heroBannerParser from './parsers/hero-banner.js';
import carouselCategoryParser from './parsers/carousel-category.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsPromoParser from './parsers/cards-promo.js';

// TRANSFORMER IMPORTS
import dysonCleanupTransformer from './transformers/dyson-cleanup.js';
import dysonDmImagesTransformer from './transformers/dyson-dm-images.js';

// PARSER REGISTRY
const parsers = {
  'hero-banner': heroBannerParser,
  'carousel-category': carouselCategoryParser,
  'cards-icon': cardsIconParser,
  'cards-promo': cardsPromoParser,
};

// TRANSFORMER REGISTRY
const transformers = [
  dysonCleanupTransformer,
  dysonDmImagesTransformer,
];

// PAGE TEMPLATE CONFIGURATION - Embedded from page-templates.json
const PAGE_TEMPLATE = {
  name: 'homepage',
  description: 'Dyson South Africa homepage with video hero banner, category cards carousel, reasons-to-buy icons, promotional static banners, disclaimers, and contact section',
  urls: [
    'https://www.dyson.co.za/',
  ],
  blocks: [
    {
      name: 'hero-banner',
      instances: [
        '#scrollidmegadays2025homepagevideoherobanner section.rich-content-component',
        '#scrollidhaircareairwrapceramicpinkhomepagestaticbanner section.rich-content-component',
        '#scrollidhomepagepistonanimalds60static section.rich-content-component',
      ],
    },
    {
      name: 'carousel-category',
      instances: [
        '#scrollidhomepagecategoriescards .sub-category-nav__wrapper',
      ],
    },
    {
      name: 'cards-icon',
      instances: [
        '#scrollidreasonstobuy-allproductstop-june2020 .rtb-icon-set',
        '#scrollidcontactusfooter .contact__methods',
      ],
    },
    {
      name: 'cards-promo',
      instances: [
        '#scrollidpartialwidthhome .promos__list',
      ],
    },
  ],
  sections: [
    {
      id: 'scrollidcontactusfooter',
      name: 'Contact us',
      selector: '#scrollidcontactusfooter',
      style: 'dark',
      blocks: ['cards-icon'],
      defaultContent: ['#scrollidcontactusfooter .contact__title'],
    },
  ],
};

/**
 * Execute all page transformers for a specific hook
 */
function executeTransformers(hookName, element, payload) {
  const enhancedPayload = {
    ...payload,
    template: PAGE_TEMPLATE,
  };

  transformers.forEach((transformerFn) => {
    try {
      transformerFn.call(null, hookName, element, enhancedPayload);
    } catch (e) {
      console.error(`Transformer failed at ${hookName}:`, e);
    }
  });
}

/**
 * Find all blocks on the page based on the embedded template configuration
 */
function findBlocksOnPage(document, template) {
  const pageBlocks = [];

  template.blocks.forEach((blockDef) => {
    blockDef.instances.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      if (elements.length === 0) {
        console.warn(`Block "${blockDef.name}" selector not found: ${selector}`);
      }
      elements.forEach((element) => {
        pageBlocks.push({
          name: blockDef.name,
          selector,
          element,
          section: blockDef.section || null,
        });
      });
    });
  });

  console.log(`Found ${pageBlocks.length} block instances on page`);
  return pageBlocks;
}

export default {
  transform: (payload) => {
    const { document, url, params } = payload;

    const main = document.body;

    // 1. Execute beforeTransform transformers (initial cleanup)
    executeTransformers('beforeTransform', main, payload);

    // 2. Find blocks on page using embedded template
    const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);

    // 3. Parse each block using registered parsers
    pageBlocks.forEach((block) => {
      if (!block.element.parentNode) return; // Already replaced by earlier parser
      const parser = parsers[block.name];
      if (parser) {
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      } else {
        console.warn(`No parser found for block: ${block.name}`);
      }
    });

    // 4. Execute afterTransform transformers (final cleanup + DM image carriers)
    executeTransformers('afterTransform', main, payload);

    // 5. Apply WebImporter built-in rules
    const hr = document.createElement('hr');
    main.appendChild(hr);
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // 6. Generate sanitized path
    const path = WebImporter.FileUtils.sanitizePath(
      new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html$/, '') || '/index',
    );

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
      },
    }];
  },
};
