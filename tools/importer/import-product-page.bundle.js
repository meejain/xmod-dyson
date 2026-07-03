/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-product-page.js
  var import_product_page_exports = {};
  __export(import_product_page_exports, {
    default: () => import_product_page_default
  });

  // tools/importer/parsers/product-hero.js
  function parse(element, { document }) {
    const doc = document;
    const gallery = doc.createElement("div");
    const seen = /* @__PURE__ */ new Set();
    element.querySelectorAll(".pdp-gallery-slider .slider-single .slider__list__slide .slide-image img, .pdp-gallery-slider .slider-single .slider__list__slide > img").forEach((img) => {
      const src = img.getAttribute("src");
      if (!src || seen.has(src)) return;
      seen.add(src);
      const p = doc.createElement("p");
      p.appendChild(img);
      gallery.appendChild(p);
    });
    const buybox = doc.createElement("div");
    const info = element.querySelector(".product__info__section .product__info") || element;
    const newLabel = info.querySelector(".new-product-label span");
    const badge = info.querySelector(".product-badge");
    if (newLabel || badge) {
      const badgeP = doc.createElement("p");
      if (newLabel) {
        const em = doc.createElement("em");
        em.textContent = newLabel.textContent.trim();
        badgeP.appendChild(em);
      }
      if (badge) {
        if (badgeP.childNodes.length) badgeP.appendChild(doc.createTextNode(" "));
        badgeP.appendChild(doc.createTextNode(badge.textContent.trim()));
      }
      buybox.appendChild(badgeP);
    }
    const title = info.querySelector(".hgroup__prefix span, .hgroup__prefix");
    if (title) {
      const h2 = doc.createElement("h2");
      h2.textContent = title.textContent.trim();
      buybox.appendChild(h2);
    }
    element.querySelectorAll(".product__claims__features .product__claims__features__feature").forEach((feature) => {
      feature.querySelectorAll("p, ul").forEach((node) => {
        if (node.tagName === "P" && !node.textContent.trim() && !node.querySelector("img")) return;
        buybox.appendChild(node.cloneNode(true));
      });
    });
    const stock = element.querySelector(".product_stock_status");
    if (stock && stock.textContent.trim()) {
      const stockP = doc.createElement("p");
      stockP.textContent = stock.textContent.trim();
      buybox.appendChild(stockP);
    }
    const priceNow = element.querySelector(".price__is .price-wrapper");
    const priceWas = element.querySelector(".price__was .price-wrapper");
    const priceSave = element.querySelector(".price__save .price");
    if (priceNow) {
      const nowP = doc.createElement("p");
      const strong = doc.createElement("strong");
      strong.textContent = priceNow.textContent.trim();
      nowP.appendChild(strong);
      buybox.appendChild(nowP);
    }
    if (priceWas || priceSave) {
      const subP = doc.createElement("p");
      if (priceWas) {
        const del = doc.createElement("del");
        del.textContent = `Was ${priceWas.textContent.trim()}`;
        subP.appendChild(del);
      }
      if (priceSave) {
        if (subP.childNodes.length) subP.appendChild(doc.createTextNode(" "));
        const em = doc.createElement("em");
        em.textContent = `Save ${priceSave.textContent.trim()}`;
        subP.appendChild(em);
      }
      buybox.appendChild(subP);
    }
    const cartBtn = element.querySelector(".product__action__add-to-cart, button.toCart") || doc.querySelector(".product__action__add-to-cart, button.toCart");
    const cartText = cartBtn ? cartBtn.textContent.trim() : "";
    if (cartText) {
      const ctaP = doc.createElement("p");
      const a = doc.createElement("a");
      a.setAttribute("href", "https://www.dyson.co.za/checkout/cart/");
      a.textContent = cartText;
      ctaP.appendChild(a);
      buybox.appendChild(ctaP);
    }
    if (!gallery.childNodes.length && !buybox.childNodes.length) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, {
      name: "product-hero",
      cells: [[gallery, buybox]]
    });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-banner.js
  function parse2(element, { document }) {
    const bgPicture = element.querySelector("picture.rcc-media-picture, .rcc__media picture, .rcc__media img");
    const bgImage = bgPicture && bgPicture.tagName === "PICTURE" ? bgPicture.querySelector("img") || bgPicture : bgPicture;
    const logoImage = element.querySelector(".rcc__image img");
    const eyebrow = element.querySelector(".hgroup h5");
    const title = element.querySelector(".hgroup h1, .hgroup h2, .hgroup h3");
    const subheading = element.querySelector(".hgroup p.hgroup__content, .hgroup > p");
    const ctaLinks = Array.from(element.querySelectorAll(".hgroup__action a.button, .hgroup__action a"));
    if (!title && ctaLinks.length === 0 && !subheading) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const cells = [];
    if (bgImage) {
      cells.push([bgImage]);
    }
    const contentCell = [];
    if (logoImage) contentCell.push(logoImage);
    if (eyebrow) contentCell.push(eyebrow);
    if (title) contentCell.push(title);
    if (subheading) contentCell.push(subheading);
    contentCell.push(...ctaLinks);
    cells.push([contentCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-banner", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-category.js
  function parse3(element, { document }) {
    const items = Array.from(element.querySelectorAll("ul.sub-category-nav > li.sub-category-nav__list, li.sub-category-nav__list"));
    const cells = [];
    items.forEach((li) => {
      const link = li.querySelector("a.sub-category-nav__link, a");
      const img = li.querySelector("img.sub-category__image, img");
      let labelText = "";
      const primaryLabel = li.querySelector(".sub-category-nav__txt");
      const secondaryLabel = li.querySelector(".sub-category-nav-label__txt");
      if (primaryLabel && primaryLabel.textContent.trim()) {
        labelText = primaryLabel.textContent.trim();
      } else if (secondaryLabel && secondaryLabel.textContent.trim()) {
        labelText = secondaryLabel.textContent.trim();
      }
      if (!img) return;
      let textCell = "";
      if (link && link.getAttribute("href") && labelText) {
        const cta = document.createElement("a");
        cta.setAttribute("href", link.getAttribute("href"));
        cta.textContent = labelText;
        textCell = cta;
      } else if (labelText) {
        textCell = labelText;
      }
      cells.push([img, textCell]);
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-category", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-content.js
  function parse4(element, { document }) {
    const seen = /* @__PURE__ */ new Set();
    const slideSections = [];
    const addSection = (section) => {
      if (section && !seen.has(section)) {
        seen.add(section);
        slideSections.push(section);
      }
    };
    const slickSlides = Array.from(
      element.querySelectorAll(".slick-slide:not(.slick-cloned)")
    );
    if (slickSlides.length > 0) {
      slickSlides.forEach((slide) => {
        addSection(slide.querySelector("section.rich-content-component") || slide);
      });
    } else {
      const rawSlides = Array.from(
        element.querySelectorAll(':scope .carousel-slider > [class*="rcc-template"], :scope [class*="rcc-template"]')
      );
      if (rawSlides.length > 0) {
        rawSlides.forEach((slide) => {
          addSection(slide.querySelector("section.rich-content-component") || slide);
        });
      } else {
        Array.from(element.querySelectorAll("section.rich-content-component")).forEach(addSection);
      }
    }
    const cells = [];
    slideSections.forEach((section) => {
      const image = section.querySelector(".rcc__media img, picture img, img");
      const textCell = [];
      const heading = section.querySelector(
        '.hgroup h1, .hgroup h2, .hgroup h3, .hgroup h4, h3[class*="title-size"], .rcc__content h3'
      );
      if (heading) textCell.push(heading);
      const descriptions = Array.from(
        section.querySelectorAll(".hgroup p.hgroup__content, .hgroup > p, .rcc__content p")
      );
      descriptions.forEach((p) => {
        if (!textCell.includes(p)) textCell.push(p);
      });
      const ctaLinks = Array.from(section.querySelectorAll(".hgroup__action a, .rcc__content a"));
      ctaLinks.forEach((a) => {
        if (!textCell.includes(a)) textCell.push(a);
      });
      if (image || textCell.length > 0) {
        cells.push([image || "", textCell]);
      }
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-content", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function parse5(element, { document }) {
    const cells = [];
    const rtbItems = Array.from(element.querySelectorAll("ul.rtb-modal-list > li"));
    const contactItems = Array.from(element.querySelectorAll("li.footer__component"));
    if (rtbItems.length > 0) {
      rtbItems.forEach((li) => {
        const img = li.querySelector(".icon-info__icon img, img");
        const title = li.querySelector(".icon-info__title, h3, h4");
        const desc = li.querySelector(".icon-info__text, p");
        if (!img && !title && !desc) return;
        const textCell = [];
        if (title) textCell.push(title);
        if (desc) textCell.push(desc);
        cells.push([img || "", textCell]);
      });
    } else if (contactItems.length > 0) {
      contactItems.forEach((li) => {
        const img = li.querySelector(".contact__methods__link img, img");
        const textEl = li.querySelector(".contact__methods__text");
        const textCell = [];
        if (textEl) {
          textCell.push(textEl);
        }
        if (!img && textCell.length === 0) return;
        cells.push([img || "", textCell.length ? textCell : ""]);
      });
    }
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-icon", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-promo.js
  function parse6(element, { document }) {
    const items = Array.from(element.querySelectorAll("li > .promos__item, .promos__item"));
    const cells = [];
    items.forEach((item) => {
      const linkedImageAnchor = item.querySelector(".promos__item__title a");
      const img = item.querySelector(".promos__item__title img, .promos__item__media img, img");
      const copy = item.querySelector("p.promos__item__copy, .promo__description-block p");
      if (!img && !copy) return;
      const imageCell = linkedImageAnchor || img || "";
      const textCell = copy || "";
      cells.push([imageCell, textCell]);
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-promo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-product.js
  function parse7(element, { document }) {
    const doc = document;
    const cells = [];
    const pushCard = (img, titleText, descText) => {
      if (!img && !titleText) return;
      let imageCell = "";
      if (img) {
        const p = doc.createElement("p");
        p.appendChild(img);
        imageCell = p;
      }
      const textCell = doc.createElement("div");
      if (titleText) {
        const strong = doc.createElement("strong");
        strong.textContent = titleText;
        const tp = doc.createElement("p");
        tp.appendChild(strong);
        textCell.appendChild(tp);
      }
      if (descText) {
        const dp = doc.createElement("p");
        dp.textContent = descText;
        textCell.appendChild(dp);
      }
      cells.push([imageCell, textCell]);
    };
    const mainItem = element.querySelector(".contents__main .contents__item");
    if (mainItem) {
      const img = mainItem.querySelector("img");
      const name = mainItem.querySelector(".box_prod_name");
      pushCard(img, name ? name.textContent.trim() : "", "");
    }
    element.querySelectorAll(".whats-in-the-box__tool-title").forEach((tool) => {
      const img = tool.querySelector(".whats-in-the-box__tool-image, img");
      const name = tool.querySelector(".whats-in-the-box__tool-name");
      const desc = tool.querySelector(".toolDesc p, .toolDesc");
      pushCard(
        img,
        name ? name.textContent.trim() : "",
        desc ? desc.textContent.trim() : ""
      );
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, {
      name: "cards-product",
      cells
    });
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion-faq.js
  function parse8(element, { document }) {
    const leadingHeading = element.querySelector(":scope h1, :scope h2, .faqs-dropdown__main h1, .faqs-dropdown__main h2");
    const items = Array.from(element.querySelectorAll(".faqs-collapsible, .accordion-module-collapsible"));
    const cells = [];
    items.forEach((item) => {
      const titleEl = item.querySelector(
        ".faqs-collapsible__questions, .accordion-module-collapsible__questions"
      ) || item.querySelector(".accordion__heading-text, button");
      const contentEl = item.querySelector(
        '.faqs-dropdown-collapsible__content, .accordion-module-dropdown-collapsible__content, [id^="faq-content"]'
      );
      const titleCell = titleEl || "";
      const contentCell = contentEl || "";
      if (titleEl || contentEl) {
        cells.push([titleCell, contentCell]);
      }
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "accordion-faq", cells });
    if (leadingHeading) {
      element.replaceWith(leadingHeading, block);
    } else {
      element.replaceWith(block);
    }
  }

  // tools/importer/parsers/table-specs.js
  function parse9(element, { document }) {
    const heading = element.querySelector(".spec-set__title, :scope h1, :scope h2");
    const items = Array.from(element.querySelectorAll(".spec-set__item"));
    const cells = [];
    items.forEach((item) => {
      const labelEl = item.querySelector(".spec__label");
      const valueEl = item.querySelector(".spec__data .spec__text, .spec__data, .spec__text");
      const label = labelEl ? labelEl.textContent.trim() : "";
      const value = valueEl ? valueEl.textContent.trim() : "";
      if (label || value) {
        cells.push([label, value]);
      }
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "table-specs", cells });
    if (heading) {
      element.replaceWith(heading, block);
    } else {
      element.replaceWith(block);
    }
  }

  // tools/importer/transformers/dyson-cleanup.js
  var TransformHook = {
    beforeTransform: "beforeTransform",
    afterTransform: "afterTransform"
  };
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      WebImporter.DOMUtils.remove(element, [
        "#scrollidcountdownblackfriday",
        "#scrollidcountdowncss"
      ]);
    }
    if (hookName === TransformHook.afterTransform) {
      WebImporter.DOMUtils.remove(element, [
        ".js-paddle-prev",
        ".js-paddle-next",
        ".sub-category-nav-slider__prev",
        ".sub-category-nav-slider__next",
        "link",
        "noscript",
        "iframe",
        "source"
      ]);
      element.querySelectorAll("*").forEach((el) => {
        el.removeAttribute("loading");
        el.removeAttribute("tabindex");
        el.removeAttribute("height-applied");
        el.removeAttribute("data-row-target");
      });
      const doc = element.ownerDocument;
      const styleSection = (sectionEl, styleValue, closeAfter = true) => {
        if (!sectionEl) return;
        sectionEl.parentNode.insertBefore(doc.createElement("hr"), sectionEl);
        const metaBlock = WebImporter.Blocks.createBlock(doc, {
          name: "Section Metadata",
          cells: [["Style", styleValue]]
        });
        sectionEl.insertAdjacentElement("afterend", metaBlock);
        if (closeAfter) {
          metaBlock.insertAdjacentElement("afterend", doc.createElement("hr"));
        }
      };
      styleSection(element.querySelector("#scrollidreasonstobuy-allproductstop-june2020"), "grey");
      styleSection(element.querySelector("#scrollidcontactusfooter"), "dark", false);
      styleSection(element.querySelector(".spec-container"), "grey");
    }
  }

  // tools/importer/transformers/dyson-dm-images.js
  function detectDynamicMediaUrl(urlStr) {
    let u;
    try {
      u = new URL(urlStr, "https://x/");
    } catch {
      return false;
    }
    if (u.pathname.startsWith("/is/image/")) {
      return "scene7";
    }
    if (/^delivery-p\d+-e\d+\.adobeaemcloud\.com$/.test(u.hostname) && u.pathname.startsWith("/adobe/assets/urn:")) {
      return "dm-openapi";
    }
    return false;
  }
  var LINKED_DM_INLINE_WRAPPER_TAGS = /* @__PURE__ */ new Set(["PICTURE"]);
  var LINKED_DM_WRAPPER_SIBLING_TAGS = /* @__PURE__ */ new Set(["SOURCE"]);
  function findLinkedDmCarrier(img) {
    if (!img || !img.parentElement) return null;
    let node = img;
    let parent = img.parentElement;
    while (parent && LINKED_DM_INLINE_WRAPPER_TAGS.has(parent.tagName)) {
      let foundNode = false;
      for (const child of parent.children) {
        if (child === node) {
          foundNode = true;
        } else if (!LINKED_DM_WRAPPER_SIBLING_TAGS.has(child.tagName)) {
          return null;
        }
      }
      if (!foundNode) return null;
      node = parent;
      parent = parent.parentElement;
    }
    if (!parent || parent.tagName !== "A") return null;
    if (parent.children.length !== 1 || parent.children[0] !== node) return null;
    if (parent.textContent.trim() !== "") return null;
    return parent;
  }
  var EMPTY_ALT_SENTINEL = "Image without alt text";
  function altToLinkText(alt) {
    return alt || EMPTY_ALT_SENTINEL;
  }
  function transform2(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    const doc = element.ownerDocument;
    element.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src") || "";
      if (!detectDynamicMediaUrl(src)) return;
      const alt = img.getAttribute("alt") || "";
      const linkedAnchor = findLinkedDmCarrier(img);
      if (linkedAnchor) {
        linkedAnchor.setAttribute("title", src);
        linkedAnchor.textContent = altToLinkText(alt);
        return;
      }
      const parent = img.parentElement;
      if (parent && parent.tagName === "A") {
        console.warn("DM image inside mixed-content anchor, skipped:", src);
        return;
      }
      const a = doc.createElement("a");
      a.href = src;
      a.textContent = altToLinkText(alt);
      img.replaceWith(a);
    });
  }

  // tools/importer/import-product-page.js
  var parsers = {
    "product-hero": parse,
    "hero-banner": parse2,
    "carousel-category": parse3,
    "carousel-content": parse4,
    "cards-icon": parse5,
    "cards-promo": parse6,
    "cards-product": parse7,
    "accordion-faq": parse8,
    "table-specs": parse9
  };
  var transformers = [
    transform,
    transform2
  ];
  var PAGE_TEMPLATE = {
    name: "product-page",
    description: "Dyson product detail page (PDP)",
    urls: [
      "https://www.dyson.co.za/products/vacuum-cleaners/cordless/v8-cyclone-cordless-vacuum"
    ],
    blocks: [
      {
        name: "product-hero",
        instances: [
          "#maincontent .column.main > div.hero.hero--product-variant--perfect"
        ]
      },
      {
        name: "hero-banner",
        instances: [
          "#scrollidvacuumcleanerscordlesscycloneds20pdpanimation section.rich-content-component",
          "#scrollidvacuumcleanerscordlesscycloneds20motorbarcleanerhead section.rich-content-component",
          "#scrollidvacuumcleanerscordlesscycloneds20pdppowermodesanimation section.rich-content-component",
          "#scrollidvacuumcleanerscordlesscycloneds20pdphygienicbin section.rich-content-component",
          "#scrollidvacuumcleanerscordlesscycloneds20pdpmydyson section.rich-content-component"
        ]
      },
      {
        name: "carousel-category",
        instances: [
          "#scrollidvacuumcleanerscordlesscycloneds20pdpanchorlinks .sub-category-nav__wrapper"
        ]
      },
      {
        name: "carousel-content",
        instances: [
          "#scrollidvacuumcleanerscordlesscycloneds20pdpourkeycarousel .carousel",
          "#scrollidvacuumcleanerscordlesscycloneds20engineeredcarousel .carousel"
        ]
      },
      {
        name: "cards-icon",
        instances: [
          "#scrollidreasonstobuy-allproductstop-june2020 .rtb-icon-set",
          "#scrollidmydyson20vacuumcleanerscordlesspdp .promos__list"
        ]
      },
      {
        name: "cards-product",
        instances: [
          "#scrollidvacuumcleanerscordlesscycloneds20pdpinthebox .contents__body"
        ]
      },
      {
        name: "accordion-faq",
        instances: [
          "#scrollidvacuumcleanerscordlesscycloneds20pdpproductdescriptionaccordion",
          "#scrollidvacuumcleanerscordlesscycloneds20motorbarpdpdiscoveraccordion",
          "#scrollidvacuumcleanerscordlesscycloneds20pdpfaqs"
        ]
      },
      {
        name: "table-specs",
        instances: [
          "#maincontent .column.main > div.spec-container"
        ]
      }
    ],
    sections: [
      {
        id: "specs",
        name: "Specifications",
        selector: "#maincontent .column.main > div.spec-container",
        style: "grey",
        blocks: ["table-specs"],
        defaultContent: []
      }
    ]
  };
  function executeTransformers(hookName, element, payload) {
    const enhancedPayload = {
      ...payload,
      template: PAGE_TEMPLATE
    };
    transformers.forEach((transformerFn) => {
      try {
        transformerFn.call(null, hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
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
            section: blockDef.section || null
          });
        });
      });
    });
    console.log(`Found ${pageBlocks.length} block instances on page`);
    return pageBlocks;
  }
  var import_product_page_default = {
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      executeTransformers("beforeTransform", main, payload);
      const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
      pageBlocks.forEach((block) => {
        if (!block.element.parentNode) return;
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
      executeTransformers("afterTransform", main, payload);
      const hr = document.createElement("hr");
      main.appendChild(hr);
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const path = WebImporter.FileUtils.sanitizePath(
        new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html$/, "") || "/index"
      );
      return [{
        element: main,
        path,
        report: {
          title: document.title,
          template: PAGE_TEMPLATE.name,
          blocks: pageBlocks.map((b) => b.name)
        }
      }];
    }
  };
  return __toCommonJS(import_product_page_exports);
})();
