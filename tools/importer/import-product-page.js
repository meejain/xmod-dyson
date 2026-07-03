/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import productHeroParser from './parsers/product-hero.js';
import heroBannerParser from './parsers/hero-banner.js';
import carouselCategoryParser from './parsers/carousel-category.js';
import carouselContentParser from './parsers/carousel-content.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsPromoParser from './parsers/cards-promo.js';
import cardsProductParser from './parsers/cards-product.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import tableSpecsParser from './parsers/table-specs.js';

// TRANSFORMER IMPORTS
import dysonCleanupTransformer from './transformers/dyson-cleanup.js';
import dysonDmImagesTransformer from './transformers/dyson-dm-images.js';

// PARSER REGISTRY
const parsers = {
  'product-hero': productHeroParser,
  'hero-banner': heroBannerParser,
  'carousel-category': carouselCategoryParser,
  'carousel-content': carouselContentParser,
  'cards-icon': cardsIconParser,
  'cards-promo': cardsPromoParser,
  'cards-product': cardsProductParser,
  'accordion-faq': accordionFaqParser,
  'table-specs': tableSpecsParser,
};

// TRANSFORMER REGISTRY
const transformers = [
  dysonCleanupTransformer,
  dysonDmImagesTransformer,
];

// PAGE TEMPLATE CONFIGURATION - Embedded from page-templates.json
const PAGE_TEMPLATE = {
  name: 'product-page',
  description: 'Dyson product detail page (PDP)',
  urls: [
    'https://www.dyson.co.za/products/vacuum-cleaners/cordless/v8-cyclone-cordless-vacuum',
  ],
  blocks: [
    {
      name: 'product-hero',
      instances: [
        '#maincontent .column.main > div.hero.hero--product-variant--perfect',
      ],
    },
    {
      name: 'hero-banner',
      instances: [
        '#scrollidvacuumcleanerscordlesscycloneds20pdpanimation section.rich-content-component',
        '#scrollidvacuumcleanerscordlesscycloneds20motorbarcleanerhead section.rich-content-component',
        '#scrollidvacuumcleanerscordlesscycloneds20pdppowermodesanimation section.rich-content-component',
        '#scrollidvacuumcleanerscordlesscycloneds20pdphygienicbin section.rich-content-component',
        '#scrollidvacuumcleanerscordlesscycloneds20pdpmydyson section.rich-content-component',
      ],
    },
    {
      name: 'carousel-category',
      instances: [
        '#scrollidvacuumcleanerscordlesscycloneds20pdpanchorlinks .sub-category-nav__wrapper',
      ],
    },
    {
      name: 'carousel-content',
      instances: [
        '#scrollidvacuumcleanerscordlesscycloneds20pdpourkeycarousel .carousel',
        '#scrollidvacuumcleanerscordlesscycloneds20engineeredcarousel .carousel',
      ],
    },
    {
      name: 'cards-icon',
      instances: [
        '#scrollidreasonstobuy-allproductstop-june2020 .rtb-icon-set',
        '#scrollidmydyson20vacuumcleanerscordlesspdp .promos__list',
      ],
    },
    {
      name: 'cards-product',
      instances: [
        '#scrollidvacuumcleanerscordlesscycloneds20pdpinthebox .contents__body',
      ],
    },
    {
      name: 'accordion-faq',
      instances: [
        '#scrollidvacuumcleanerscordlesscycloneds20pdpproductdescriptionaccordion',
        '#scrollidvacuumcleanerscordlesscycloneds20motorbarpdpdiscoveraccordion',
        '#scrollidvacuumcleanerscordlesscycloneds20pdpfaqs',
      ],
    },
    {
      name: 'table-specs',
      instances: [
        '#maincontent .column.main > div.spec-container',
      ],
    },
  ],
  sections: [
    {
      id: 'specs',
      name: 'Specifications',
      selector: '#maincontent .column.main > div.spec-container',
      style: 'grey',
      blocks: ['table-specs'],
      defaultContent: [],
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
