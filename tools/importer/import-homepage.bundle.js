/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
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

  // tools/importer/import-homepage.js
  var import_homepage_exports = {};
  __export(import_homepage_exports, {
    default: () => import_homepage_default
  });

  // tools/importer/parsers/hero-banner.js
  function parse(element, { document }) {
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
  function parse2(element, { document }) {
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

  // tools/importer/parsers/cards-icon.js
  function parse3(element, { document }) {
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
  function parse4(element, { document }) {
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
    }
  }

  // tools/importer/transformers/dyson-dm-images.js
  function detectDynamicMediaUrl(urlStr) {
    let u;
    try {
      u = new URL(urlStr, "https://x/");
    } catch (e) {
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

  // tools/importer/import-homepage.js
  var parsers = {
    "hero-banner": parse,
    "carousel-category": parse2,
    "cards-icon": parse3,
    "cards-promo": parse4
  };
  var transformers = [
    transform,
    transform2
  ];
  var PAGE_TEMPLATE = {
    name: "homepage",
    description: "Dyson South Africa homepage with video hero banner, category cards carousel, reasons-to-buy icons, promotional static banners, disclaimers, and contact section",
    urls: [
      "https://www.dyson.co.za/"
    ],
    blocks: [
      {
        name: "hero-banner",
        instances: [
          "#scrollidmegadays2025homepagevideoherobanner section.rich-content-component",
          "#scrollidhaircareairwrapceramicpinkhomepagestaticbanner section.rich-content-component",
          "#scrollidhomepagepistonanimalds60static section.rich-content-component"
        ]
      },
      {
        name: "carousel-category",
        instances: [
          "#scrollidhomepagecategoriescards .sub-category-nav__wrapper"
        ]
      },
      {
        name: "cards-icon",
        instances: [
          "#scrollidreasonstobuy-allproductstop-june2020 .rtb-icon-set",
          "#scrollidcontactusfooter .contact__methods"
        ]
      },
      {
        name: "cards-promo",
        instances: [
          "#scrollidpartialwidthhome .promos__list"
        ]
      }
    ],
    sections: [
      {
        id: "scrollidcontactusfooter",
        name: "Contact us",
        selector: "#scrollidcontactusfooter",
        style: "dark",
        blocks: ["cards-icon"],
        defaultContent: ["#scrollidcontactusfooter .contact__title"]
      }
    ]
  };
  function executeTransformers(hookName, element, payload) {
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), {
      template: PAGE_TEMPLATE
    });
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
  var import_homepage_default = {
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
  return __toCommonJS(import_homepage_exports);
})();
