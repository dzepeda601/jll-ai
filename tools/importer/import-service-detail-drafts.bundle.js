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
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // tools/importer/import-service-detail-drafts.js
  var import_service_detail_drafts_exports = {};
  __export(import_service_detail_drafts_exports, {
    default: () => import_service_detail_drafts_default
  });

  // tools/importer/parsers/hero-split.js
  var HEADLINE_STYLES = {
    creative2: ["side-image", "bleed"],
    designServices: ["stacked"]
  };
  var TITLE_STYLES = {
    "service-design": { designLanding: ["stacked"] }
  };
  var ORIGIN = "https://www.jll.com";
  function absUrl(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN).href;
    } catch (e) {
      return value;
    }
  }
  function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }
  function decodeHtml(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function readConfig(root, component) {
    const sel = `react-component[data-component="${component}"]`;
    const rc = root.matches(sel) ? root : root.querySelector(`${sel}[data-config]`);
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config") || "null");
    } catch (e) {
      return null;
    }
  }
  function introParagraphs(document, container) {
    const blocks = [...container.querySelectorAll("p, h1, h2, h3, h4, h5, h6")].filter((n) => !n.parentElement.closest("p, h1, h2, h3, h4, h5, h6"));
    const sources = blocks.length ? blocks : clean(container.textContent) ? [container] : [];
    return sources.map((src) => {
      const p = document.createElement("p");
      p.innerHTML = src.innerHTML;
      p.querySelectorAll("span, font").forEach((n) => n.replaceWith(...n.childNodes));
      p.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl(n.getAttribute("href")));
      });
      return p;
    }).filter((p) => clean(p.textContent));
  }
  function ctaPara(document, label, href, wrapTag) {
    if (!clean(label) || !href) return null;
    const p = document.createElement("p");
    const wrap = document.createElement(wrapTag);
    const a = document.createElement("a");
    a.href = absUrl(href);
    a.textContent = clean(label);
    wrap.append(a);
    p.append(wrap);
    return p;
  }
  function visibleText(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("span").forEach((span) => {
      if (!span.children.length && /^[a-z]+(_[a-z]+)*$/.test(clean(span.textContent))) span.remove();
    });
    return clean(copy.textContent);
  }
  function parse(element, { document, params }) {
    const root = element.closest("div.hero") || element;
    if (!root.parentNode) return;
    const cfg = readConfig(root, "hero") || {};
    const templateName = params && params.targets && params.targets.template && params.targets.template.name;
    const titleStyle = (TITLE_STYLES[templateName] || {})[cfg.heroStyle];
    let src = cfg.imagePath || "";
    let alt = clean(cfg.imageAltText);
    if (!src) {
      const img = root.querySelector("img:not(video-js img)");
      const video = root.querySelector("video[poster]");
      if (img && img.getAttribute("src")) {
        src = img.getAttribute("src");
        alt = clean(img.getAttribute("alt"));
      } else if (video) {
        src = video.getAttribute("poster");
        alt = "";
      }
    }
    const renderedH1 = root.querySelector("h1");
    const headlineStyle = HEADLINE_STYLES[cfg.heroStyle] && clean(decodeHtml(document, cfg.headline).textContent);
    const eyebrow = headlineStyle ? clean(decodeHtml(document, cfg.title).textContent) : "";
    const title = headlineStyle || clean(decodeHtml(document, cfg.title).textContent) || clean(renderedH1 && renderedH1.textContent);
    let intro = introParagraphs(document, decodeHtml(document, cfg.description));
    if (headlineStyle) intro.push(...introParagraphs(document, decodeHtml(document, cfg.subDescription)));
    if (!intro.length && renderedH1) {
      const block2 = renderedH1.closest("div.flex-col") || renderedH1.parentElement;
      intro = [...block2.querySelectorAll("p")].map((p) => {
        const copy = document.createElement("p");
        copy.textContent = clean(p.textContent);
        return copy;
      }).filter((p) => p.textContent);
    }
    const ctas = [];
    const primary = ctaPara(document, cfg.primaryCTATitle, cfg.primaryCTAUrl, "strong");
    const secondary = ctaPara(document, cfg.secondaryCTATitle, cfg.secondaryCTAUrl, "em");
    if (primary || secondary) {
      if (primary) ctas.push(primary);
      if (secondary) ctas.push(secondary);
    } else {
      [...root.querySelectorAll("a[href]")].forEach((a) => {
        const testId = a.getAttribute("data-testid") || "";
        const wrap = /secondary/.test(testId) ? "em" : "strong";
        const p = ctaPara(document, visibleText(a), a.getAttribute("href"), wrap);
        if (p) ctas.push(p);
      });
    }
    const text = [];
    if (eyebrow) {
      const p = document.createElement("p");
      p.textContent = eyebrow;
      text.push(p);
    }
    if (title) {
      const h1 = document.createElement("h1");
      h1.textContent = title;
      text.push(h1);
    }
    text.push(...intro, ...ctas);
    if (!text.length) return;
    const cells = [];
    if (src) {
      const img = document.createElement("img");
      img.src = absUrl(src);
      img.alt = alt;
      cells.push([img]);
    }
    cells.push([text]);
    let variants = cfg.heroStyle === "sideImage" ? ["side-image"] : [];
    if (headlineStyle) variants = HEADLINE_STYLES[cfg.heroStyle];
    else if (titleStyle) variants = titleStyle;
    const block = WebImporter.Blocks.createBlock(document, variants.length ? { name: "hero-split", variants, cells } : { name: "hero-split", cells });
    root.replaceWith(block);
  }

  // tools/importer/parsers/cards-stats.js
  var ORIGIN2 = "https://www.jll.com";
  function absUrl2(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN2).href;
    } catch (e) {
      return value;
    }
  }
  function clean2(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }
  function decodeHtml2(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function readConfig2(root, component) {
    const sel = `react-component[data-component="${component}"]`;
    const rc = root.matches(sel) ? root : root.querySelector(`${sel}[data-config]`);
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config") || "null");
    } catch (e) {
      return null;
    }
  }
  function richParagraphs(document, container) {
    const out = [];
    const blocks = [...container.querySelectorAll("p, ul, ol")].filter((n) => !n.parentElement.closest("p, ul, ol"));
    const sources = blocks.length ? blocks : clean2(container.textContent) ? [container] : [];
    sources.forEach((src) => {
      const tag = /^(UL|OL)$/.test(src.tagName) ? src.tagName.toLowerCase() : "p";
      const node = document.createElement(tag);
      node.innerHTML = src.innerHTML;
      node.querySelectorAll("span, font, div").forEach((n) => n.replaceWith(...n.childNodes));
      node.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl2(n.getAttribute("href")));
      });
      if (clean2(node.textContent)) out.push(node);
    });
    return out;
  }
  function statsFromDom(root) {
    const labels = [...root.querySelectorAll("p")].filter((p) => !p.closest(".rich-text"));
    return labels.map((p) => {
      const value = p.previousElementSibling;
      return { value: clean2(value && value.textContent), label: clean2(p.textContent) };
    }).filter((s) => s.value || s.label);
  }
  function parse2(element, { document, params }) {
    const root = element.closest("div.stats") || element;
    if (!root.parentNode) return;
    const cfg = readConfig2(root, "stats") || {};
    const renderedH2 = root.querySelector("h2");
    const title = clean2(decodeHtml2(document, cfg.title).textContent) || clean2(renderedH2 && renderedH2.textContent);
    const templateName = params && params.targets && params.targets.template && params.targets.template.name;
    const small = templateName === "service-detail" && Array.isArray(cfg.stats) && cfg.stats.length > 0 && cfg.stats.every((s) => s.headingSize === "small");
    const stats = Array.isArray(cfg.stats) && cfg.stats.length ? cfg.stats.map((s) => ({
      value: clean2(decodeHtml2(document, s.heading).textContent),
      label: clean2(decodeHtml2(document, s.subheading).textContent)
    })) : statsFromDom(root);
    let description = richParagraphs(document, decodeHtml2(document, cfg.description));
    if (!description.length && !cfg.description) {
      const rich = root.querySelector(".rich-text");
      if (rich) description = richParagraphs(document, rich);
    }
    const cells = stats.filter((s) => s.value || s.label).map((s) => {
      const content = [];
      if (s.value && small) {
        const h3 = document.createElement("h3");
        h3.textContent = s.value;
        content.push(h3);
      } else if (s.value) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = s.value;
        p.append(strong);
        content.push(p);
      }
      if (s.label) {
        const p = document.createElement("p");
        p.textContent = s.label;
        content.push(p);
      }
      return [content];
    });
    const out = [];
    if (title) {
      const h2 = document.createElement("h2");
      h2.textContent = title;
      out.push(h2);
    }
    if (cells.length) {
      out.push(WebImporter.Blocks.createBlock(document, small ? { name: "cards-stats", variants: ["small"], cells } : { name: "cards-stats", cells }));
    }
    out.push(...description);
    if (!out.length) return;
    root.replaceWith(...out);
  }

  // tools/importer/parsers/cards-eyebrow.js
  var ORIGIN3 = "https://www.jll.com";
  function absUrl3(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN3).href;
    } catch (e) {
      return value;
    }
  }
  function clean3(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }
  function el(document, tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }
  function cardRow(document, col) {
    const card = col.querySelector(".carousel-accordion-card") || col;
    const img = col.querySelector("img");
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    const paras = [...card.querySelectorAll("p")];
    const eyebrow = heading ? paras.find((p) => p.compareDocumentPosition(heading) & 4) : null;
    const desc = heading ? paras.find((p) => heading.compareDocumentPosition(p) & 4) : paras[0];
    const link = card.querySelector("a[href]");
    let imageCell = "";
    if (img && img.getAttribute("src")) {
      const image = document.createElement("img");
      image.src = absUrl3(img.getAttribute("src"));
      image.alt = img.getAttribute("alt") || "";
      imageCell = image;
    }
    const content = [];
    if (eyebrow && clean3(eyebrow.textContent)) content.push(el(document, "p", clean3(eyebrow.textContent)));
    if (heading) content.push(el(document, "h3", clean3(heading.textContent)));
    if (desc && clean3(desc.textContent)) content.push(el(document, "p", clean3(desc.textContent)));
    if (link) {
      const p = document.createElement("p");
      const a = el(document, "a", clean3(link.getAttribute("aria-label")) || "Read more");
      a.href = absUrl3(link.getAttribute("href"));
      p.append(a);
      content.push(p);
    }
    return content.length ? [imageCell, content] : null;
  }
  var PIN_HREF = "data-excat-href";
  var PIN_LABEL = "data-excat-label";
  function decodeHtml3(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function readDynamicListConfig(root) {
    const rc = root.matches('react-component[data-component="dynamiclist"]') ? root : root.querySelector('react-component[data-component="dynamiclist"][data-config]');
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config") || "null");
    } catch (e) {
      return null;
    }
  }
  function descParagraphs(document, container) {
    const blocks = [...container.querySelectorAll("p")].filter((n) => !n.parentElement.closest("p"));
    const sources = blocks.length ? blocks : clean3(container.textContent) ? [container] : [];
    return sources.map((src) => {
      const p = document.createElement("p");
      p.innerHTML = src.innerHTML;
      p.querySelectorAll("span, font, div").forEach((n) => n.replaceWith(...n.childNodes));
      p.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl3(n.getAttribute("href")));
      });
      return p;
    }).filter((p) => clean3(p.textContent));
  }
  function linkPara(document, href, label) {
    const p = document.createElement("p");
    const a = el(document, "a", clean3(label) || absUrl3(href));
    a.href = absUrl3(href);
    p.append(a);
    return p;
  }
  function cardLink(card) {
    const pinned = card.matches(`[${PIN_HREF}]`) ? card : card.querySelector(`[${PIN_HREF}]`);
    if (pinned) return { href: pinned.getAttribute(PIN_HREF), label: pinned.getAttribute(PIN_LABEL) || "" };
    const a = [...card.querySelectorAll("a[href]")].find((x) => !x.closest('ul, [data-testid$="__tags"]'));
    return a ? { href: a.getAttribute("href"), label: a.getAttribute("aria-label") || clean3(a.textContent) } : null;
  }
  function renderedItems(root) {
    const container = root.querySelector(".c-list-container") || root;
    const titled = [...container.querySelectorAll("h3")];
    const items = [];
    titled.forEach((h3) => {
      let item = h3;
      while (item.parentElement && item.parentElement !== container && item.parentElement.querySelectorAll("h3").length === 1) item = item.parentElement;
      if (!items.includes(item)) items.push(item);
    });
    return items;
  }
  function tileRowsFromConfig(document, pageList) {
    return pageList.map((item) => {
      const title = clean3(decodeHtml3(document, item.title).textContent);
      const content = [];
      if (title) content.push(el(document, "h3", title));
      content.push(...descParagraphs(document, decodeHtml3(document, item.description)));
      if (item.ctaLink) content.push(linkPara(document, item.ctaLink, title));
      return content.length ? [content] : null;
    }).filter(Boolean);
  }
  function tileRowsFromDom(document, root) {
    return renderedItems(root).map((item) => {
      const h3 = item.querySelector("h3");
      const title = clean3(h3 && h3.textContent);
      const content = [];
      if (title) content.push(el(document, "h3", title));
      const desc = item.querySelector('.description, [data-testid$="__description"]');
      if (desc && clean3(desc.textContent)) content.push(el(document, "p", clean3(desc.textContent)));
      const tags = [...item.querySelectorAll("ul a[href]")];
      if (tags.length) {
        const ul = document.createElement("ul");
        tags.forEach((tag) => {
          const li = document.createElement("li");
          const a = el(document, "a", clean3(tag.textContent));
          a.href = absUrl3(tag.getAttribute("href"));
          li.append(a);
          ul.append(li);
        });
        content.push(ul);
      }
      const target = cardLink(item);
      if (target && target.href) content.push(linkPara(document, target.href, target.label || title));
      return content.length ? [content] : null;
    }).filter(Boolean);
  }
  function cardRowsFromDom(document, root) {
    return renderedItems(root).map((item) => {
      const h3 = item.querySelector("h3");
      const title = clean3(h3 && h3.textContent);
      const img = item.querySelector("img");
      let imageCell = "";
      if (img && img.getAttribute("src") && !/^data:/.test(img.getAttribute("src"))) {
        const image = document.createElement("img");
        image.src = absUrl3(img.getAttribute("src")).replace(/^http:\/\//i, "https://");
        image.alt = img.getAttribute("alt") || "";
        imageCell = image;
      }
      const content = [];
      const eyebrow = item.querySelector('[data-testid$="__content-preheader"]') || [...item.querySelectorAll("p")].find((p) => h3 && p.compareDocumentPosition(h3) & 4);
      if (eyebrow && clean3(eyebrow.textContent)) content.push(el(document, "p", clean3(eyebrow.textContent)));
      if (title) content.push(el(document, "h3", title));
      let details = [...item.querySelectorAll('[data-testid$="__content-body"], [data-testid$="__footer-text"]')];
      if (!details.length && h3) {
        details = [...item.querySelectorAll("div.wrap-anywhere, div.text-sm")].filter((d) => h3.compareDocumentPosition(d) & 4 && !d.querySelector("div.wrap-anywhere, div.text-sm"));
      }
      details.forEach((d) => {
        if (clean3(d.textContent)) content.push(el(document, "p", clean3(d.textContent)));
      });
      const target = cardLink(item);
      if (target && target.href) content.push(linkPara(document, target.href, target.label || title));
      return content.length ? [imageCell, content] : null;
    }).filter(Boolean);
  }
  function parseDynamicList(element, document) {
    const root = element.closest("div.dynamiclist") || element;
    if (!root.parentNode) return;
    const cfg = readDynamicListConfig(root) || {};
    const isTiles = cfg.listType ? cfg.listType === "tile" : !!root.querySelector(".search-tile-card");
    let cells;
    if (isTiles) {
      cells = Array.isArray(cfg.pageList) && cfg.pageList.length ? tileRowsFromConfig(document, cfg.pageList) : tileRowsFromDom(document, root);
    } else {
      cells = cardRowsFromDom(document, root);
    }
    const out = [];
    const renderedTitle = root.querySelector("h2");
    const title = clean3(decodeHtml3(document, cfg.title).textContent) || clean3(renderedTitle && renderedTitle.textContent);
    if (title && cfg.hideTitle !== true) {
      const h2 = document.createElement("h2");
      if (cfg.titleCtaPath) {
        const a = el(document, "a", title);
        a.href = absUrl3(cfg.titleCtaPath);
        h2.append(a);
      } else {
        h2.textContent = title;
      }
      out.push(h2);
    }
    if (cells.length) {
      out.push(WebImporter.Blocks.createBlock(document, {
        name: "cards-eyebrow",
        variants: isTiles ? ["tiles"] : [],
        cells
      }));
    }
    if (!out.length) return;
    root.replaceWith(...out);
  }
  function readJumppointConfig(root) {
    const rc = root.querySelector('react-component[data-component="jumppoint"][data-config]');
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config") || "null");
    } catch (e) {
      return null;
    }
  }
  function parseJumppoint(element, document) {
    const root = element.closest("div.jumppoint") || element;
    if (!root.parentNode) return;
    const cfg = readJumppointConfig(root) || {};
    const out = [];
    const renderedTitle = root.querySelector("h2");
    const title = clean3(decodeHtml3(document, cfg.title).textContent) || clean3(renderedTitle && renderedTitle.textContent);
    if (title) out.push(el(document, "h2", title));
    out.push(...descParagraphs(document, decodeHtml3(document, cfg.description)));
    const primary = cfg.ctaUrl ? [cfg.ctaTitle, cfg.ctaUrl] : [cfg.primaryCtaLabel, cfg.primaryCtaUrl];
    [primary, [cfg.secondaryCtaLabel, cfg.secondaryCtaUrl]].forEach(([label, href]) => {
      if (clean3(label) && href) out.push(linkPara(document, href, label));
    });
    let cells = [];
    if (Array.isArray(cfg.destinations) && cfg.destinations.length) {
      cells = cfg.destinations.map((d) => {
        const name = clean3(decodeHtml3(document, d.title).textContent);
        const content = [];
        if (name) content.push(el(document, "h3", name));
        content.push(...descParagraphs(document, decodeHtml3(document, d.description)));
        if (d.url) content.push(linkPara(document, d.url, name || d.accessibilityLabel));
        return content.length ? [content] : null;
      }).filter(Boolean);
    } else {
      cells = [...root.querySelectorAll("a[href]")].filter((a) => a.querySelector("p") && a.nextElementSibling).map((a) => {
        const name = clean3(a.textContent).replace(/chevron_right$/, "").trim();
        const content = [el(document, "h3", name)];
        const desc = clean3(a.nextElementSibling.textContent);
        if (desc) content.push(el(document, "p", desc));
        content.push(linkPara(document, a.getAttribute("href"), name));
        return [content];
      });
    }
    if (cells.length) {
      out.push(WebImporter.Blocks.createBlock(document, { name: "cards-eyebrow", variants: ["links"], cells }));
    }
    if (!out.length) return;
    root.replaceWith(...out);
  }
  function listCta(document, element) {
    const root = element.closest("div.dynamiclist") || element;
    const cfg = readDynamicListConfig(root) || {};
    if (!clean3(cfg.ctaTitle) || !cfg.ctaUrl) return null;
    return linkPara(document, cfg.ctaUrl, cfg.ctaTitle);
  }
  function searchResultItems(root) {
    try {
      const items = JSON.parse(root.getAttribute("data-excat-search-results") || "null");
      if (Array.isArray(items) && items.length) return items;
    } catch (e) {
    }
    return [...root.querySelectorAll(".c-default-card")].map((card) => {
      const pinned = card.matches(`[${PIN_HREF}]`) ? card : card.querySelector(`[${PIN_HREF}]`);
      const link = card.querySelector("a[href]");
      const header = card.querySelector(".c-default-card__content-header");
      const body = card.querySelector(".c-default-card__content-body");
      const img = card.querySelector(".c-default-card__image img");
      return {
        href: pinned && pinned.getAttribute(PIN_HREF) || link && link.getAttribute("href") || "",
        title: clean3(header && header.textContent) || clean3(pinned && pinned.getAttribute(PIN_LABEL)),
        description: clean3(body && body.textContent),
        image: img ? img.getAttribute("src") || "" : "",
        alt: img ? img.getAttribute("alt") || "" : ""
      };
    });
  }
  function parseSearchResults(element, document) {
    const root = element.closest("div.search") || element;
    if (!root.parentNode) return;
    const cells = searchResultItems(root).filter((item) => item.title && item.href).map((item) => {
      let imageCell = "";
      if (item.image) {
        const image = document.createElement("img");
        image.src = absUrl3(item.image);
        image.alt = item.alt || "";
        imageCell = image;
      }
      const content = [el(document, "h3", item.title)];
      if (item.description) content.push(el(document, "p", item.description));
      content.push(linkPara(document, item.href, item.title));
      return [imageCell, content];
    });
    if (!cells.length) return;
    root.replaceWith(WebImporter.Blocks.createBlock(document, { name: "cards-eyebrow", variants: ["grid"], cells }));
  }
  function parse3(element, { document, params }) {
    if (!element.parentNode) return;
    if (element.matches("div.search")) {
      parseSearchResults(element, document);
      return;
    }
    if (element.matches("div.jumppoint")) {
      parseJumppoint(element, document);
      return;
    }
    if (element.matches('div.dynamiclist, react-component[data-component="dynamiclist"]')) {
      const templateName = params && params.targets && params.targets.template && params.targets.template.name;
      const cta = templateName === "service-design" ? listCta(document, element) : null;
      const marker = cta && document.createComment("excat-list-cta");
      if (marker) (element.closest("div.dynamiclist") || element).after(marker);
      parseDynamicList(element, document);
      if (marker) marker.replaceWith(cta);
      return;
    }
    if (element.closest('div.accordion-carousel, react-component[data-component="accordion-carousel"]')) return;
    const slide = element.matches(".carousel-accordion-slide") ? element : element.querySelector(".carousel-accordion-slide") || element;
    const cols = [...slide.children].filter((c) => c.querySelector(".carousel-accordion-card, h1, h2, h3, h4, h5, h6"));
    const cells = cols.map((col) => cardRow(document, col)).filter(Boolean);
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-eyebrow", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-photo-panel.js
  var ORIGIN4 = "https://www.jll.com";
  function absUrl4(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN4).href;
    } catch (e) {
      return value;
    }
  }
  function clean4(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }
  function decodeHtml4(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function readConfig3(root, component) {
    const sel = `react-component[data-component="${component}"]`;
    const rc = root.matches(sel) ? root : root.querySelector(`${sel}[data-config]`);
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config") || "null");
    } catch (e) {
      return null;
    }
  }
  function richParagraphs2(document, container) {
    const out = [];
    const blocks = [...container.querySelectorAll("p, ul, ol")].filter((n) => !n.parentElement.closest("p, ul, ol"));
    const sources = blocks.length ? blocks : clean4(container.textContent) ? [container] : [];
    sources.forEach((src) => {
      const tag = /^(UL|OL)$/.test(src.tagName) ? src.tagName.toLowerCase() : "p";
      const node = document.createElement(tag);
      node.innerHTML = src.innerHTML;
      node.querySelectorAll("span, font, div").forEach((n) => n.replaceWith(...n.childNodes));
      node.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl4(n.getAttribute("href")));
      });
      if (clean4(node.textContent)) out.push(node);
    });
    return out;
  }
  function makeImage(document, src, alt) {
    if (!src) return null;
    const img = document.createElement("img");
    img.src = absUrl4(src);
    img.alt = clean4(alt);
    return img;
  }
  function linkPara2(document, href, label) {
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = absUrl4(href);
    a.textContent = clean4(label) || a.href;
    p.append(a);
    return p;
  }
  function photo(document, root, cfg) {
    if (cfg.imagePath) return makeImage(document, cfg.imagePath, cfg.imageAltText);
    if (cfg.bannerType === "people") return null;
    const img = root.querySelector("img");
    return img ? makeImage(document, img.getAttribute("src"), img.getAttribute("alt")) : null;
  }
  function jumppointRows(document, root, cfg) {
    const panel = [];
    const renderedTitle = root.querySelector("h2");
    const title = clean4(decodeHtml4(document, cfg.title).textContent) || clean4(renderedTitle && renderedTitle.textContent);
    if (title) {
      const h2 = document.createElement("h2");
      h2.textContent = title;
      panel.push(h2);
    }
    panel.push(...richParagraphs2(document, decodeHtml4(document, cfg.description)));
    let destinations = (cfg.destinations || []).map((d) => ({ label: clean4(d.title), url: d.url }));
    if (!destinations.length) {
      destinations = [...root.querySelectorAll("a[href]")].map((a) => ({
        label: clean4(a.textContent.replace(/chevron_right/g, "")),
        url: a.getAttribute("href")
      }));
    }
    const ul = document.createElement("ul");
    destinations.filter((d) => d.url && d.label).forEach((d) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = absUrl4(d.url);
      a.textContent = d.label;
      li.append(a);
      ul.append(li);
    });
    if (ul.children.length) panel.push(ul);
    return [panel];
  }
  function personCell(document, root, person, landing = false) {
    const name = clean4(`${person.firstName || ""} ${person.lastName || ""}`);
    const cell = [];
    const portrait = makeImage(document, person.photo, person.imageAlt || name);
    if (portrait) cell.push(portrait);
    if (name) {
      const h3 = document.createElement("h3");
      h3.textContent = name;
      cell.push(h3);
    }
    if (clean4(person.jobTitle)) {
      const p = document.createElement("p");
      p.textContent = clean4(person.jobTitle);
      cell.push(p);
    }
    if (person.linkedin) {
      const pinned = [...root.querySelectorAll("[data-excat-href]")].find((n) => n.getAttribute("data-excat-href") === person.linkedin);
      const aria = pinned ? pinned.getAttribute("data-excat-label") || "" : "";
      const label = aria.split(",").map(clean4).find((part) => /linkedin/i.test(part)) || "LinkedIn";
      cell.push(linkPara2(document, person.linkedin, label));
    }
    const profile = [...root.querySelectorAll("a[href]")].find((a) => {
      const aria = a.getAttribute("aria-label") || "";
      if (landing && /^(mailto|tel):/i.test(a.getAttribute("href") || "")) return false;
      return name && aria.includes(name) && !/linkedin/i.test(aria) && clean4(a.textContent);
    });
    if (profile) cell.push(linkPara2(document, profile.getAttribute("href"), profile.textContent));
    return cell;
  }
  function shiftingLinkRows(document, root, cfg) {
    let links = (cfg.links || []).map((l) => ({ label: clean4(l.button && l.button.label), url: l.button && l.button.url }));
    if (!links.length) {
      links = [...root.querySelectorAll("li a[href]")].map((a) => ({
        label: clean4(a.textContent.replace(/arrow_forward/g, "")),
        url: a.getAttribute("href")
      }));
    }
    const ul = document.createElement("ul");
    links.filter((l) => l.url && l.label).forEach((l) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = absUrl4(l.url);
      a.textContent = l.label;
      li.append(a);
      ul.append(li);
    });
    return ul.children.length ? [[ul]] : [[]];
  }
  function shiftingLinkImage(document, root, cfg) {
    const first = (cfg.links || []).find((l) => l.image && l.image.file);
    if (first) return makeImage(document, first.image.file, cfg.imageDecorative ? "" : first.image.imageAlt);
    const img = root.querySelector("img");
    return img ? makeImage(document, img.getAttribute("src"), img.getAttribute("alt")) : null;
  }
  function peopleRows(document, root, cfg, landing = false) {
    const panel = [];
    const title = clean4(decodeHtml4(document, cfg.peopleTitle).textContent);
    if (title) {
      const h2 = document.createElement("h2");
      h2.textContent = title;
      panel.push(h2);
    }
    panel.push(...richParagraphs2(document, decodeHtml4(document, cfg.peopleDescription)));
    if (cfg.peopleCTAUrl) panel.push(linkPara2(document, cfg.peopleCTAUrl, cfg.peopleCTATitle));
    if (cfg.seeMoreExpertsCTAUrl) panel.push(linkPara2(document, cfg.seeMoreExpertsCTAUrl, cfg.seeMoreExpertsCTATitle));
    const people = (cfg.peopleList || []).map((person) => personCell(document, root, person, landing)).filter((c) => c.length);
    return [panel, ...people];
  }
  function parse4(element, { document, params }) {
    const templateName = params && params.targets && params.targets.template && params.targets.template.name;
    const landing = templateName === "service-landing" || templateName === "service-detail";
    const root = element.closest("div.jumppoint, div.banner") || element;
    if (!root.parentNode) return;
    let cfg = readConfig3(root, "jumppoint");
    let row;
    if (cfg || root.matches("div.jumppoint")) {
      cfg = cfg || {};
      row = jumppointRows(document, root, cfg);
    } else {
      cfg = readConfig3(root, "banner") || {};
      if (cfg.bannerType === "shiftingImageLinks") {
        row = shiftingLinkRows(document, root, cfg);
      } else {
        if (cfg.bannerType && cfg.bannerType !== "people") return;
        row = peopleRows(document, root, cfg, landing);
      }
    }
    if (!row.some((cell) => cell.length)) return;
    const cells = [];
    const image = cfg.bannerType === "shiftingImageLinks" ? shiftingLinkImage(document, root, cfg) : photo(document, root, cfg);
    if (image) cells.push([image]);
    cells.push(row);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-photo-panel", cells });
    root.replaceWith(block);
  }

  // tools/importer/parsers/columns-alternating.js
  var ORIGIN5 = "https://www.jll.com";
  function absUrl5(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN5).href;
    } catch (e) {
      return value;
    }
  }
  function clean5(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }
  function decodeHtml5(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function richParagraphs3(document, container) {
    const out = [];
    const blocks = [...container.querySelectorAll("p, ul, ol")].filter((n) => !n.parentElement.closest("p, ul, ol"));
    const sources = blocks.length ? blocks : clean5(container.textContent) ? [container] : [];
    sources.forEach((src) => {
      const tag = /^(UL|OL)$/.test(src.tagName) ? src.tagName.toLowerCase() : "p";
      const node = document.createElement(tag);
      node.innerHTML = src.innerHTML;
      node.querySelectorAll("span").forEach((span) => span.replaceWith(...span.childNodes));
      node.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl5(n.getAttribute("href")));
      });
      if (clean5(node.textContent)) out.push(node);
    });
    return out;
  }
  function readConfig4(root, component) {
    const rc = root.matches && root.matches(`react-component[data-component="${component}"]`) ? root : root.querySelector(`react-component[data-component="${component}"][data-config]`);
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config"));
    } catch (e) {
      return null;
    }
  }
  function visibleText2(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("span").forEach((span) => {
      if (!span.children.length && /^[a-z]+(_[a-z]+)*$/.test(clean5(span.textContent))) span.remove();
    });
    return clean5(copy.textContent);
  }
  function cardsFromConfig(document, config) {
    if (!config || !Array.isArray(config.featuredCards) || !config.featuredCards.length) return null;
    const imageFirst = config.firstCardAssetAlignment !== "right";
    return config.featuredCards.map((card, idx) => ({
      image: card.image && card.image.imageUrl,
      alt: card.image && card.image.imageAlt || "",
      eyebrow: clean5(decodeHtml5(document, card.eyebrow).textContent),
      title: clean5(decodeHtml5(document, card.title).textContent),
      description: richParagraphs3(document, decodeHtml5(document, card.description)),
      links: (card.links || []).map((l) => ({ label: clean5(decodeHtml5(document, l.label).textContent), url: l.url })),
      imageFirst: idx % 2 === 0 ? imageFirst : !imageFirst
    }));
  }
  function cardsFromDom(document, root) {
    const articles = [...root.querySelectorAll("article.featured-card, .featured-card")].filter((a, i, arr) => !arr.some((o) => o !== a && o.contains(a)));
    if (!articles.length) return null;
    return articles.map((article) => {
      const img = article.querySelector(".featured-card__media-container img, img");
      const eyebrow = article.querySelector(".featured-card__eyebrow");
      const heading = article.querySelector(".featured-card__title, h1, h2, h3");
      const desc = article.querySelector(".featured-card__description");
      const row = article.querySelector(".featured-card__row");
      const flipped = row && (row.classList.contains("featured-card__flipped") || row.classList.contains("flex-row-reverse"));
      const links = [...article.querySelectorAll(".featured-card__link")].map((wrap) => {
        const a = wrap.querySelector("a[href]");
        return { label: visibleText2(a || wrap), url: a ? a.getAttribute("href") : "" };
      });
      return {
        image: img && img.getAttribute("src"),
        alt: img ? img.getAttribute("alt") || "" : "",
        eyebrow: eyebrow ? clean5(eyebrow.textContent) : "",
        title: heading ? clean5(heading.textContent) : "",
        description: desc ? richParagraphs3(document, desc) : [],
        links,
        imageFirst: !flipped
      };
    });
  }
  function buildRow(document, card) {
    let imageCell = "";
    if (card.image) {
      const img = document.createElement("img");
      img.src = absUrl5(card.image);
      img.alt = card.alt;
      imageCell = img;
    }
    const text = [];
    if (card.eyebrow) {
      const p = document.createElement("p");
      p.textContent = card.eyebrow;
      text.push(p);
    }
    if (card.title) {
      const h2 = document.createElement("h2");
      h2.textContent = card.title;
      text.push(h2);
    }
    text.push(...card.description);
    card.links.forEach((link) => {
      if (!link.label && !link.url) return;
      const p = document.createElement("p");
      if (link.url) {
        const a = document.createElement("a");
        a.href = absUrl5(link.url);
        a.textContent = link.label || absUrl5(link.url);
        p.append(a);
      } else {
        p.textContent = link.label;
      }
      text.push(p);
    });
    return card.imageFirst ? [imageCell, text] : [text, imageCell];
  }
  function bannerConfig(banner) {
    const cfg = readConfig4(banner, "banner");
    return cfg && cfg.bannerType === "sideContent" ? cfg : null;
  }
  function bannerDescription(document, container) {
    const out = [];
    const blocks = [...container.querySelectorAll("p, ul, ol, h1, h2, h3, h4, h5, h6")].filter((n) => !n.parentElement.closest("p, ul, ol, h1, h2, h3, h4, h5, h6"));
    const sources = blocks.length ? blocks : clean5(container.textContent) ? [container] : [];
    sources.forEach((src) => {
      let tag = "p";
      if (/^(UL|OL)$/.test(src.tagName)) tag = src.tagName.toLowerCase();
      else if (/^H[1-6]$/.test(src.tagName)) tag = "h3";
      const node = document.createElement(tag);
      node.innerHTML = src.innerHTML;
      node.querySelectorAll("span, font").forEach((span) => span.replaceWith(...span.childNodes));
      node.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl5(n.getAttribute("href")));
      });
      while (node.firstChild && node.firstChild.nodeName === "BR") node.firstChild.remove();
      while (node.lastChild && node.lastChild.nodeName === "BR") node.lastChild.remove();
      if (clean5(node.textContent)) out.push(node);
    });
    return out;
  }
  function bannerMedia(document, banner, cfg) {
    const video = banner.querySelector("video-js[data-video-id], video[data-video-id]");
    const videoId = cfg.videoPlayer || video && video.getAttribute("data-video-id");
    if (cfg.mediaType === "video" && videoId && cfg.videoAccountId) {
      const media = [];
      const posterEl = banner.querySelector("video[poster]");
      if (posterEl && posterEl.getAttribute("poster")) {
        const poster = document.createElement("img");
        poster.src = absUrl5(posterEl.getAttribute("poster"));
        poster.alt = "";
        media.push(poster);
      }
      const url = `https://players.brightcove.net/${cfg.videoAccountId}/default_default/index.html?videoId=${videoId}`;
      const titleEl = banner.querySelector(".vjs-dock-title");
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = url;
      a.textContent = clean5(titleEl && titleEl.textContent) || url;
      p.append(a);
      media.push(p);
      return media;
    }
    let src = cfg.imagePath || "";
    let alt = clean5(cfg.imageAltText);
    if (!src) {
      const img2 = banner.querySelector("img");
      if (img2) {
        src = img2.getAttribute("src") || "";
        alt = clean5(img2.getAttribute("alt"));
      }
    }
    if (!src) return "";
    const img = document.createElement("img");
    img.src = absUrl5(src);
    img.alt = alt;
    return img;
  }
  function bannerRow(document, banner, cfg) {
    const text = [];
    const title = clean5(decodeHtml5(document, cfg.sideContentRightSideTitle).textContent);
    if (title) {
      const h2 = document.createElement("h2");
      h2.textContent = title;
      text.push(h2);
    }
    text.push(...bannerDescription(document, decodeHtml5(document, cfg.sideContentRightSideDescription)));
    (cfg.sideContentLinkList || []).forEach((item) => {
      const label = clean5(decodeHtml5(document, item.sideContentLinkTitle).textContent);
      if (!item.sideContentLinkUrl && !label) return;
      const p = document.createElement("p");
      if (item.sideContentLinkUrl) {
        const a = document.createElement("a");
        a.href = absUrl5(item.sideContentLinkUrl);
        a.textContent = label || absUrl5(item.sideContentLinkUrl);
        p.append(a);
      } else {
        p.textContent = label;
      }
      text.push(p);
    });
    const media = bannerMedia(document, banner, cfg);
    const flip = cfg.sideContentRightLeftSideFlipOn === true || cfg.sideContentRightLeftSideFlipOn === "true";
    return flip ? [media, text] : [text, media];
  }
  function parseSideContent(banner, document) {
    const rows = [];
    const consumed = [];
    let current = banner;
    while (current) {
      const cfg = bannerConfig(current);
      if (!cfg) break;
      rows.push(bannerRow(document, current, cfg));
      if (current !== banner) consumed.push(current);
      let next = current.nextElementSibling;
      while (next && next.tagName === "HR") next = null;
      current = next && next.matches("div.banner") ? next : null;
    }
    if (!rows.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-alternating", cells: rows });
    consumed.forEach((n) => n.remove());
    banner.replaceWith(block);
  }
  function parseFeaturedTile(root, document) {
    const cfg = readConfig4(root, "featuredtile") || {};
    const text = [];
    const title = clean5(decodeHtml5(document, cfg.title).textContent);
    if (title) {
      const h2 = document.createElement("h2");
      h2.textContent = title;
      text.push(h2);
    }
    text.push(...bannerDescription(document, decodeHtml5(document, cfg.description)));
    if (cfg.ctaLink) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = absUrl5(cfg.ctaLink);
      a.textContent = clean5(cfg.ariaLabel) || title || absUrl5(cfg.ctaLink);
      p.append(a);
      text.push(p);
    }
    if (!text.length) return;
    const media = bannerMedia(document, root, {
      mediaType: cfg.videoPlayer ? "video" : "image",
      videoPlayer: cfg.videoPlayer,
      videoAccountId: cfg.account,
      imagePath: cfg.imagePath,
      imageAltText: cfg.imageAltText
    });
    const row = cfg.featuredTileFlipAsset === "right" ? [text, media] : [media, text];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-alternating", cells: [row] });
    root.replaceWith(block);
  }
  function parseContentBlock(root, document) {
    const cfg = readConfig4(root, "contentblock") || {};
    const renderedTitle = root.querySelector("h1, h2, h3");
    const img = root.querySelector("img");
    const link = cfg.primaryLink || {};
    const card = {
      image: cfg.image && cfg.image.imageUrl || img && img.getAttribute("src"),
      alt: cfg.image && cfg.image.imageAlt || img && img.getAttribute("alt") || "",
      eyebrow: "",
      title: clean5(decodeHtml5(document, cfg.title).textContent) || clean5(renderedTitle && renderedTitle.textContent),
      description: richParagraphs3(document, decodeHtml5(document, cfg.description)),
      links: link.url ? [{ label: clean5(link.label || link.ariaLabel), url: link.url }] : [],
      imageFirst: true
    };
    if (!card.title && !card.description.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-alternating", cells: [buildRow(document, card)] });
    root.replaceWith(block);
  }
  function applyColorCards(document, config, cards) {
    const source = config && Array.isArray(config.featuredCards) ? config.featuredCards : [];
    if (source.length !== cards.length || !source.every((c) => c.featuredCardType === "colorCards")) return;
    cards.forEach((card, i) => {
      card.description.push(...richParagraphs3(document, decodeHtml5(document, source[i].subDescription)));
      card.imageFirst = false;
    });
  }
  function parse5(element, { document, params }) {
    const templateName = params && params.targets && params.targets.template && params.targets.template.name;
    const contentBlock = element.closest("div.contentblock");
    if (contentBlock) {
      if (contentBlock.parentNode) parseContentBlock(contentBlock, document);
      return;
    }
    const tile = element.closest("div.featuredtile");
    if (tile) {
      if (tile.parentNode) parseFeaturedTile(tile, document);
      return;
    }
    const banner = element.closest("div.banner");
    if (banner && bannerConfig(banner)) {
      if (banner.parentNode) parseSideContent(banner, document);
      return;
    }
    const root = element.closest("div.featuredcardlist") || element;
    if (!root.parentNode) return;
    const config = readConfig4(root, "featuredcardlist");
    const fromConfig = cardsFromConfig(document, config);
    const cards = fromConfig || cardsFromDom(document, root);
    if (!cards || !cards.length) return;
    if (fromConfig && templateName === "service-design") applyColorCards(document, config, cards);
    const cells = cards.map((card) => buildRow(document, card));
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-alternating", cells });
    root.replaceWith(block);
  }

  // tools/importer/parsers/accordion-divided.js
  var ORIGIN6 = "https://www.jll.com";
  function absUrl6(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN6).href;
    } catch (e) {
      return value;
    }
  }
  function clean6(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }
  function decodeHtml6(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function readConfig5(root, component) {
    const sel = `react-component[data-component="${component}"]`;
    const rc = root.matches(sel) ? root : root.querySelector(`${sel}[data-config]`);
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config") || "null");
    } catch (e) {
      return null;
    }
  }
  function sanitize(node) {
    node.querySelectorAll("span, font, div").forEach((n) => n.replaceWith(...n.childNodes));
    node.querySelectorAll("*").forEach((n) => {
      [...n.attributes].forEach((attr) => {
        if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
      });
      if (n.tagName === "A") n.setAttribute("href", absUrl6(n.getAttribute("href")));
    });
    [...node.querySelectorAll("li")].reverse().forEach((li) => {
      if (!clean6(li.textContent)) li.remove();
    });
    [...node.querySelectorAll("ul, ol")].reverse().forEach((list) => {
      if (!list.children.length) list.remove();
    });
    while (node.firstChild && (node.firstChild.nodeName === "BR" || node.firstChild.nodeType === 3 && !clean6(node.firstChild.textContent))) node.firstChild.remove();
    while (node.lastChild && (node.lastChild.nodeName === "BR" || node.lastChild.nodeType === 3 && !clean6(node.lastChild.textContent))) node.lastChild.remove();
    return node;
  }
  function richContent(document, container) {
    const out = [];
    const blocks = [...container.querySelectorAll("p, ul, ol, h1, h2, h3, h4, h5, h6, table")].filter((n) => !n.parentElement.closest("p, ul, ol, h1, h2, h3, h4, h5, h6, table"));
    const sources = blocks.length ? blocks : clean6(container.textContent) ? [container] : [];
    sources.forEach((src) => {
      let tag = "p";
      if (/^(UL|OL)$/.test(src.tagName)) tag = src.tagName.toLowerCase();
      else if (/^H[1-6]$/.test(src.tagName)) tag = "h4";
      if (src.tagName === "TABLE") {
        [...src.querySelectorAll("tr")].forEach((tr) => {
          const p = document.createElement("p");
          p.textContent = [...tr.children].map((c) => clean6(c.textContent)).filter(Boolean).join(" | ");
          if (p.textContent) out.push(p);
        });
        return;
      }
      const node = document.createElement(tag);
      node.innerHTML = src.innerHTML;
      sanitize(node);
      if (clean6(node.textContent.replace(/&nbsp;/g, " "))) out.push(node);
    });
    return out;
  }
  function textPara(document, text) {
    const p = document.createElement("p");
    p.textContent = clean6(text);
    return p;
  }
  function accordionRows(document, root, cfg) {
    const items = Array.isArray(cfg.accordionItems) ? cfg.accordionItems : [];
    if (items.length) {
      return items.map((item) => {
        const title = clean6(decodeHtml6(document, item.title).textContent);
        const content = richContent(document, decodeHtml6(document, item.content));
        return title ? [[textPara(document, title)], content] : null;
      }).filter(Boolean);
    }
    return [...root.querySelectorAll('[data-testid="accordion-item"]')].map((item) => {
      const trigger = item.querySelector("h3, button");
      const region = item.querySelector('[role="region"]');
      const title = clean6(trigger && trigger.textContent);
      return title ? [[textPara(document, title)], region ? richContent(document, region) : []] : null;
    }).filter(Boolean);
  }
  function rotatingTileRows(document, cfg) {
    return (cfg.tiles || []).map((tile) => {
      const title = clean6(decodeHtml6(document, tile.title).textContent);
      if (!title) return null;
      const content = [];
      if (tile.imagePath) {
        const img = document.createElement("img");
        img.src = absUrl6(tile.imagePath);
        img.alt = tile.imageDecorative ? "" : clean6(tile.imageAltText);
        content.push(img);
      }
      content.push(...richContent(document, decodeHtml6(document, tile.description)));
      const bullets = (tile.bulletpoints || []).map((b) => clean6(decodeHtml6(document, b.bulletpoint).textContent)).filter(Boolean);
      if (bullets.length) {
        const ul = document.createElement("ul");
        bullets.forEach((b) => {
          const li = document.createElement("li");
          li.textContent = b;
          ul.append(li);
        });
        content.push(ul);
      }
      if (tile.ctalink) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = absUrl6(tile.ctalink);
        a.textContent = clean6(tile.ctatitle || tile.ctaTitle) || a.href;
        p.append(a);
        content.push(p);
      }
      return [[textPara(document, title)], content];
    }).filter(Boolean);
  }
  function parse6(element, { document }) {
    const root = element.closest("div.accordion, div.rotatingtile") || element;
    if (!root.parentNode) return;
    const intro = [];
    let rows;
    const renderedTitle = root.querySelector("h2");
    const rotating = readConfig5(root, "rotatingtile");
    if (rotating || root.matches("div.rotatingtile")) {
      const cfg = rotating || {};
      const title = clean6(decodeHtml6(document, cfg.title).textContent) || clean6(renderedTitle && renderedTitle.textContent);
      if (title) {
        const h2 = document.createElement("h2");
        h2.textContent = title;
        intro.push(h2);
      }
      intro.push(...richContent(document, decodeHtml6(document, cfg.description)));
      rows = rotatingTileRows(document, cfg);
    } else {
      const cfg = readConfig5(root, "accordion") || {};
      const title = clean6(decodeHtml6(document, cfg.accordiontile).textContent) || clean6(renderedTitle && renderedTitle.textContent);
      if (title) {
        const h2 = document.createElement("h2");
        h2.textContent = title;
        intro.push(h2);
      }
      rows = accordionRows(document, root, cfg);
    }
    if (!rows.length && !intro.length) return;
    const out = [...intro];
    if (rows.length) out.push(WebImporter.Blocks.createBlock(document, { name: "accordion-divided", cells: rows }));
    root.replaceWith(...out);
  }

  // tools/importer/parsers/carousel-split.js
  var ORIGIN7 = "https://www.jll.com";
  function absUrl7(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN7).href;
    } catch (e) {
      return value;
    }
  }
  function clean7(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }
  function decodeHtml7(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function richParagraphs4(document, container) {
    const out = [];
    const blocks = [...container.querySelectorAll("p, ul, ol")].filter((n) => !n.parentElement.closest("p, ul, ol"));
    const sources = blocks.length ? blocks : clean7(container.textContent) ? [container] : [];
    sources.forEach((src) => {
      const tag = /^(UL|OL)$/.test(src.tagName) ? src.tagName.toLowerCase() : "p";
      const node = document.createElement(tag);
      node.innerHTML = src.innerHTML;
      node.querySelectorAll("span").forEach((span) => span.replaceWith(...span.childNodes));
      node.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl7(n.getAttribute("href")));
      });
      if (clean7(node.textContent)) out.push(node);
    });
    return out;
  }
  function visibleText3(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("span").forEach((span) => {
      if (!span.children.length && /^[a-z]+(_[a-z]+)*$/.test(clean7(span.textContent))) span.remove();
    });
    return clean7(copy.textContent);
  }
  function readConfig6(root, component) {
    const rc = root.matches && root.matches(`react-component[data-component="${component}"]`) ? root : root.querySelector(`react-component[data-component="${component}"][data-config]`);
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config"));
    } catch (e) {
      return null;
    }
  }
  function slidesFromConfig(document, config) {
    if (!config || !Array.isArray(config.tiles) || !config.tiles.length) return null;
    return {
      title: clean7(decodeHtml7(document, config.title).textContent),
      slides: config.tiles.map((tile) => ({
        image: tile.imageUrl || "",
        alt: tile.carouselNotDecorativeImage ? clean7(decodeHtml7(document, tile.imageAlt || tile.title).textContent) : "",
        eyebrow: clean7(decodeHtml7(document, tile.eyebrow).textContent),
        title: clean7(decodeHtml7(document, tile.title).textContent),
        description: richParagraphs4(document, decodeHtml7(document, tile.description)),
        ctaLabel: clean7(decodeHtml7(document, tile.ctaTitle).textContent),
        ctaUrl: tile.ctaLink || ""
      }))
    };
  }
  function slidesFromDom(document, root) {
    const slideEls = [...root.querySelectorAll(".swiper-wrapper > .swiper-slide")].filter((s) => !s.classList.contains("swiper-slide-duplicate"));
    if (!slideEls.length) return null;
    const titleEl = [...root.querySelectorAll("h2")].find((h) => !h.closest(".swiper-slide"));
    return {
      title: titleEl ? clean7(titleEl.textContent) : "",
      slides: slideEls.map((slide) => {
        const img = slide.querySelector("img");
        const heading = slide.querySelector("h1, h2, h3, h4, h5, h6");
        const eyebrow = heading && heading.previousElementSibling && heading.previousElementSibling.tagName === "P" ? heading.previousElementSibling : null;
        const desc = heading ? heading.nextElementSibling : null;
        const links = [...slide.querySelectorAll("a[href]")].filter((a) => !desc || !desc.contains(a));
        const cta = links[links.length - 1];
        return {
          image: img ? img.getAttribute("src") || "" : "",
          alt: img ? img.getAttribute("alt") || "" : "",
          eyebrow: eyebrow ? clean7(eyebrow.textContent) : "",
          title: heading ? clean7(heading.textContent) : "",
          description: desc ? richParagraphs4(document, desc) : [],
          ctaLabel: cta ? visibleText3(cta) : "",
          ctaUrl: cta ? cta.getAttribute("href") : ""
        };
      })
    };
  }
  function buildRow2(document, slide) {
    let media = "";
    if (slide.image) {
      const img = document.createElement("img");
      img.src = absUrl7(slide.image);
      img.alt = slide.alt || "";
      media = img;
    }
    const content = [];
    if (slide.eyebrow) {
      const p = document.createElement("p");
      p.textContent = slide.eyebrow;
      content.push(p);
    }
    if (slide.title) {
      const h3 = document.createElement("h3");
      h3.textContent = slide.title;
      content.push(h3);
    }
    content.push(...slide.description);
    if (slide.ctaUrl || slide.ctaLabel) {
      const p = document.createElement("p");
      if (slide.ctaUrl) {
        const a = document.createElement("a");
        a.href = absUrl7(slide.ctaUrl);
        a.textContent = slide.ctaLabel || "Read more";
        p.append(a);
      } else {
        p.textContent = slide.ctaLabel;
      }
      content.push(p);
    }
    return [media, content];
  }
  function parse7(element, { document }) {
    if (!element.parentNode) return;
    if (element.querySelector("table") && !element.querySelector(".swiper-slide")) return;
    const root = element.closest("div.carouselsingledouble") || element;
    const data = slidesFromConfig(document, readConfig6(root, "carouselsingledouble")) || slidesFromDom(document, element);
    if (!data || !data.slides.length) return;
    if (data.slides.some((s) => !s.image || !s.title)) {
      const rendered = slidesFromDom(document, root);
      if (rendered && rendered.slides.length === data.slides.length) {
        data.slides.forEach((slide, i) => {
          const r = rendered.slides[i];
          if (!slide.image && r.image && !/^data:/.test(r.image)) Object.assign(slide, { image: r.image, alt: r.alt });
          if (!slide.title && r.title) Object.assign(slide, { title: r.title, eyebrow: slide.eyebrow || r.eyebrow });
          if (!slide.description.length && r.description.length) slide.description = r.description;
        });
      }
    }
    const slides = data.slides.filter((s) => s.image || s.title || s.eyebrow || s.description.length);
    if (!slides.length) return;
    const cells = slides.map((slide) => buildRow2(document, slide));
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-split", cells });
    if (data.title) {
      const h2 = document.createElement("h2");
      h2.textContent = data.title;
      element.replaceWith(h2, block);
    } else {
      element.replaceWith(block);
    }
  }

  // tools/importer/parsers/form.js
  var FORM_DEFINITION = "https://main--jll-ai--dzepeda601.aem.live/forms/contact-us.json";
  var FORM_SUBMIT = "https://demo.bbird.live/contact-us/";
  function linkCell(document, href) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = href;
    return [a];
  }
  function parse8(element, { document }) {
    const root = element.closest("div.eloquaform") || element;
    if (!root.parentNode) return;
    const cells = [
      [linkCell(document, FORM_DEFINITION)],
      [linkCell(document, FORM_SUBMIT)]
    ];
    const block = WebImporter.Blocks.createBlock(document, { name: "form", cells });
    root.replaceWith(block);
  }

  // tools/importer/parsers/tabs.js
  var ORIGIN8 = "https://www.jll.com";
  function absUrl8(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN8).href;
    } catch (e) {
      return value;
    }
  }
  function clean8(text) {
    return String(text || "").replace(/ /g, " ").replace(/\s+/g, " ").trim();
  }
  function decodeHtml8(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function readConfig7(root) {
    const rc = root.querySelector('react-component[data-component="tabbedinformation"][data-config]');
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config") || "null");
    } catch (e) {
      return null;
    }
  }
  function isBlank(node) {
    return node.nodeName === "BR" || node.nodeType === 3 && !clean8(node.textContent);
  }
  function richNodes(document, container) {
    const out = [];
    const sel = "p, ul, ol, h1, h2, h3, h4, h5, h6";
    const blocks = [...container.querySelectorAll(sel)].filter((n) => !n.parentElement.closest(sel));
    const sources = blocks.length ? blocks : clean8(container.textContent) ? [container] : [];
    sources.forEach((src) => {
      let tag = "p";
      if (/^(UL|OL)$/.test(src.tagName)) tag = src.tagName.toLowerCase();
      else if (/^H[1-6]$/.test(src.tagName)) tag = "h3";
      const node = document.createElement(tag);
      node.innerHTML = src.innerHTML;
      node.querySelectorAll("img, picture, svg, button").forEach((n) => n.remove());
      node.querySelectorAll("span, font, div").forEach((n) => n.replaceWith(...n.childNodes));
      [["b", "strong"], ["i", "em"]].forEach(([from, to]) => {
        node.querySelectorAll(from).forEach((n) => {
          const repl = document.createElement(to);
          repl.append(...n.childNodes);
          n.replaceWith(repl);
        });
      });
      node.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl8(n.getAttribute("href")));
      });
      node.querySelectorAll("strong, em").forEach((n) => {
        while (n.lastChild && isBlank(n.lastChild)) n.lastChild.remove();
        while (n.firstChild && isBlank(n.firstChild)) n.firstChild.remove();
        if (!clean8(n.textContent)) n.remove();
      });
      while (node.lastChild && isBlank(node.lastChild)) node.lastChild.remove();
      while (node.firstChild && isBlank(node.firstChild)) node.firstChild.remove();
      if (clean8(node.textContent)) out.push(node);
    });
    return out;
  }
  function linkPara3(document, label, href) {
    if (!clean8(label) || !href) return null;
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = absUrl8(href);
    a.textContent = clean8(label);
    p.append(a);
    return p;
  }
  function imagePara(document, src, alt) {
    if (!src) return null;
    const p = document.createElement("p");
    const img = document.createElement("img");
    img.src = absUrl8(src);
    img.alt = clean8(alt);
    p.append(img);
    return p;
  }
  function panelFromConfig(document, tab) {
    const nodes = [...richNodes(document, decodeHtml8(document, tab.headline))];
    const points = (tab.points || []).map((p) => clean8(decodeHtml8(document, p.bulletpoint).textContent).replace(/^-\s*/, "")).filter(Boolean);
    if (points.length) {
      const ul = document.createElement("ul");
      points.forEach((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        ul.append(li);
      });
      nodes.push(ul);
    }
    (tab.ctas || []).forEach((cta) => {
      const p = linkPara3(document, cta.ctatitle || cta.accessibilitylabel, cta.ctaurl);
      if (p) nodes.push(p);
    });
    const image = imagePara(document, tab.imageurl, tab.imageaccessibilitylabel);
    if (image) nodes.push(image);
    return nodes;
  }
  function tabsFromConfig(document, cfg) {
    const valid = (list2) => (Array.isArray(list2) ? list2 : []).filter((t) => t && clean8(t.title));
    const type = cfg.informationType === "text" ? "text" : "visual";
    const other = type === "text" ? "visual" : "text";
    let list = valid(cfg[type] && cfg[type].tabs);
    if (!list.length) list = valid(cfg[other] && cfg[other].tabs);
    return list.map((tab) => ({ title: clean8(tab.title), nodes: panelFromConfig(document, tab) }));
  }
  function tabsFromDom(document, root) {
    const labels = [...root.querySelectorAll('[role="tab"]')].map((t) => clean8(t.textContent)).filter(Boolean);
    const panel = root.querySelector('[role="tabpanel"]');
    return labels.map((title, i) => {
      const nodes = [];
      if (i === 0 && panel) {
        nodes.push(...richNodes(document, panel));
        const img = panel.querySelector("img");
        const image = img && imagePara(document, img.getAttribute("src"), img.getAttribute("alt"));
        if (image) nodes.push(image);
      }
      return { title, nodes };
    });
  }
  function parse9(element, { document }) {
    const root = element.closest("div.tabbedinformation") || element;
    if (!root.parentNode) return;
    const cfg = readConfig7(root);
    const tabs = (cfg ? tabsFromConfig(document, cfg) : tabsFromDom(document, root)).filter((tab) => tab.title);
    const renderedTitle = root.querySelector("h2");
    const title = clean8(decodeHtml8(document, cfg && cfg.maintitle).textContent) || clean8(renderedTitle && renderedTitle.textContent);
    const out = [];
    if (title) {
      const h2 = document.createElement("h2");
      h2.textContent = title;
      out.push(h2);
    }
    if (tabs.length) {
      const cells = tabs.map(({ title: label, nodes }) => [label, nodes.length ? nodes : ""]);
      out.push(WebImporter.Blocks.createBlock(document, { name: "tabs", variants: ["underline"], cells }));
    }
    if (!out.length) return;
    root.replaceWith(...out);
  }

  // tools/importer/transformers/jll-cleanup.js
  var ICON_NAMES = /* @__PURE__ */ new Set([
    "arrow_forward",
    "arrow_back",
    "arrow_downward",
    "arrow_upward",
    "chevron_left",
    "chevron_right",
    "play_arrow",
    "pause",
    "open_in_new",
    "expand_more",
    "expand_less",
    "keyboard_arrow_down",
    "keyboard_arrow_up",
    "search",
    "menu",
    "close",
    "north_east"
  ]);
  function removeAll(root, selectors) {
    selectors.forEach((sel) => {
      root.querySelectorAll(sel).forEach((el2) => el2.remove());
    });
  }
  function removeIconSpans(root) {
    root.querySelectorAll("span").forEach((span) => {
      if (span.children.length) return;
      const text = (span.textContent || "").trim();
      if (ICON_NAMES.has(text)) span.remove();
    });
  }
  function removeSlideAnnouncements(root) {
    removeAll(root, [".swiper-notification", ".swiper-pagination"]);
    root.querySelectorAll("[aria-live]").forEach((el2) => {
      if (!el2.children.length) el2.remove();
    });
    root.querySelectorAll("div, span, p").forEach((el2) => {
      if (el2.children.length) return;
      if (/^Slide \d+ of \d+/i.test((el2.textContent || "").trim())) el2.remove();
    });
  }
  function normalizeScene7Images(root) {
    root.querySelectorAll("img").forEach((img) => {
      let src = img.getAttribute("src") || "";
      if (!src.includes("/is/image/")) return;
      if (src.startsWith("//")) src = `https:${src}`;
      try {
        const url = new URL(src, "https://s7d1.scene7.com");
        const keep = url.search.replace(/^\?/, "").split("&").filter((p) => p && !/^(wid|hei|fmt|fit)=/.test(p));
        keep.push("fit=constrain,0", "wid=1600", "fmt=jpg");
        img.setAttribute("src", `${url.origin}${url.pathname}?${keep.join("&")}`);
      } catch (e) {
      }
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      img.removeAttribute("loading");
      const picture = img.closest("picture");
      if (picture) picture.querySelectorAll("source").forEach((s) => s.remove());
    });
  }
  function useDamWebRenditions(root) {
    root.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src") || "";
      if (!/^https:\/\/www\.jll\.com\/content\/dam\/[^?#]+\.(jpe?g|png)(\?[^#]*)?$/i.test(src)) return;
      const base = src.split("?")[0];
      img.setAttribute("src", `${base}/jcr:content/renditions/cq5dam.web.1280.1280.jpeg`);
    });
  }
  function transform(hookName, element, payload) {
    const root = element;
    if (hookName === "beforeTransform") {
      removeAll(root, [
        ".cmp-experiencefragment--header",
        "div.experiencefragment:has(.cmp-experiencefragment--header)",
        "footer.experiencefragment",
        ".cmp-experiencefragment--footer",
        "header",
        "footer",
        ".cmp-page__skiptomaincontent",
        "#onetrust-consent-sdk",
        "#onetrust-banner-sdk",
        "#onetrust-pc-sdk",
        ".onetrust-pc-dark-filter",
        "iframe.ot-text-resize",
        // Qualtrics site-intercept survey popup ("Share your feedback")
        '[class^="QSI"]',
        '[id^="QSI"]',
        '[class*=" QSI"]'
      ]);
      root.querySelectorAll("div.experiencefragment").forEach((el2) => {
        if (!el2.textContent.trim() && !el2.querySelector("img")) el2.remove();
      });
      removeAll(root, [
        "div.spotlightbroadcaster",
        "div.ghost"
      ]);
      root.querySelectorAll("div.embed").forEach((el2) => {
        if (!el2.querySelector("iframe, img, video, a") && !el2.textContent.trim()) el2.remove();
      });
      root.querySelectorAll("react-component").forEach((rc) => {
        if (rc.hasAttribute("data-config")) return;
        if (!rc.children.length && !rc.textContent.trim()) {
          const wrapper = rc.parentElement;
          rc.remove();
          if (wrapper && wrapper.matches("div.aem-GridColumn") && !wrapper.children.length && !wrapper.textContent.trim()) {
            wrapper.remove();
          }
        }
      });
      removeAll(root, [
        ".carousel-panel__nav-buttons",
        ".carousel-panel__nav-button-prev",
        ".carousel-panel__nav-button-next",
        ".swiper-button-prev",
        ".swiper-button-next"
      ]);
      removeSlideAnnouncements(root);
      removeIconSpans(root);
      removeAll(root, ["script", "style", "noscript", "link"]);
    }
    if (hookName === "afterTransform") {
      removeIconSpans(root);
      removeSlideAnnouncements(root);
      removeAll(root, [
        "header",
        "footer",
        "#onetrust-consent-sdk",
        ".cmp-page__skiptomaincontent",
        "iframe",
        "script",
        "style",
        "noscript",
        "link",
        "source",
        '[class^="QSI"]',
        '[id^="QSI"]',
        '[class*=" QSI"]'
      ]);
      root.querySelectorAll('img[src*="qualtrics.com"]').forEach((img) => {
        const container = img.closest("p, div") || img;
        const prev = container.previousElementSibling;
        if (prev && prev.tagName === "P" && /share your feedback/i.test(prev.textContent)) prev.remove();
        container.remove();
      });
      root.querySelectorAll("*").forEach((el2) => {
        [...el2.attributes].forEach((attr) => {
          const n = attr.name;
          if (n.startsWith("data-cmp-") || n.startsWith("data-analytics") || n.startsWith("data-track") || n === "data-config" || n === "data-component" || n === "data-state" || n === "onclick") {
            el2.removeAttribute(n);
          }
        });
      });
      normalizeScene7Images(root);
      useDamWebRenditions(root);
    }
  }

  // tools/importer/media-map.json
  var media_map_default = {
    "demo-sites/financing": {
      "https://cf-images.us-east-1.prod.boltdns.net/v1/jit/1268729899001/1d061185-779c-4428-8b89-c092f5e29781/main/1280x720/35s520ms/match/image.jpg": "/media-da/demo-sites/financing/image-fa385bc2.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1718739480/Prod/DealX/Img/21b861b2-dc96-4cd7-a394-71c331600dd2.jpg": "/media-da/demo-sites/financing/21b861b2-dc96-4cd7-a394-71c331600dd2-3c7b8f99.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/demo-sites/financing/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/demo-sites/financing/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/demo-sites/financing/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-creative-deal-strategy-unlocks-access-to-iconic-office-and-retail-asset?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/23-client-story-creative-deal-strategy-unlocks-access-to-iconic-office-and-retai-92a2b907.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-successfully-marketing-selling-and-financing-texas?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/23-client-story-successfully-marketing-selling-and-financing-texas-5d610e65.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-dollar800-million-seed-investment-secured-to-reposition-and-expand-an-industrial-park-portfolio?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/24-client-story-dollar800-million-seed-investment-secured-to-reposition-and-expa-b3cb2950.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-financing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/25-hub-financing-8f07ed50.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-financing?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/demo-sites/financing/25-hub-financing-7df67aae.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-italy-capital-markets-market-dynamics-q1-2025-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/25-insights-italy-capital-markets-market-dynamics-q1-2025-1-397f9dff.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-rome-office-market-dynamics-q1-2025-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/25-insights-rome-office-market-dynamics-q1-2025-2-9c4fcac3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-real-estate-perspective-november-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/26-insights-global-real-estate-perspective-november-2026-74efa078.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-cost-of-running-a-retail-bank-branch-network?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/demo-sites/financing/26-insights-the-cost-of-running-a-retail-bank-branch-network-1e5f83d9.jpg"
    },
    "drafts/property-marketing-reference": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1748440537/broker_profile_management_PROD/tf2afufnafahwrghku2d.jpg": "/media-da/drafts/property-marketing-reference/tf2afufnafahwrghku2d-e100a090.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1718739480/Prod/DealX/Img/21b861b2-dc96-4cd7-a394-71c331600dd2.jpg": "/media-da/drafts/property-marketing-reference/21b861b2-dc96-4cd7-a394-71c331600dd2-3c7b8f99.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/drafts/property-marketing-reference/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/drafts/property-marketing-reference/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/drafts/property-marketing-reference/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/2024-client-story-marketing-group-develops-winning-strategy-for-ship?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/2024-client-story-marketing-group-develops-winning-strategy-for-ship-d1e3dfb3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-cp-group-partners-with-jll-leasing-team-to-revive-sleepy-office-park?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/25-client-stories-cp-group-partners-with-jll-leasing-team-to-revive-sleepy-offic-512c71eb.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-delivering-samsung-modern-workspace?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/25-client-stories-delivering-samsung-modern-workspace-0e4c63a3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-piedmont-trust-jll-reposition-galleria-park?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/25-client-stories-piedmont-trust-jll-reposition-galleria-park-10a7fe0c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-avalonbays-upper-west-side-tower-achieves-full-retail-occupancy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/25-client-story-avalonbays-upper-west-side-tower-achieves-full-retail-occupancy-f67d9f48.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-the-facility-that-revolutionizing-water?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/25-client-story-the-facility-that-revolutionizing-water-d4efac01.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-marketing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/25-offering-property-marketing-6a4763ee.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-marketing?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/drafts/property-marketing-reference/25-offering-property-marketing-5dd4e355.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-propio-builds-culture-first-headquarters-to-accommodate?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/drafts/property-marketing-reference/26-client-story-propio-builds-culture-first-headquarters-to-accommodate-d6c71eb5.jpg"
    },
    "en-us/services": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-capital-markets?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-capital-markets-b7a05da2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-experience-services?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-experience-services-d3f2953a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-facilities-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-facilities-management-da401775.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-financing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-financing-8f07ed50.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-investing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-investing-4fe41c53.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-leasing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-leasing-bd8f5e78.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-occupancy-and-space-planning?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-occupancy-and-space-planning-d82de571.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-operations-and-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-operations-and-management-8dfa3cd9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-portfolio-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-portfolio-management-cfd9ff37.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-strategy-design?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-hub-strategy-design-856635c7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-future-of-space?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-lens-future-of-space-447b70c3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-green-leasing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-lens-green-leasing-7aea90fc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-leasing-for-owners?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-lens-leasing-for-owners-24216ea3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-leasing-for-tenants?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-lens-leasing-for-tenants-bd8a2acd.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-sustainability?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-lens-sustainability-e555d6e2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-agency-lending?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-agency-lending-a062ce28.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-artificial-intelligence?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-artificial-intelligence-c896921d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-capital-planning?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-capital-planning-7b4079d8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-construction-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-construction-management-a6449945.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-debt-advisory?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-debt-advisory-9e11a3a1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-decarbonization?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-decarbonization-ad210135.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-derivative-advisory?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-derivative-advisory-1e4e1b73.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-design-solutions?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-design-solutions-212dcf86.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-distressed-assets?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-distressed-assets-fb53f6f6.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-engineering?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-engineering-f840d720.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-environmental-property-condition?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-environmental-property-condition-85b9e156.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-equity?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-equity-bfc03ec4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-ev-charging-solutions?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-ev-charging-solutions-bafe022c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-future-labs?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-future-labs-c3ad5d06.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-global-tourism-and-destination-advisory?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-global-tourism-and-destination-advisory-1b2d928a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-higher-education-public-private-partnerships?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-higher-education-public-private-partnerships-7c80accc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-integrated?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-integrated-75a16785.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-investment-sales?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-investment-sales-ad91bfac.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-lease-administration?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-lease-administration-5e22b404.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-lease-restructuring?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-lease-restructuring-c4a1b9d4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-litigation-support-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-litigation-support-new-281ec874.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-loan-sales?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-loan-sales-6865c127.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-location-strategy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-location-strategy-0974f73f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-multisite-project-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-multisite-project-management-79d9fd0c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-optimization?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-optimization-2d783b75.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-program-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-program-management-fb0351f3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-project-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-project-management-feb5f337.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-property-management-49636ae0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-marketing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-property-marketing-6a4763ee.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-tax?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-property-tax-05a5089c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-quants?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-quants-5e1d46cb.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-relocation-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-relocation-new-de148420.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-supply-chain-and-logistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-supply-chain-and-logistics-a2dabeb8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-transaction-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-transaction-management-6f6a3bc9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-urban-logistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-urban-logistics-3b64613a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-valuations?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-offering-valuations-b090d471.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-service-energy-and-infrastructure-advisory?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/25-service-energy-and-infrastructure-advisory-6c756582.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-design-landing-design-145d0222.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-service-strategy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-design-service-strategy-08e4dc2e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-architecture?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-design-services-architecture-c7a7fe77.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-branding?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-design-services-branding-a2acdeec.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-furniture-hero-banner?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-design-services-furniture-hero-banner-e60189ba.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-offering-interiors?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-design-services-offering-interiors-bd78827f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-offering-cost-management-ce971a18.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-renewable-energy-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-offering-renewable-energy-new-a7d1ed51.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offerings-green-building-certifications-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/26-offerings-green-building-certifications-1-f147c186.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-infrastructure-advisory-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/jll-infrastructure-advisory-teaser-54aa7b9a.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/26-offering-consulting.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/cq5dam-web-1280-1280-448c90d3.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/project-management/26-offering-project-management.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/cq5dam-web-1280-1280-81624fb8.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/value-and-risk/25-hub-value-and-risk.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/cq5dam-web-1280-1280-9fcb7eec.jpeg"
    },
    "en-us/services/capital-markets": {
      "https://cf-images.us-east-1.prod.boltdns.net/v1/jit/1268729899001/1d061185-779c-4428-8b89-c092f5e29781/main/1280x720/35s520ms/match/image.jpg": "/media-da/en-us/services/capital-markets/image-fa385bc2.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1671548033/IC/Img/Original/kbhaqjqjbua0sminbglc.jpg": "/media-da/en-us/services/capital-markets/kbhaqjqjbua0sminbglc-9c112118.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1694729082/IC/Img/Original/ttmgclgwpeloypvo4swl.jpg": "/media-da/en-us/services/capital-markets/ttmgclgwpeloypvo4swl-e182e56f.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1700104355/Prod/DealX/Img/c86e38a7-e499-43d2-acab-1254c94c8de5.jpg": "/media-da/en-us/services/capital-markets/c86e38a7-e499-43d2-acab-1254c94c8de5-8d298b67.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1701979403/Prod/DealX/Img/6dfd7e53-efed-46be-b0f2-fc645bccdabf.jpg": "/media-da/en-us/services/capital-markets/6dfd7e53-efed-46be-b0f2-fc645bccdabf-3ff640ff.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1718739480/Prod/DealX/Img/21b861b2-dc96-4cd7-a394-71c331600dd2.jpg": "/media-da/en-us/services/capital-markets/21b861b2-dc96-4cd7-a394-71c331600dd2-3c7b8f99.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/en-us/services/capital-markets/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/en-us/services/capital-markets/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/en-us/services/capital-markets/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-creative-deal-strategy-unlocks-access-to-iconic-office-and-retail-asset?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/23-client-story-creative-deal-strategy-unlocks-access-to-iconic-office-and-retai-92a2b907.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-successfully-marketing-selling-and-financing-texas?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/23-client-story-successfully-marketing-selling-and-financing-texas-5d610e65.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-dollar800-million-seed-investment-secured-to-reposition-and-expand-an-industrial-park-portfolio?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/24-client-story-dollar800-million-seed-investment-secured-to-reposition-and-expa-b3cb2950.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-capital-markets?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/25-hub-capital-markets-b7a05da2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-capital-markets?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/capital-markets/25-hub-capital-markets-8353b20d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-amer-us-polk-county?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/25-research-amer-us-polk-county-4a9d7f2a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-us-office-philadelphia-suburbs?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/25-research-us-office-philadelphia-suburbs-0319dd18.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-us-office-report-one-south-county?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/25-research-us-office-report-one-south-county-30750449.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-real-estate-perspective-november-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/26-insights-global-real-estate-perspective-november-2026-74efa078.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-nyc-office-market-record-rent-meet-capital-drought?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/26-insights-nyc-office-market-record-rent-meet-capital-drought-fa46654a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-us-retail-q3-26?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/26-insights-us-retail-q3-26-22b710bb.jpg"
    },
    "en-us/services/capital-markets/private-investor": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730335749/broker_profile_management_PROD/qez0cnne2mmo4pfvt23f.jpg": "/media-da/en-us/services/capital-markets/private-investor/qez0cnne2mmo4pfvt23f-fb598175.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1765140913/broker_profile_management_PROD/rdbteefvrffk3pgehzb1.jpg": "/media-da/en-us/services/capital-markets/private-investor/rdbteefvrffk3pgehzb1-5b65aaf0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-city-therapeutics-finds-space?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/private-investor/25-client-stories-city-therapeutics-finds-space-683aae5f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-data-driven-success-bamboo-across-54-assets?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/private-investor/25-client-stories-data-driven-success-bamboo-across-54-assets-d9efff9c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-production-line-rebuild-capital-planning-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/private-investor/25-client-stories-production-line-rebuild-capital-planning-2-ce45edbc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guide-your-commercial-real-estate-loan-matures-this-year?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/private-investor/25-guide-your-commercial-real-estate-loan-matures-this-year-645e0013.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-private-investor?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/private-investor/25-lens-private-investor-07c4007b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-private-investor?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/capital-markets/private-investor/25-lens-private-investor-598321eb.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-webinar-maximizing-wealth-through-strategic-cre-investments-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/private-investor/25-webinar-maximizing-wealth-through-strategic-cre-investments-1-4cc0e5b2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-why-expert-cre-representation-pays--for-itself?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/private-investor/26-insights-why-expert-cre-representation-pays-for-itself-788b010b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-why-this-family-office-gives-jll-a-seat-image1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/capital-markets/private-investor/26-insights-why-this-family-office-gives-jll-a-seat-image1-ef860748.jpg"
    },
    "en-us/services/consulting": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-zynga-levels-up-its-global-workplace-strategy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/23-client-story-zynga-levels-up-its-global-workplace-strategy-c4960049.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-innovation-meets-history-transforming-big-tech-hq?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/25-client-stories-innovation-meets-history-transforming-big-tech-hq-19f8ea6a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-leading-medtech-company-reinvigorates?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/25-client-stories-leading-medtech-company-reinvigorates-ef84b7b7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-future-lab-accelerates-post-merger-integration?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-insights-future-lab-accelerates-post-merger-integration-a2c3abde.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-newsroom-jll-ireland-joins-pbsa-council-of-ireland?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-newsroom-jll-ireland-joins-pbsa-council-of-ireland-214c6c79.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-business-change?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-services-business-change-88e71c1f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-cost-pressure?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-services-cost-pressure-607ca674.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-cre-investment?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-services-cre-investment-c22f2aef.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-future-ready?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-services-future-ready-76ba82d0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-value-for-the-workplace?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-services-value-for-the-workplace-c3b8abb9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-webinar-higher-education-portfolio-planning-benchmark-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/26-webinar-higher-education-portfolio-planning-benchmark-2026-2447bb7c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/GettyImages-887882750?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/consulting/gettyimages-887882750-3376415e.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/26-offering-consulting.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/consulting/cq5dam-web-1280-1280-448c90d3.jpeg"
    },
    "en-us/services/design": {
      "https://cf-images.us-east-1.prod.boltdns.net/v1/jit/1268729899001/7605a618-55db-4c28-a0f8-e9c35052cca7/main/1280x720/34s826ms/match/image.jpg": "/media-da/en-us/services/design/image-bfc1faf4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-straightaway-unifies-hero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-client-story-straightaway-unifies-hero-af514e46.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design-strategy--featured-card-6?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-design-strategy-featured-card-6-f0cd59f6.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design-strategy-and-solutions-carousel-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-design-strategy-and-solutions-carousel-1-318880ab.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design-strategy-and-solutions-carousel-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-design-strategy-and-solutions-carousel-2-44fc450f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design-strategy-featured-card-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-design-strategy-featured-card-1-48acc9c8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design-strategy-featured-card-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-design-strategy-featured-card-2-dc415fe4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design-strategy-featured-card-3?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-design-strategy-featured-card-3-96be192a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design-strategy-featured-card-4?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-design-strategy-featured-card-4-de793faa.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design-strategy-featured-card-5?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-design-strategy-featured-card-5-005fe483.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-design?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/design/26-design-landing-design-09dfc976.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-landing-side-banner?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-landing-side-banner-548a207a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-project-zurich-bank?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-project-zurich-bank-b47e2c82.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-projects-tetrakpak?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-projects-tetrakpak-2061e638.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-strategy-banner?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-design-strategy-banner-f109d730.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-human-led-design-strategy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/26-insights-the-human-led-design-strategy-4cdea6b6.jpg"
    },
    "en-us/services/design/furniture": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1759758899/prod/xgf51xvh7r1zwebnpqe3.jpg": "/media-da/en-us/services/design/furniture/xgf51xvh7r1zwebnpqe3-486a6924.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1776420360/prod/qsl355tmonaxsxqfxfcz.jpg": "/media-da/en-us/services/design/furniture/qsl355tmonaxsxqfxfcz-9cb23fa7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-project-walnut-creek?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-project-walnut-creek-b854430c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-project-zurich-bank?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-project-zurich-bank-b47e2c82.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-projects-the-great-room-bangkok-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-projects-the-great-room-bangkok-1-b6c0b182.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-furniture-content-block?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-services-furniture-content-block-9476180e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-furniture-feature-card-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-services-furniture-feature-card-1-ae0940ae.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-furniture-feature-card-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-services-furniture-feature-card-2-0a2cdb0b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-furniture-feature-card-3?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-services-furniture-feature-card-3-1dbeb86c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-furniture-hero-banner?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-services-furniture-hero-banner-e60189ba.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-services-furniture-hero-banner?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/design/furniture/26-design-services-furniture-hero-banner-e0d24395.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-design-strategy-banner?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/design/furniture/26-design-strategy-banner-f109d730.jpg"
    },
    "en-us/services/experience-services": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/2025-guide-post-office-exterior?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/2025-guide-post-office-exterior-45165594.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-how-experience-management-doubled-leasing-activity-at-a-toronto-office-building-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/24-client-story-how-experience-management-doubled-leasing-activity-at-a-toronto--98f0ee14.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-experience-services?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/25-hub-experience-services-d3f2953a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-experience-services?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/experience-services/25-hub-experience-services-18cbca6f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-technology?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/25-hub-technology-69f602f8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-middle-east-and-africa-flexible-workspace-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/26-insights-middle-east-and-africa-flexible-workspace-1-2ed779ce.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-overview-of-the-flexible-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/26-insights-overview-of-the-flexible-office-78dc401f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-why-workplace-design-should-start-with-how-teams-work?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/experience-services/26-insights-why-workplace-design-should-start-with-how-teams-work-8817789c.jpg"
    },
    "en-us/services/facilities-management": {
      "https://cf-images.us-east-1.prod.boltdns.net/v1/static/1268729899001/a32a334f-32ce-418d-a83b-9687cccbd364/01e1ee24-15c0-4eba-8aff-7d01f05c205d/1280x720/match/image.jpg": "/media-da/en-us/services/facilities-management/image-a9a190d2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-ai-powered-facilities-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/25-client-story-ai-powered-facilities-management-2d766bae.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-facilities-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/facilities-management/25-hub-facilities-management-2ca3ee5f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/25-insights-global-state-of-facilities-management-report-2-e68c9194.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-cre-operations?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/25-lens-cre-operations-2ba7a923.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-building-tomorrows-workforce-today-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/26-insights-building-tomorrows-workforce-today-1-2696d052.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-energy-revamp-saves-tech-client-dollar?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/26-insights-energy-revamp-saves-tech-client-dollar-764384ed.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/26-insights-global-state-of-facilities-management-report-2-c6427cd1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-occupancy-benchmarking-report?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/26-insights-occupancy-benchmarking-report-1049ee34.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-real-estates-next-shift-is-physical-ai?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/26-insights-real-estates-next-shift-is-physical-ai-8c99d37b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-efficiency-premium-accelerates?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/26-insights-the-efficiency-premium-accelerates-d6db3edc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-what-modern-facilities-management-actually?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/26-insights-what-modern-facilities-management-actually-8cf0f39b.jpg"
    },
    "en-us/services/facilities-management/engineering": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-achieving-cost-savings-compliance-and-sustainability-in-medical-devices?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/23-client-story-achieving-cost-savings-compliance-and-sustainability-in-medical--d07cd59c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guides-quality-data-is-key-for-maximizing-asset-performance?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/25-guides-quality-data-is-key-for-maximizing-asset-performance-b71a0a31.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/25-insights-global-state-of-facilities-management-report-2-e68c9194.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-engineering?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/25-offering-engineering-f840d720.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-engineering?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/facilities-management/engineering/25-offering-engineering-f93b23b6.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-asset-tagging-the-golden-thread-smart-facilities?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/26-insights-asset-tagging-the-golden-thread-smart-facilities-95af21f1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-building-tomorrows-workforce-today-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/26-insights-building-tomorrows-workforce-today-1-2696d052.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-energy-revamp-saves-tech-client-dollar?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/26-insights-energy-revamp-saves-tech-client-dollar-764384ed.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/26-insights-global-state-of-facilities-management-report-2-c6427cd1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-optimizing-beyond-the-grid?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/engineering/26-insights-optimizing-beyond-the-grid-1a458072.jpg"
    },
    "en-us/services/facilities-management/integrated": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1789557276/prod/i8e0wyfeyptdxuv57pew.jpg": "/media-da/en-us/services/facilities-management/integrated/i8e0wyfeyptdxuv57pew-f4dcfd95.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-canadian-drug-company-s-fm-strategy-is-far-from-generic?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/23-client-story-canadian-drug-company-s-fm-strategy-is-far-from-generic-1c7c5e19.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-ai-powered-facilities-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/25-client-story-ai-powered-facilities-management-2d766bae.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/25-insights-global-state-of-facilities-management-report-2-e68c9194.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-cre-operations?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/25-lens-cre-operations-2ba7a923.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-integrated?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/25-offering-integrated-75a16785.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-integrated?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/facilities-management/integrated/25-offering-integrated-ae62c3d1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-building-tomorrows-workforce-today-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/26-insights-building-tomorrows-workforce-today-1-2696d052.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/26-insights-global-state-of-facilities-management-report-2-c6427cd1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-occupancy-benchmarking-report?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/26-insights-occupancy-benchmarking-report-1049ee34.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-real-estates-next-shift-is-physical-ai?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/26-insights-real-estates-next-shift-is-physical-ai-8c99d37b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-efficiency-premium-accelerates?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/26-insights-the-efficiency-premium-accelerates-d6db3edc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-what-modern-facilities-management-actually?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/facilities-management/integrated/26-insights-what-modern-facilities-management-actually-8cf0f39b.jpg"
    },
    "en-us/services/financing/agency-lending": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730333759/broker_profile_management_PROD/oblhgsbpg35rkpveyx0n.jpg": "/media-da/en-us/services/financing/agency-lending/oblhgsbpg35rkpveyx0n-523611b7.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730335768/broker_profile_management_PROD/hmmd65sgsys9biefkgmh.jpg": "/media-da/en-us/services/financing/agency-lending/hmmd65sgsys9biefkgmh-a93fc577.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guide-why-private-real-estate-wealth-building-window?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/25-guide-why-private-real-estate-wealth-building-window-d6d4ac74.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insight-global-bid-intensity-index?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/25-insight-global-bid-intensity-index-9847e7ef.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-jll-nordic-outlook-report-autumn-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/25-insights-jll-nordic-outlook-report-autumn-2025-b1d3157f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-agency-lending?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/25-offering-agency-lending-a062ce28.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-agency-lending?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/financing/agency-lending/25-offering-agency-lending-43e44417.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-nordic-spring?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/26-insights-nordic-spring-9f8e6e36.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/allure-apartments-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/allure-apartments-teaser-8578851d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/chase-village-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/chase-village-teaser-ab1d6f34.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/elk-river-senior-living-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/agency-lending/elk-river-senior-living-teaser-7781c614.jpg"
    },
    "en-us/services/financing/debt-advisory": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1774282174/prod/y64at7bkaim0rizexofn.jpg": "/media-da/en-us/services/financing/debt-advisory/y64at7bkaim0rizexofn-148750fc.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1784128672/prod/hgft2qki1u0oaptdvqxa.jpg": "/media-da/en-us/services/financing/debt-advisory/hgft2qki1u0oaptdvqxa-b7a7507a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/debt-advisory/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guide-why-private-real-estate-wealth-building-window?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/debt-advisory/25-guide-why-private-real-estate-wealth-building-window-d6d4ac74.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insight-global-bid-intensity-index?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/debt-advisory/25-insight-global-bid-intensity-index-9847e7ef.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-jll-nordic-outlook-report-autumn-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/debt-advisory/25-insights-jll-nordic-outlook-report-autumn-2025-b1d3157f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-debt-advisory?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/debt-advisory/25-offering-debt-advisory-9e11a3a1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-debt-advisory?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/financing/debt-advisory/25-offering-debt-advisory-28db36e3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-nordic-spring?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/debt-advisory/26-insights-nordic-spring-9f8e6e36.jpg"
    },
    "en-us/services/financing/derivative-advisory": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1755597037/broker_profile_management_PROD/epung6q7jmofdyevgpu0.jpg": "/media-da/en-us/services/financing/derivative-advisory/epung6q7jmofdyevgpu0-88fc891f.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1773240867/prod/uzjzpala3vaepp03xtkp.jpg": "/media-da/en-us/services/financing/derivative-advisory/uzjzpala3vaepp03xtkp-d90376a4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/derivative-advisory/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-derivative-advisory?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/derivative-advisory/25-offering-derivative-advisory-1e4e1b73.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-derivative-advisory?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/financing/derivative-advisory/25-offering-derivative-advisory-5deb06f6.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/derivative-advisory/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/derivative-advisory/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/derivative-advisory/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/derivative-advisory/26-insights-industrial-market-statistics-956f3b82.jpg"
    },
    "en-us/services/financing/distressed-assets": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730335704/broker_profile_management_PROD/yipdgqtdrp0ydq0r2j4j.jpg": "/media-da/en-us/services/financing/distressed-assets/yipdgqtdrp0ydq0r2j4j-56af6412.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733679629/broker_profile_management_PROD/lus4lkfwg2z8dpc5vu9a.jpg": "/media-da/en-us/services/financing/distressed-assets/lus4lkfwg2z8dpc5vu9a-b642baaa.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/distressed-assets/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-distressed-assets?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/distressed-assets/25-offering-distressed-assets-fb53f6f6.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-distressed-assets?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/financing/distressed-assets/25-offering-distressed-assets-d167920d.jpg"
    },
    "en-us/services/financing/loan-servicing": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730333762/broker_profile_management_PROD/jeu4juzlumciamrxst1k.jpg": "/media-da/en-us/services/financing/loan-servicing/jeu4juzlumciamrxst1k-8cecf438.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733684690/broker_profile_management_PROD/bydylp241khctibo6goo.jpg": "/media-da/en-us/services/financing/loan-servicing/bydylp241khctibo6goo-c6a897e4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/loan-servicing/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guide-why-private-real-estate-wealth-building-window?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/loan-servicing/25-guide-why-private-real-estate-wealth-building-window-d6d4ac74.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insight-protecting-and-creating-value-in-properties-and-places-at-risk-of-stranding?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/loan-servicing/25-insight-protecting-and-creating-value-in-properties-and-places-at-risk-of-str-63f8678a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-empowering-women-in-stem?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/loan-servicing/25-insights-empowering-women-in-stem-4adcaca0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-asset-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/loan-servicing/25-offering-asset-management-439b233c.jpg"
    },
    "en-us/services/financing/sales": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730335704/broker_profile_management_PROD/yipdgqtdrp0ydq0r2j4j.jpg": "/media-da/en-us/services/financing/sales/yipdgqtdrp0ydq0r2j4j-56af6412.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733679629/broker_profile_management_PROD/lus4lkfwg2z8dpc5vu9a.jpg": "/media-da/en-us/services/financing/sales/lus4lkfwg2z8dpc5vu9a-b642baaa.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1701979403/Prod/DealX/Img/6dfd7e53-efed-46be-b0f2-fc645bccdabf.jpg": "/media-da/en-us/services/financing/sales/6dfd7e53-efed-46be-b0f2-fc645bccdabf-3ff640ff.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/en-us/services/financing/sales/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/en-us/services/financing/sales/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/en-us/services/financing/sales/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-loan-sales?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/25-offering-loan-sales-6865c127.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-loan-sales?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/financing/sales/25-offering-loan-sales-4d7911d4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-sales-carousel2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/25-offering-sales-carousel2-f70e1f5d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-sales-carousel3?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/25-offering-sales-carousel3-02ca04b5.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/26-insights-industrial-market-statistics-956f3b82.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/synovus-financial-corp-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/financing/sales/synovus-financial-corp-teaser-48107212.jpg"
    },
    "en-us/services/future-of-spaces": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730332063/broker_profile_management_PROD/fi7uxa2lqddgiyjay2l2.jpg": "/media-da/en-us/services/future-of-spaces/fi7uxa2lqddgiyjay2l2-abfc7592.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733525364/broker_profile_management_PROD/rjcfxfmbkhmwodipo57w.jpg": "/media-da/en-us/services/future-of-spaces/rjcfxfmbkhmwodipo57w-89824521.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-heriot-watt-university-dubai?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/23-client-story-heriot-watt-university-dubai-cbf8d73a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-future-of-space?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/25-lens-future-of-space-447b70c3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-future-of-space?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/future-of-spaces/25-lens-future-of-space-2cc0749f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-designing-workplaces-to-drive-success?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/25-research-designing-workplaces-to-drive-success-67fec2a7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-evolving-corporate-real-estate-to-add-value?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/25-research-evolving-corporate-real-estate-to-add-value-2f9153ec.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-stories-lenovo-portfolio-transformation-success?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/26-client-stories-lenovo-portfolio-transformation-success-2385f827.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-chicago-public-schools-drives?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/26-client-story-chicago-public-schools-drives-c1adf1ca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-setting-the-benchmark-for-circular-inline-4?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/26-client-story-setting-the-benchmark-for-circular-inline-4-a41f9389.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-the-city-of-louisville-ky-receives-roadmap?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/26-client-story-the-city-of-louisville-ky-receives-roadmap-b1da4cb2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-middle-east-and-africa-flexible-workspace-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/26-insights-middle-east-and-africa-flexible-workspace-1-2ed779ce.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-overview-of-the-flexible-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/26-insights-overview-of-the-flexible-office-78dc401f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-why-workplace-design-should-start-with-how-teams-work?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/future-of-spaces/26-insights-why-workplace-design-should-start-with-how-teams-work-8817789c.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/premium-research/26-insights-global-design-trends-new.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/future-of-spaces/cq5dam-web-1280-1280-6ca4d507.jpeg"
    },
    "en-us/services/government-facilities-technology": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/government-facilities-technology/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-government-facilities-technology?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/government-facilities-technology/25-lens-government-facilities-technology-c2dfec3b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-us-office-washington-dc?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/government-facilities-technology/25-research-us-office-washington-dc-e984be5c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-getting-strategic-with-government-real-estate?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/government-facilities-technology/26-insights-getting-strategic-with-government-real-estate-1200ade7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-what-modern-facilities-management-actually?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/government-facilities-technology/26-insights-what-modern-facilities-management-actually-8cf0f39b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-why-you-need-a-strategy-for-your-government-properties?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/government-facilities-technology/26-insights-why-you-need-a-strategy-for-your-government-properties-8a4bc10f.jpg"
    },
    "en-us/services/higher-education-public-private-partnerships": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/higher-education-public-private-partnerships/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-higher-education-public-private-partnerships?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/higher-education-public-private-partnerships/25-offering-higher-education-public-private-partnerships-7c80accc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-higher-education-public-private-partnerships?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/higher-education-public-private-partnerships/25-offering-higher-education-public-private-partnerships-4363a653.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/higher-education-public-private-partnerships/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-o-alto-padrao-do-rio-de-janeiro-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/higher-education-public-private-partnerships/26-insights-o-alto-padrao-do-rio-de-janeiro-1-686e1b81.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-office-market-dynamics-q3-2026-taipei-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/higher-education-public-private-partnerships/26-insights-office-market-dynamics-q3-2026-taipei-1-0260a8da.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-us-retail-q3-26?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/higher-education-public-private-partnerships/26-insights-us-retail-q3-26-22b710bb.jpg",
      "https://www.jll.com/content/dam/legacy/jll-com/documents/pdf/research/americas/us/jll-us-8-crucial-factors.pdf": "/media-da/en-us/services/higher-education-public-private-partnerships/jll-us-8-crucial-factors-adbd23d3.pdf"
    },
    "en-us/services/infrastructure-advisory-services": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733679791/broker_profile_management_PROD/qvkpfolxch7hvmbq1rjy.jpg": "/media-da/en-us/services/infrastructure-advisory-services/qvkpfolxch7hvmbq1rjy-41afd5ca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/infrastructure-advisory-services/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-infrastructure-advisory?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/infrastructure-advisory-services/25-offering-infrastructure-advisory-4eab76c9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-office-market-dynamics-q3-2026-taipei-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/infrastructure-advisory-services/26-insights-office-market-dynamics-q3-2026-taipei-1-0260a8da.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-seoul-hotel-q2-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/infrastructure-advisory-services/26-insights-seoul-hotel-q2-2026-093bc20d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-seoul-industrial-q2-2026-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/infrastructure-advisory-services/26-insights-seoul-industrial-q2-2026-1-b7dcb969.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-seoul-office-market-dynamics-q2-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/infrastructure-advisory-services/26-insights-seoul-office-market-dynamics-q2-2026-8e020184.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-infrastructure-advisory-social?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/infrastructure-advisory-services/jll-infrastructure-advisory-social-7544310f.jpg"
    },
    "en-us/services/investing": {
      "https://cf-images.us-east-1.prod.boltdns.net/v1/jit/1268729899001/1d061185-779c-4428-8b89-c092f5e29781/main/1280x720/35s520ms/match/image.jpg": "/media-da/en-us/services/investing/image-fa385bc2.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1701979403/Prod/DealX/Img/6dfd7e53-efed-46be-b0f2-fc645bccdabf.jpg": "/media-da/en-us/services/investing/6dfd7e53-efed-46be-b0f2-fc645bccdabf-3ff640ff.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/en-us/services/investing/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/en-us/services/investing/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/en-us/services/investing/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-dollar800-million-seed-investment-secured-to-reposition-and-expand-an-industrial-park-portfolio?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/24-client-story-dollar800-million-seed-investment-secured-to-reposition-and-expa-b3cb2950.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-saxony?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/25-client-story-saxony-d9e693ab.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-investing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/25-hub-investing-4fe41c53.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-investing?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/investing/25-hub-investing-79b17479.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/26-insights-industrial-market-statistics-956f3b82.jpg"
    },
    "en-us/services/investing/banking": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730335514/broker_profile_management_PROD/mopyeswkkoo5ltthtjzr.jpg": "/media-da/en-us/services/investing/banking/mopyeswkkoo5ltthtjzr-bf96e58b.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730335845/broker_profile_management_PROD/xcynzh2kjqgvznbxmb43.jpg": "/media-da/en-us/services/investing/banking/xcynzh2kjqgvznbxmb43-b4b8b2f9.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1701979403/Prod/DealX/Img/6dfd7e53-efed-46be-b0f2-fc645bccdabf.jpg": "/media-da/en-us/services/investing/banking/6dfd7e53-efed-46be-b0f2-fc645bccdabf-3ff640ff.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/en-us/services/investing/banking/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/en-us/services/investing/banking/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/en-us/services/investing/banking/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-equity?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/25-offering-equity-bfc03ec4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-equity?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/investing/banking/25-offering-equity-601bf5b9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/26-insights-industrial-market-statistics-956f3b82.jpg",
      "https://www.jll.com/content/dam/jllcom/en/global/documents/policies/corporate/26-offering-banking-crs-disclosure-form.pdf": "/media-da/en-us/services/investing/banking/26-offering-banking-crs-disclosure-form-20a512e5.pdf"
    },
    "en-us/services/investing/banking/energy-and-infrastructure-advisory": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1741353551/broker_profile_management_PROD/xczkz60airver1dgnjm7.jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/xczkz60airver1dgnjm7-64ef727f.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1744210026/prod/kfh2fhdsyg8llztoy1r7.jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/kfh2fhdsyg8llztoy1r7-8ac1ddc2.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1761907256/prod/irl2ctu61ssragpnqx7r.jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/irl2ctu61ssragpnqx7r-00cd183b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-newsroom-jll-to-expand-us-energy-and-infrastructure?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/25-newsroom-jll-to-expand-us-energy-and-infrastructure-b073f2fd.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-service-energy-and-infrastructure-advisory?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/25-service-energy-and-infrastructure-advisory-6c756582.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-demand-is-settled?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/26-insights-demand-is-settled-35c2b21d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-generational-shift-in-global-power-is-here?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/26-insights-generational-shift-in-global-power-is-here-37037c36.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-how-owners-and-occupiers-are-collaborating?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/26-insights-how-owners-and-occupiers-are-collaborating-3d0ff98c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-advises-clearstone-energy-on-the-sale-of-uk-bess-project-teaser-800x600?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/jll-advises-clearstone-energy-on-the-sale-of-uk-bess-project-teaser-800x600-ff535e67.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-advises-harmony-energy-on-the-divestment-of-a-bess-project-in-france-teaser-800x600?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/jll-advises-harmony-energy-on-the-divestment-of-a-bess-project-in-france-teaser--99089526.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/25-service-energy-and-infrastructure-advisory-inline-3-new.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/cq5dam-web-1280-1280-c98d93e9.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/25-service-energy-and-infrastructure-advisory-inline-5-new.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/cq5dam-web-1280-1280-48c43bcb.jpeg",
      "https://www.jll.com/content/dam/legacy/jll-com/images/global/jll-utility-scale-battery-storage-opens-up-for-investors-teaser-800x600.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/cq5dam-web-1280-1280-183af695.jpeg",
      "https://www.jll.com/content/dam/legacy/jll-com/images/global/treant-and-insights/jll-how-solar-projects-are-tackling-power-market-challenge-teaser-800x600.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/investing/banking/energy-and-infrastructure-advisory/cq5dam-web-1280-1280-1ce3c127.jpeg"
    },
    "en-us/services/investing/optimization": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1778771214/prod/yoqqe1kxgas6h2nybmhx.jpg": "/media-da/en-us/services/investing/optimization/yoqqe1kxgas6h2nybmhx-549d6029.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/optimization/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-optimization?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/optimization/25-offering-optimization-2d783b75.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-optimization?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/investing/optimization/25-offering-optimization-3f1d1056.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/optimization/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/optimization/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/optimization/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/optimization/26-insights-industrial-market-statistics-956f3b82.jpg"
    },
    "en-us/services/investing/quants": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733676722/broker_profile_management_PROD/npvgp7rgr5av7gyolv03.jpg": "/media-da/en-us/services/investing/quants/npvgp7rgr5av7gyolv03-e398a10d.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1744269578/prod/zpnpbjtendyztkaaudhc.jpg": "/media-da/en-us/services/investing/quants/zpnpbjtendyztkaaudhc-0faa7fe6.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1762445670/prod/iwucwe1p6uirxeltd8zu.jpg": "/media-da/en-us/services/investing/quants/iwucwe1p6uirxeltd8zu-4389e8a4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/quants/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-quants?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/quants/25-offering-quants-5e1d46cb.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-quants?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/investing/quants/25-offering-quants-8efcb40c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/quants/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/quants/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-getting-data-centers-ready-for-the-ai-boom?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/quants/26-insights-getting-data-centers-ready-for-the-ai-boom-89d2529e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/quants/26-insights-industrial-market-statistics-956f3b82.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-and-slate-asset-management-announce-technology-joint-venture-to-tackle-data-challenges-for-real-estate-inves-49Nph6amYW?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/quants/jll-and-slate-asset-management-announce-technology-joint-venture-to-tackle-data--f8392a3f.jpg"
    },
    "en-us/services/investing/sales": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1755019747/prod/aov8b2gf1g1s3bxbgwq6.jpg": "/media-da/en-us/services/investing/sales/aov8b2gf1g1s3bxbgwq6-995382ed.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1778771214/prod/yoqqe1kxgas6h2nybmhx.jpg": "/media-da/en-us/services/investing/sales/yoqqe1kxgas6h2nybmhx-549d6029.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1701979403/Prod/DealX/Img/6dfd7e53-efed-46be-b0f2-fc645bccdabf.jpg": "/media-da/en-us/services/investing/sales/6dfd7e53-efed-46be-b0f2-fc645bccdabf-3ff640ff.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/en-us/services/investing/sales/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/en-us/services/investing/sales/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/en-us/services/investing/sales/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-bringing-home-a-competitive-deal-in-the-uk-living-sector?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/sales/23-client-story-bringing-home-a-competitive-deal-in-the-uk-living-sector-2ef1de2a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-creative-deal-strategy-unlocks-access-to-iconic-office-and-retail-asset?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/sales/23-client-story-creative-deal-strategy-unlocks-access-to-iconic-office-and-retai-92a2b907.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-jll-finding-a-buyer-for-a-complex-logistics-portfolio?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/sales/23-client-story-jll-finding-a-buyer-for-a-complex-logistics-portfolio-0c6cf270.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/sales/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-investment-sales?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/investing/sales/25-offering-investment-sales-ad91bfac.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-investment-sales?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/investing/sales/25-offering-investment-sales-7979a93b.jpg"
    },
    "en-us/services/leasing": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-advantis-builds-on-a-rich-history-of-service-to-create-a-headquarters-for-the-future?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/23-client-story-advantis-builds-on-a-rich-history-of-service-to-create-a-headqua-87a5fbee.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-moxion-power-electrifies-the-future?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/23-client-story-moxion-power-electrifies-the-future-dfddd4a0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-zynga-levels-up-its-global-workplace-strategy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/23-client-story-zynga-levels-up-its-global-workplace-strategy-c4960049.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-leasing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/25-hub-leasing-bd8f5e78.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-leasing?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/leasing/25-hub-leasing-dd9772ae.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-tech-leasing-hero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/25-lens-tech-leasing-hero-bb08b331.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-high-standard-offices-reach-lowest-vacancy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/26-insights-high-standard-offices-reach-lowest-vacancy-68e99406.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-logistics-market-sets-new-absorption-record?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/26-insights-logistics-market-sets-new-absorption-record-929cef9f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-o-alto-padrao-do-rio-de-janeiro-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/26-insights-o-alto-padrao-do-rio-de-janeiro-1-686e1b81.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-overview-of-the-flexible-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/26-insights-overview-of-the-flexible-office-78dc401f.jpg"
    },
    "en-us/services/leasing-for-owners": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730331444/broker_profile_management_PROD/cys9vtdicmrkaem4ighg.jpg": "/media-da/en-us/services/leasing-for-owners/cys9vtdicmrkaem4ighg-cf5eff03.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730332014/broker_profile_management_PROD/kakzy7jbnnleyvsczdnk.jpg": "/media-da/en-us/services/leasing-for-owners/kakzy7jbnnleyvsczdnk-813c8ef7.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1743773867/prod/tlcc45fioc8dhaleouzv.jpg": "/media-da/en-us/services/leasing-for-owners/tlcc45fioc8dhaleouzv-e0e7170f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/2025-guide-post-office-exterior?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/2025-guide-post-office-exterior-45165594.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-how-experience-management-doubled-leasing-activity-at-a-toronto-office-building-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/24-client-story-how-experience-management-doubled-leasing-activity-at-a-toronto--98f0ee14.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-leasing-for-owners?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/25-lens-leasing-for-owners-24216ea3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-leasing-for-owners?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/leasing-for-owners/25-lens-leasing-for-owners-4dc81df9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-tech-leasing-hero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/25-lens-tech-leasing-hero-bb08b331.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-stories-lenovo-portfolio-transformation-success?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/26-client-stories-lenovo-portfolio-transformation-success-2385f827.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-chicago-public-schools-drives?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/26-client-story-chicago-public-schools-drives-c1adf1ca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-setting-the-benchmark-for-circular-inline-4?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/26-client-story-setting-the-benchmark-for-circular-inline-4-a41f9389.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-the-city-of-louisville-ky-receives-roadmap?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/26-client-story-the-city-of-louisville-ky-receives-roadmap-b1da4cb2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-logistics-market-sets-new-absorption-record?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/26-insights-logistics-market-sets-new-absorption-record-929cef9f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-o-alto-padrao-do-rio-de-janeiro-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/26-insights-o-alto-padrao-do-rio-de-janeiro-1-686e1b81.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-newsroom-houston-skyline-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/26-newsroom-houston-skyline-teaser-880660dc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-newsroom-jll-kearny-newark-ios?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/26-newsroom-jll-kearny-newark-ios-a8d0c0a1.jpg"
    },
    "en-us/services/leasing-for-owners/property-marketing": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1748440537/broker_profile_management_PROD/tf2afufnafahwrghku2d.jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/tf2afufnafahwrghku2d-e100a090.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1701979403/Prod/DealX/Img/6dfd7e53-efed-46be-b0f2-fc645bccdabf.jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/6dfd7e53-efed-46be-b0f2-fc645bccdabf-3ff640ff.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/en-us/services/leasing-for-owners/property-marketing/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/2024-client-story-marketing-group-develops-winning-strategy-for-ship?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/2024-client-story-marketing-group-develops-winning-strategy-for-ship-d1e3dfb3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-cp-group-partners-with-jll-leasing-team-to-revive-sleepy-office-park?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/25-client-stories-cp-group-partners-with-jll-leasing-team-to-revive-sleepy-offic-512c71eb.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-delivering-samsung-modern-workspace?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/25-client-stories-delivering-samsung-modern-workspace-0e4c63a3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-piedmont-trust-jll-reposition-galleria-park?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/25-client-stories-piedmont-trust-jll-reposition-galleria-park-10a7fe0c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-avalonbays-upper-west-side-tower-achieves-full-retail-occupancy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/25-client-story-avalonbays-upper-west-side-tower-achieves-full-retail-occupancy-f67d9f48.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-the-facility-that-revolutionizing-water?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/25-client-story-the-facility-that-revolutionizing-water-d4efac01.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-marketing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/25-offering-property-marketing-6a4763ee.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-marketing?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/leasing-for-owners/property-marketing/25-offering-property-marketing-5dd4e355.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-propio-builds-culture-first-headquarters-to-accommodate?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-owners/property-marketing/26-client-story-propio-builds-culture-first-headquarters-to-accommodate-d6c71eb5.jpg"
    },
    "en-us/services/leasing-for-tenants": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730331444/broker_profile_management_PROD/cys9vtdicmrkaem4ighg.jpg": "/media-da/en-us/services/leasing-for-tenants/cys9vtdicmrkaem4ighg-cf5eff03.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730332396/broker_profile_management_PROD/k7zo0xrlhdetdt9ab6pz.jpg": "/media-da/en-us/services/leasing-for-tenants/k7zo0xrlhdetdt9ab6pz-1e80a865.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1743773867/prod/tlcc45fioc8dhaleouzv.jpg": "/media-da/en-us/services/leasing-for-tenants/tlcc45fioc8dhaleouzv-e0e7170f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-advantis-builds-on-a-rich-history-of-service-to-create-a-headquarters-for-the-future?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/23-client-story-advantis-builds-on-a-rich-history-of-service-to-create-a-headqua-87a5fbee.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-moxion-power-electrifies-the-future?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/23-client-story-moxion-power-electrifies-the-future-dfddd4a0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-us-office-market-dynamics-q3-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/25-insights-us-office-market-dynamics-q3-2025-f058b351.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-leasing-for-tenants?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/25-lens-leasing-for-tenants-bd8a2acd.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-leasing-for-tenants?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/leasing-for-tenants/25-lens-leasing-for-tenants-661972f5.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-tech-leasing-hero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/25-lens-tech-leasing-hero-bb08b331.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-stories-lenovo-portfolio-transformation-success?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/26-client-stories-lenovo-portfolio-transformation-success-2385f827.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-chicago-public-schools-drives?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/26-client-story-chicago-public-schools-drives-c1adf1ca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-setting-the-benchmark-for-circular-inline-4?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/26-client-story-setting-the-benchmark-for-circular-inline-4-a41f9389.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-the-city-of-louisville-ky-receives-roadmap?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/26-client-story-the-city-of-louisville-ky-receives-roadmap-b1da4cb2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/26-insights-industrial-market-statistics-956f3b82.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-tenant-demand-study?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/26-insights-industrial-tenant-demand-study-6643e8cc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-us-law-firms-q2-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/26-insights-us-law-firms-q2-2026-0e8a15b3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/Officeleasing_campaignpg-hero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/officeleasing-campaignpg-hero-2b0c4e33.jpg"
    },
    "en-us/services/leasing-for-tenants/lease-administration": {
      "https://res.cloudinary.com/jll-global-sandbox/image/upload/f_auto,q_auto/w_780/v1786630278/MyListing/public/prod/varurbugsi1vt4ogooga.jpg": "/media-da/en-us/services/leasing-for-tenants/lease-administration/varurbugsi1vt4ogooga-38f7f1d0.jpg",
      "https://res.cloudinary.com/jll-global-sandbox/image/upload/f_auto,q_auto/w_780/v1786631960/MyListing/public/prod/d069o5icopvy0sskdrbu.jpg": "/media-da/en-us/services/leasing-for-tenants/lease-administration/d069o5icopvy0sskdrbu-dde9efe4.jpg",
      "https://res.cloudinary.com/marketsphere/image/upload/f_auto,q_auto/w_780/g3fzoqsvh0hpuclnxzhr.jpg": "/media-da/en-us/services/leasing-for-tenants/lease-administration/g3fzoqsvh0hpuclnxzhr-4247b3b4.jpg",
      "https://res.cloudinary.com/marketsphere/image/upload/f_auto,q_auto/w_780/jyxffv2catgi8y3o8hoz.jpg": "/media-da/en-us/services/leasing-for-tenants/lease-administration/jyxffv2catgi8y3o8hoz-aafca9da.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-jll-lease-admin-mastery-bolsters-clients-bottom-line?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-administration/25-client-stories-jll-lease-admin-mastery-bolsters-clients-bottom-line-5f548132.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-sporting-goods-giant-scores-big-on-lease-shift?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-administration/25-client-stories-sporting-goods-giant-scores-big-on-lease-shift-75bae30e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guide-lease-administration-will-save-the-day-for-cre?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-administration/25-guide-lease-administration-will-save-the-day-for-cre-2daa318c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-lease-administration?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-administration/25-offering-lease-administration-5e22b404.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-lease-administration?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/leasing-for-tenants/lease-administration/25-offering-lease-administration-c9267b23.jpg"
    },
    "en-us/services/leasing-for-tenants/lease-restructuring": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730333934/broker_profile_management_PROD/gxn2zjnguzqk27jycltg.jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/gxn2zjnguzqk27jycltg-c19384ef.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730333941/broker_profile_management_PROD/j955bor9bdzzyscvn04o.jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/j955bor9bdzzyscvn04o-f0df10c2.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1785350163/prod/ecao3crolscv42itghyd.jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/ecao3crolscv42itghyd-af949277.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-lease-restructuring?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/25-offering-lease-restructuring-c4a1b9d4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-lease-restructuring?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/25-offering-lease-restructuring-ec793ec2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-high-standard-offices-reach-lowest-vacancy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/26-insights-high-standard-offices-reach-lowest-vacancy-68e99406.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-logistics-market-sets-new-absorption-record?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/26-insights-logistics-market-sets-new-absorption-record-929cef9f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-o-alto-padrao-do-rio-de-janeiro-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/26-insights-o-alto-padrao-do-rio-de-janeiro-1-686e1b81.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-overview-of-the-flexible-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/lease-restructuring/26-insights-overview-of-the-flexible-office-78dc401f.jpg"
    },
    "en-us/services/leasing-for-tenants/location-strategy": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730332275/broker_profile_management_PROD/ysauebueaynkhovrnpxe.jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/ysauebueaynkhovrnpxe-5975d112.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730332534/broker_profile_management_PROD/yevfqxcqfrtcrniut24z.jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/yevfqxcqfrtcrniut24z-70f06583.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1752697880/prod/d6fkmhwwb9ttrp7fgmgs.jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/d6fkmhwwb9ttrp7fgmgs-f3810be1.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1787234946/prod/imxlwlh19fr6arjr2q5o.jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/imxlwlh19fr6arjr2q5o-9d5882ff.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-fast-access-to-actionable-data-fuels?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/23-client-story-fast-access-to-actionable-data-fuels-4bec75f7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-moxion-power-electrifies-the-future?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/23-client-story-moxion-power-electrifies-the-future-dfddd4a0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-location-strategy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/25-offering-location-strategy-0974f73f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-location-strategy?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/leasing-for-tenants/location-strategy/25-offering-location-strategy-3b681b81.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-indianapolis-industrial?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/25-research-indianapolis-industrial-cd847373.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-real-estate-perspective-november-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/26-insights-global-real-estate-perspective-november-2026-74efa078.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-high-standard-offices-reach-lowest-vacancy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/26-insights-high-standard-offices-reach-lowest-vacancy-68e99406.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-us-retail-q3-26?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing-for-tenants/location-strategy/26-insights-us-retail-q3-26-22b710bb.jpg"
    },
    "en-us/services/leasing/green": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730332014/broker_profile_management_PROD/kakzy7jbnnleyvsczdnk.jpg": "/media-da/en-us/services/leasing/green/kakzy7jbnnleyvsczdnk-813c8ef7.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730332396/broker_profile_management_PROD/k7zo0xrlhdetdt9ab6pz.jpg": "/media-da/en-us/services/leasing/green/k7zo0xrlhdetdt9ab6pz-1e80a865.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/2023-geoscience-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/2023-geoscience-office-7e92ffcc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-jll-helps-create-world-leading-sustainable-and-inclusive-workplaces-for-firmenich?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/23-client-story-jll-helps-create-world-leading-sustainable-and-inclusive-workpla-68eece82.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-green-leasing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/25-lens-green-leasing-7aea90fc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-green-leasing?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/leasing/green/25-lens-green-leasing-0c777cc1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-green-leasing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/25-research-green-leasing-1ff62b5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-stories-lenovo-portfolio-transformation-success?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/26-client-stories-lenovo-portfolio-transformation-success-2385f827.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-chicago-public-schools-drives?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/26-client-story-chicago-public-schools-drives-c1adf1ca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-setting-the-benchmark-for-circular-inline-4?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/26-client-story-setting-the-benchmark-for-circular-inline-4-a41f9389.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-the-city-of-louisville-ky-receives-roadmap?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/26-client-story-the-city-of-louisville-ky-receives-roadmap-b1da4cb2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-how-hotel-owners-operators-are-syncing-up-on-esg-goals-new-teaser-800x600?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/leasing/green/jll-how-hotel-owners-operators-are-syncing-up-on-esg-goals-new-teaser-800x600-f901ae09.jpg"
    },
    "en-us/services/occupancy-space-planning": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guide-unlock-the-power-of-workplace-utilization-data?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/25-guide-unlock-the-power-of-workplace-utilization-data-8ab33b50.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-occupancy-and-space-planning?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/25-hub-occupancy-and-space-planning-d82de571.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-occupancy-and-space-planning?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/occupancy-space-planning/25-hub-occupancy-and-space-planning-faa2ef33.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/25-insights-global-state-of-facilities-management-report-2-e68c9194.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-the-city-of-louisville-ky-receives-roadmap?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/26-client-story-the-city-of-louisville-ky-receives-roadmap-b1da4cb2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-middle-east-and-africa-flexible-workspace-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/26-insights-middle-east-and-africa-flexible-workspace-1-2ed779ce.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-occupancy-benchmarking-report?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/26-insights-occupancy-benchmarking-report-1049ee34.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-overview-of-the-flexible-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/26-insights-overview-of-the-flexible-office-78dc401f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-why-workplace-design-should-start-with-how-teams-work?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/occupancy-space-planning/26-insights-why-workplace-design-should-start-with-how-teams-work-8817789c.jpg"
    },
    "en-us/services/operations-management": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/2024-client-story-agave-holdings-llc-develops-thriving-community-beacon-for-south-florida?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/2024-client-story-agave-holdings-llc-develops-thriving-community-beacon-for-sout-59a3c1db.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-how-experience-management-doubled-leasing-activity-at-a-toronto-office-building-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/24-client-story-how-experience-management-doubled-leasing-activity-at-a-toronto--98f0ee14.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-outperforming-by-outsourcing-global-technology-manufacturer?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/24-client-story-outperforming-by-outsourcing-global-technology-manufacturer-69b1db50.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-retail-development-frontrunner-increases-base-rents?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/24-client-story-retail-development-frontrunner-increases-base-rents-75c31884.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-operations-and-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/25-hub-operations-and-management-8dfa3cd9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-operations-and-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/operations-management/25-hub-operations-and-management-7d8bf052.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-cre-operations?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/25-lens-cre-operations-2ba7a923.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-asset-tagging-the-golden-thread-smart-facilities?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/26-insights-asset-tagging-the-golden-thread-smart-facilities-95af21f1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/26-insights-global-state-of-facilities-management-report-2-c6427cd1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-optimizing-beyond-the-grid?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/26-insights-optimizing-beyond-the-grid-1a458072.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-preparing-technology-labs-for-next-generation?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/operations-management/26-insights-preparing-technology-labs-for-next-generation-3d9c8df2.jpg"
    },
    "en-us/services/portfolio-management": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-innovation-meets-history-transforming-big-tech-hq?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/25-client-stories-innovation-meets-history-transforming-big-tech-hq-19f8ea6a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-jll-lease-admin-mastery-bolsters-clients-bottom-line?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/25-client-stories-jll-lease-admin-mastery-bolsters-clients-bottom-line-5f548132.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guide-transformational-power-of-real-estate-portfolio?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/25-guide-transformational-power-of-real-estate-portfolio-1c4774f5.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guides-6-steps-to-get-started-with-portfolio-optimization?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/25-guides-6-steps-to-get-started-with-portfolio-optimization-680d614b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-portfolio-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/25-hub-portfolio-management-cfd9ff37.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-portfolio-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/portfolio-management/25-hub-portfolio-management-db4f0dd5.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-technology?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/25-hub-technology-69f602f8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-portfolio-management-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/25-offering-portfolio-management-1-3a6f17a6.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-o-alto-padrao-do-rio-de-janeiro-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/26-insights-o-alto-padrao-do-rio-de-janeiro-1-686e1b81.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-office-market-dynamics-q3-2026-taipei-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/26-insights-office-market-dynamics-q3-2026-taipei-1-0260a8da.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-us-retail-q3-26?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/26-insights-us-retail-q3-26-22b710bb.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/client-story/25-client-stories-tech-firm-optimizes.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/portfolio-management/cq5dam-web-1280-1280-88da087f.jpeg"
    },
    "en-us/services/portfolio-management/capital-planning": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/capital-planning/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-capital-planning?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/capital-planning/25-offering-capital-planning-7b4079d8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-capital-planning?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/portfolio-management/capital-planning/25-offering-capital-planning-f6d262e3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-8-habits-that-keep-campus-portfolio-value-hidden?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/capital-planning/26-insights-8-habits-that-keep-campus-portfolio-value-hidden-5dafe6c1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-asset-tagging-the-golden-thread-smart-facilities?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/capital-planning/26-insights-asset-tagging-the-golden-thread-smart-facilities-95af21f1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/capital-planning/26-insights-global-state-of-facilities-management-report-2-c6427cd1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/capital-planning/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg"
    },
    "en-us/services/portfolio-management/transaction-management": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730331601/broker_profile_management_PROD/gyuejqlnobrbitz0pxhk.jpg": "/media-da/en-us/services/portfolio-management/transaction-management/gyuejqlnobrbitz0pxhk-5bb98287.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742556781/prod/eceekbywa0dc7cuwdn9c.jpg": "/media-da/en-us/services/portfolio-management/transaction-management/eceekbywa0dc7cuwdn9c-7ac01c72.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1756964040/broker_profile_management_PROD/pyvcfixdl4zicsojsqoj.jpg": "/media-da/en-us/services/portfolio-management/transaction-management/pyvcfixdl4zicsojsqoj-32983f15.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1757948177/prod/w2fkeeuiepvqtpzuapaq.jpg": "/media-da/en-us/services/portfolio-management/transaction-management/w2fkeeuiepvqtpzuapaq-6972b128.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-achieving-cost-savings-compliance-and-sustainability-in-medical-devices?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/transaction-management/23-client-story-achieving-cost-savings-compliance-and-sustainability-in-medical--d07cd59c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/transaction-management/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-why-transaction-management-should-be-a-strategic-game?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/transaction-management/25-insights-why-transaction-management-should-be-a-strategic-game-587b688f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-transaction-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/transaction-management/25-offering-transaction-management-6f6a3bc9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-transaction-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/portfolio-management/transaction-management/25-offering-transaction-management-d827cd2b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-8-habits-that-keep-campus-portfolio-value-hidden?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/transaction-management/26-insights-8-habits-that-keep-campus-portfolio-value-hidden-5dafe6c1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/transaction-management/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-lima-market-dynamics-office-h1-2026-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/transaction-management/26-insights-lima-market-dynamics-office-h1-2026-1-d8bf2d79.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-when-risk-moves-faster-than-institutional?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/portfolio-management/transaction-management/26-insights-when-risk-moves-faster-than-institutional-832d99b2.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/client-story/25-client-stories-tech-firm-optimizes.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/portfolio-management/transaction-management/cq5dam-web-1280-1280-88da087f.jpeg"
    },
    "en-us/services/project-management": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-hotelier-creates-unique-travel-experience-blending-art-and-history?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/24-client-story-hotelier-creates-unique-travel-experience-blending-art-and-histo-fcb3863d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-wells-fargo-center-transformation-is-a-slam-dunk-for-philadelphia?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/24-wells-fargo-center-transformation-is-a-slam-dunk-for-philadelphia-ae8d4796.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-fishing-point-charts-new-path-to-healthcare?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/25-client-stories-fishing-point-charts-new-path-to-healthcare-aa4b0183.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-jll-transforms-historic-manhattan-property?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/25-client-stories-jll-transforms-historic-manhattan-property-63f36eaa.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-building-for-certainty-2new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-insights-building-for-certainty-2new-e3a4af9f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-uaes-blueprint-for-living?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-insights-the-uaes-blueprint-for-living-2b5ef128.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-why-capital-planning-is-the--missing-link?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-insights-why-capital-planning-is-the-missing-link-4d9f0044.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-10-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-10-new-879aa228.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-11-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-11-new-392224b2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-1-2a60c594.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-2-b3e3c5f9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-3-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-3-new-5bb37c9c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-4-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-4-new-171d2f60.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-5-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-5-1-0a6d7450.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-6?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-6-0bc35b20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-7?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-7-6cbbf730.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-8-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-8-new-0c75a1e4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-project-management-inline-9?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/26-services-project-management-inline-9-4f141f13.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/insights/26-insights-how-universities-can-convert-old-offices-into-new-campuses.jpeg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cq5dam-web-1280-1280-03ae88d2.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/project-management/26-offering-project-management-image12.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cq5dam-web-1280-1280-32b63215.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/project-management/26-offering-project-management-image13.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cq5dam-web-1280-1280-31fe2c97.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/project-management/26-offering-project-management-image14.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cq5dam-web-1280-1280-ba0c1164.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/project-management/26-offering-project-management-image15.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cq5dam-web-1280-1280-84a3eccc.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/project-management/26-offering-project-management.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cq5dam-web-1280-1280-81624fb8.jpeg"
    },
    "en-us/services/project-management/construction": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-construction-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/construction/25-offering-construction-management-a6449945.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-construction-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/project-management/construction/25-offering-construction-management-c47e2b28.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-construction?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/construction/25-offering-construction-5b5e887c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-designing-workplaces-to-drive-success?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/construction/25-research-designing-workplaces-to-drive-success-67fec2a7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-future-of-work-survey?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/construction/26-insights-future-of-work-survey-4f48bdb1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-latam-office-fit-out-costs-guide-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/construction/26-insights-latam-office-fit-out-costs-guide-2026-0b3289a7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-the-importance-of-change-management-in-workplace-transformation-projects-teaser-800x600?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/construction/jll-the-importance-of-change-management-in-workplace-transformation-projects-tea-359de332.jpg"
    },
    "en-us/services/project-management/cost-management": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733677151/broker_profile_management_PROD/bsxqw5tuuya74amutcxf.jpg": "/media-da/en-us/services/project-management/cost-management/bsxqw5tuuya74amutcxf-5246669f.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1744003831/prod/jhyjhogwivy96g13fhpz.jpg": "/media-da/en-us/services/project-management/cost-management/jhyjhogwivy96g13fhpz-cea604dc.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1764613170/prod/kl74tfhmfekauyzqyoht.jpg": "/media-da/en-us/services/project-management/cost-management/kl74tfhmfekauyzqyoht-7b2daaa2.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1774436478/prod/nbanxzxfuudft6yaqb4u.jpg": "/media-da/en-us/services/project-management/cost-management/nbanxzxfuudft6yaqb4u-35446445.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-designing-workplaces-to-drive-success?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/25-research-designing-workplaces-to-drive-success-67fec2a7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-future-of-work-survey?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-insights-future-of-work-survey-4f48bdb1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-latam-office-fit-out-costs-guide-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-insights-latam-office-fit-out-costs-guide-2026-0b3289a7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management-image-11?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-image-11-495c263e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management-image-12?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-image-12-b3964272.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management-image-13?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-image-13-eadaf9d9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management-image-6?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-image-6-76bd1ade.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management-image-7?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-image-7-a0e034ab.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management-image-9?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-image-9-c588646b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management-image1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-image1-15c007e4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-ce971a18.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-cost-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/project-management/cost-management/26-offering-cost-management-a532ec32.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-the-importance-of-change-management-in-workplace-transformation-projects-teaser-800x600?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/cost-management/jll-the-importance-of-change-management-in-workplace-transformation-projects-tea-359de332.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/strategy-and-design/project-management-and-design/26-offering-cost-management-image-1.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cost-management/cq5dam-web-1280-1280-23458dc3.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/strategy-and-design/project-management-and-design/26-offering-cost-management-image-10.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cost-management/cq5dam-web-1280-1280-30ce7945.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/strategy-and-design/project-management-and-design/26-offering-cost-management-image-2.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cost-management/cq5dam-web-1280-1280-d67c2168.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/strategy-and-design/project-management-and-design/26-offering-cost-management-image-3.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cost-management/cq5dam-web-1280-1280-654ec95f.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/strategy-and-design/project-management-and-design/26-offering-cost-management-image-4.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cost-management/cq5dam-web-1280-1280-3de5cd91.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/strategy-and-design/project-management-and-design/26-offering-cost-management-image-5.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cost-management/cq5dam-web-1280-1280-81aca1a0.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/strategy-and-design/project-management-and-design/26-offering-cost-management-image-8.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/cost-management/cq5dam-web-1280-1280-322ae1a1.jpeg"
    },
    "en-us/services/project-management/development": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733677151/broker_profile_management_PROD/bsxqw5tuuya74amutcxf.jpg": "/media-da/en-us/services/project-management/development/bsxqw5tuuya74amutcxf-5246669f.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1750843734/prod/chsi2fqucuwbxhmadkrn.jpg": "/media-da/en-us/services/project-management/development/chsi2fqucuwbxhmadkrn-c74c321f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-project-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/25-offering-project-management-feb5f337.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-project-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/project-management/development/25-offering-project-management-545efff9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-industrial-santiago-industrial-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-industrial-santiago-industrial-1-5d102a22.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-demand-is-settled?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-insights-demand-is-settled-35c2b21d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-latam-office-fit-out-costs-guide-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-insights-latam-office-fit-out-costs-guide-2026-0b3289a7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-us-construction-perspective?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-insights-us-construction-perspective-5158df68.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-offering-project-management-image1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-offering-project-management-image1-c03700c8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-development-tile-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-services-development-tile-1-c081904d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-development-tile-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-services-development-tile-2-774e7e6d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-development-tile-3?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-services-development-tile-3-9cfefb58.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-development-tile-4?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/development/26-services-development-tile-4-4f6ecf92.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/26-services-development-tab-1.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/development/cq5dam-web-1280-1280-a0431810.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/26-services-development-tab-2.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/development/cq5dam-web-1280-1280-48404103.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/26-services-development-tab-3.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/development/cq5dam-web-1280-1280-1544c091.jpeg"
    },
    "en-us/services/project-management/multisite": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1730332877/broker_profile_management_PROD/sp6u7gjdvwm6hvep5sag.jpg": "/media-da/en-us/services/project-management/multisite/sp6u7gjdvwm6hvep5sag-38d3c4dc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/multisite/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-multisite-project-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/multisite/25-offering-multisite-project-management-79d9fd0c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-multisite-project-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/project-management/multisite/25-offering-multisite-project-management-c92beed1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-building-for-certainty-2new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/multisite/26-insights-building-for-certainty-2new-e3a4af9f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-uaes-blueprint-for-living?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/multisite/26-insights-the-uaes-blueprint-for-living-2b5ef128.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-why-capital-planning-is-the--missing-link?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/multisite/26-insights-why-capital-planning-is-the-missing-link-4d9f0044.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/insights/26-insights-how-universities-can-convert-old-offices-into-new-campuses.jpeg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/project-management/multisite/cq5dam-web-1280-1280-03ae88d2.jpeg"
    },
    "en-us/services/project-management/relocation": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733676373/broker_profile_management_PROD/asmwqrfp7w5qm2muwwgf.jpg": "/media-da/en-us/services/project-management/relocation/asmwqrfp7w5qm2muwwgf-c236b363.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742543265/prod/ybv1yw45m8xehzpp0sk1.jpg": "/media-da/en-us/services/project-management/relocation/ybv1yw45m8xehzpp0sk1-7e360cbe.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-advantis-builds-on-a-rich-history-of-service-to-create-a-headquarters-for-the-future?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/relocation/23-client-story-advantis-builds-on-a-rich-history-of-service-to-create-a-headqua-87a5fbee.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-gregory-and-appel-relocation-propels-them-from-historic?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/relocation/23-client-story-gregory-and-appel-relocation-propels-them-from-historic-a8d10347.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/relocation/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-relocation-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/relocation/25-offering-relocation-new-de148420.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-relocation-new?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/project-management/relocation/25-offering-relocation-new-0eb75a30.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-solves-storage-challenges-for-global-apparel-brand-social-1200x628?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/project-management/relocation/jll-solves-storage-challenges-for-global-apparel-brand-social-1200x628-63092d3e.jpg"
    },
    "en-us/services/property-management": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1773222216/prod/ntc9byopem61nwqym569.jpg": "/media-da/en-us/services/property-management/ntc9byopem61nwqym569-59075058.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/2024-client-story-agave-holdings-llc-develops-thriving-community-beacon-for-south-florida?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/2024-client-story-agave-holdings-llc-develops-thriving-community-beacon-for-sout-59a3c1db.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-how-experience-management-doubled-leasing-activity-at-a-toronto-office-building-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/24-client-story-how-experience-management-doubled-leasing-activity-at-a-toronto--98f0ee14.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-retail-development-frontrunner-increases-base-rents?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/24-client-story-retail-development-frontrunner-increases-base-rents-75c31884.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-raleigh-durham-retail-market-dynamics-1-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/25-insights-raleigh-durham-retail-market-dynamics-1-q1-2025-aa3c5b1b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-us-office-market-dynamics-q3-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/25-insights-us-office-market-dynamics-q3-2025-f058b351.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-cre-operations?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/25-lens-cre-operations-2ba7a923.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/25-offering-property-management-49636ae0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/property-management/25-offering-property-management-95854629.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-us-office-washington-dc?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/25-research-us-office-washington-dc-e984be5c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-impact-focused-retail-owner-transform?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/26-client-story-impact-focused-retail-owner-transform-ee568a30.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-back-to-school-2026-shopping-report-hero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/26-insights-back-to-school-2026-shopping-report-hero-5b474c0e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-game-on-why-some-stadium-districts?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/property-management/26-insights-game-on-why-some-stadium-districts-c38790f5.jpg"
    },
    "en-us/services/strategy-design": {
      "https://cf-images.us-east-1.prod.boltdns.net/v1/jit/1268729899001/efb96893-1d6e-4041-a157-fd1f9e5619fd/main/1280x720/32s128ms/match/image.jpg": "/media-da/en-us/services/strategy-design/image-59b93020.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-hotelier-creates-unique-travel-experience-blending-art-and-history?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/24-client-story-hotelier-creates-unique-travel-experience-blending-art-and-histo-fcb3863d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-ey-sets-new-standard-for-inclusion-and-sustainability-with-singapore-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/25-client-stories-ey-sets-new-standard-for-inclusion-and-sustainability-with-sin-2c85a0fc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-stories-jll-transforms-historic-manhattan-property?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/25-client-stories-jll-transforms-historic-manhattan-property-63f36eaa.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-strategy-design?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/strategy-design/25-hub-strategy-design-f2f04029.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-designing-workplaces-to-drive-success?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/25-research-designing-workplaces-to-drive-success-67fec2a7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-future-of-work-survey?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-insights-future-of-work-survey-4f48bdb1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-latam-office-fit-out-costs-guide-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-insights-latam-office-fit-out-costs-guide-2026-0b3289a7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-strategy-design-side-banner?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-services-strategy-design-side-banner-4face6be.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-strategy-design-tile-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-services-strategy-design-tile-1-574db940.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-strategy-design-tile-3-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-services-strategy-design-tile-3-1-d573195b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-strategy-design-tile-4-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-services-strategy-design-tile-4-2-7d4c89ea.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-strategy-design-tile-5-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-services-strategy-design-tile-5-1-7ba2577c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-strategy-design-tile-6?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-services-strategy-design-tile-6-08dd3be0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-services-strategy-design-tile-7-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/26-services-strategy-design-tile-7-2-ce9517c2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-the-importance-of-change-management-in-workplace-transformation-projects-teaser-800x600?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/strategy-design/jll-the-importance-of-change-management-in-workplace-transformation-projects-tea-359de332.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/26-services-strategy-design-tile-2-2.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/strategy-design/cq5dam-web-1280-1280-40e88a48.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/services/26-services-strategy-design-tile-8-1.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/strategy-design/cq5dam-web-1280-1280-03f27c98.jpeg"
    },
    "en-us/services/supply-chain": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1790027917/prod/etdxgs9lm21szbsuw4yh.jpg": "/media-da/en-us/services/supply-chain/etdxgs9lm21szbsuw4yh-8bf060a9.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-horizon-hobby-flies-into-new-supply-chain-strategy-one-model-plane-at-a-time?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/23-client-story-horizon-hobby-flies-into-new-supply-chain-strategy-one-model-pla-0f9d5879.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-moxion-power-electrifies-the-future?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/23-client-story-moxion-power-electrifies-the-future-dfddd4a0.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guides-five-things-you-need-to-consider-before-pinning-your-supply-chain-to-the-ground?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/25-guides-five-things-you-need-to-consider-before-pinning-your-supply-chain-to-t-6ef66ca1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-supply-chain-and-logistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/25-offering-supply-chain-and-logistics-a2dabeb8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-supply-chain-and-logistics?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/supply-chain/25-offering-supply-chain-and-logistics-b7e8a5fa.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-o-alto-padrao-do-rio-de-janeiro-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/26-insights-o-alto-padrao-do-rio-de-janeiro-1-686e1b81.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-office-market-dynamics-q3-2026-taipei-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/26-insights-office-market-dynamics-q3-2026-taipei-1-0260a8da.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-us-retail-q3-26?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/supply-chain/26-insights-us-retail-q3-26-22b710bb.jpg"
    },
    "en-us/services/sustainability": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/22-client-story-london-workspace-reduced-electricity-consumption?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/22-client-story-london-workspace-reduced-electricity-consumption-48ca3e5b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-jll-sets-international-banking-group-on-path-to-net-zero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/23-client-story-jll-sets-international-banking-group-on-path-to-net-zero-27a6eda3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-metros-25-million-solar-revenue-stream?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/24-client-story-metros-25-million-solar-revenue-stream-1a3e06cd.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-sustainability?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/25-lens-sustainability-e555d6e2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-sustainability?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/sustainability/25-lens-sustainability-c3b97f04.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-chicago-public-schools-drives?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/26-client-story-chicago-public-schools-drives-c1adf1ca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-setting-the-benchmark-for-circular-inline-4?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/26-client-story-setting-the-benchmark-for-circular-inline-4-a41f9389.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-client-story-standard-chartered-and-jll-win-net-zero-partnership-award?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/26-client-story-standard-chartered-and-jll-win-net-zero-partnership-award-ff1a642b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-hub-crrem-banner-green-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/26-hub-crrem-banner-green-new-c6e8a115.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-energy-revamp-saves-tech-client-dollar?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/26-insights-energy-revamp-saves-tech-client-dollar-764384ed.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-getting-data-centers-ready-for-the-ai-boom?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/26-insights-getting-data-centers-ready-for-the-ai-boom-89d2529e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-how-owners-and-occupiers-are-collaborating?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/26-insights-how-owners-and-occupiers-are-collaborating-3d0ff98c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-efficiency-premium-accelerates?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/26-insights-the-efficiency-premium-accelerates-d6db3edc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/Guy-Grainger-headshot-teaser-size?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/guy-grainger-headshot-teaser-size-a1159628.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/premium-research/25-research-low-carbon-buildings-create-economic-value.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/sustainability/cq5dam-web-1280-1280-97e964e1.jpeg"
    },
    "en-us/services/sustainability/decarbonization": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733680231/broker_profile_management_PROD/mbx7nhqqfaaoonwvzbga.jpg": "/media-da/en-us/services/sustainability/decarbonization/mbx7nhqqfaaoonwvzbga-378695d2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-a-global-insurance-firm-powers-esg-strategy-with-novel-risk-modeling?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/decarbonization/23-client-story-a-global-insurance-firm-powers-esg-strategy-with-novel-risk-mode-08aba8df.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-university-makes-progress-toward-ambitious-carbon-reduction-goals?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/decarbonization/23-client-story-university-makes-progress-toward-ambitious-carbon-reduction-goal-dda0f3a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/decarbonization/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-decarbonization?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/decarbonization/25-offering-decarbonization-ad210135.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-decarbonization?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/sustainability/decarbonization/25-offering-decarbonization-10ea3115.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-the-commercial-case-for-making-buildings-more-sustainable-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/decarbonization/25-research-the-commercial-case-for-making-buildings-more-sustainable-1-bb7a8fcc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-energy-revamp-saves-tech-client-dollar?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/decarbonization/26-insights-energy-revamp-saves-tech-client-dollar-764384ed.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-getting-data-centers-ready-for-the-ai-boom?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/decarbonization/26-insights-getting-data-centers-ready-for-the-ai-boom-89d2529e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-efficiency-premium-accelerates?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/decarbonization/26-insights-the-efficiency-premium-accelerates-d6db3edc.jpg"
    },
    "en-us/services/sustainability/electric-vehicle-charging": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733679791/broker_profile_management_PROD/qvkpfolxch7hvmbq1rjy.jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/qvkpfolxch7hvmbq1rjy-41afd5ca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-invisible-urban-charging-powers-up-with-strategy-for-global-expansion?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/24-client-story-invisible-urban-charging-powers-up-with-strategy-for-global-expa-9dbe06b4.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-ev-charging-solutions?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/25-offering-ev-charging-solutions-bafe022c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-ev-charging-solutions?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/sustainability/electric-vehicle-charging/25-offering-ev-charging-solutions-0d77663a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-the-commercial-case-for-making-buildings-more-sustainable-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/25-research-the-commercial-case-for-making-buildings-more-sustainable-1-bb7a8fcc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-energy-revamp-saves-tech-client-dollar?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/26-insights-energy-revamp-saves-tech-client-dollar-764384ed.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-getting-data-centers-ready-for-the-ai-boom?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/26-insights-getting-data-centers-ready-for-the-ai-boom-89d2529e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-efficiency-premium-accelerates?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/26-insights-the-efficiency-premium-accelerates-d6db3edc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/georgia-dot-ev-charging-announcement-teaser?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/electric-vehicle-charging/georgia-dot-ev-charging-announcement-teaser-efcc1a2b.jpg"
    },
    "en-us/services/sustainability/program-management": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/program-management/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-program-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/program-management/25-offering-program-management-fb0351f3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-program-management?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/sustainability/program-management/25-offering-program-management-87927000.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-the-commercial-case-for-making-buildings-more-sustainable-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/program-management/25-research-the-commercial-case-for-making-buildings-more-sustainable-1-bb7a8fcc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-energy-revamp-saves-tech-client-dollar?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/program-management/26-insights-energy-revamp-saves-tech-client-dollar-764384ed.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-getting-data-centers-ready-for-the-ai-boom?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/program-management/26-insights-getting-data-centers-ready-for-the-ai-boom-89d2529e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-the-efficiency-premium-accelerates?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/program-management/26-insights-the-efficiency-premium-accelerates-d6db3edc.jpg"
    },
    "en-us/services/sustainability/renewable-energy": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733679791/broker_profile_management_PROD/qvkpfolxch7hvmbq1rjy.jpg": "/media-da/en-us/services/sustainability/renewable-energy/qvkpfolxch7hvmbq1rjy-41afd5ca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/renewable-energy/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-renewable-energy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/renewable-energy/25-offering-renewable-energy-1695200d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-renewable-energy?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/sustainability/renewable-energy/25-offering-renewable-energy-1571a21c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-how-owners-and-occupiers-are-collaborating?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/renewable-energy/26-insights-how-owners-and-occupiers-are-collaborating-3d0ff98c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-optimizing-rooftop-potential?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/renewable-energy/26-insights-optimizing-rooftop-potential-83dd08de.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-where-energy-meets-property?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/renewable-energy/26-insights-where-energy-meets-property-f2fc8a77.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-utility-scale-battery-storage-opens-up-for-investors-teaser-800x600?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/sustainability/renewable-energy/jll-utility-scale-battery-storage-opens-up-for-investors-teaser-800x600-7fb73364.jpg"
    },
    "en-us/services/technology": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-consumer-tech-company?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-client-story-consumer-tech-company-21c89ffb.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-global-banks-offices-get-smarter?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-client-story-global-banks-offices-get-smarter-19ed7141.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-investment-banking-firm-smart-buildings?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-client-story-investment-banking-firm-smart-buildings-97666fe3.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-telecom-data-bi?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-client-story-telecom-data-bi-7e97c3f1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-technology-image1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-hub-technology-image1-077a739f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-technology?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-hub-technology-69f602f8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-technology?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/technology/25-hub-technology-f5df5c00.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-product-effective-property-and-portfolio-management-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-product-effective-property-and-portfolio-management-1-4177aebc.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-product-jll-azara-powered-by-jll-falcon-inline-5?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-product-jll-azara-powered-by-jll-falcon-inline-5-791468a6.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-service-managed-technology?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-service-managed-technology-a454ea41.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-service-technology%20oversight?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-service-technology-oversight-18074e33.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-webinar-ai-ready-tech-stack?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/25-webinar-ai-ready-tech-stack-52ebf0b1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-hub-ai-powered-asset-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/26-hub-ai-powered-asset-management-c70c8daa.jpg"
    },
    "en-us/services/technology/artificial-intelligence": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-client-story-ai-powered-facilities-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/25-client-story-ai-powered-facilities-management-2d766bae.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-artificial-intelligence?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/25-offering-artificial-intelligence-c896921d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-artificial-intelligence?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/technology/artificial-intelligence/25-offering-artificial-intelligence-f10384f2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-hub-ai-advice-backed-by-experience?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/26-hub-ai-advice-backed-by-experience-bd1d3851.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-hub-ai-better-intelligence?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/26-hub-ai-better-intelligence-02af649a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-hub-ai-uncover-opportunities?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/26-hub-ai-uncover-opportunities-f0e042cd.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-2026-technology-industry-trends?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/26-insights-2026-technology-industry-trends-6ab612fe.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-how-ai-shopping-agents-will-reshape-real-estate?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/26-insights-how-ai-shopping-agents-will-reshape-real-estate-bc902770.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-how-to-get-out-of-the-slow-lane-in-real-estate?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/26-insights-how-to-get-out-of-the-slow-lane-in-real-estate-cf2ed3b5.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-is-the-tipping-point-for-robotics-in-real-estate-coming?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/26-insights-is-the-tipping-point-for-robotics-in-real-estate-coming-ace69f2e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-real-estates-next-shift-is-physical-ai?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/artificial-intelligence/26-insights-real-estates-next-shift-is-physical-ai-8c99d37b.jpg"
    },
    "en-us/services/technology/cre-operations": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guide-smart-building-simplified?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/cre-operations/25-guide-smart-building-simplified-a25b2f17.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-cre-operations-inline1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/cre-operations/25-lens-cre-operations-inline1-3d47e90c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-cre-operations-inline2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/cre-operations/25-lens-cre-operations-inline2-1d34d705.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-cre-operations?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/cre-operations/25-lens-cre-operations-2ba7a923.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-cre-operations?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/technology/cre-operations/25-lens-cre-operations-beda1248.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-webinar-the-state-of-facilities-management-technology-2025-webinar?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/cre-operations/25-webinar-the-state-of-facilities-management-technology-2025-webinar-5764f031.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-state-of-facilities-management-report-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/cre-operations/26-insights-global-state-of-facilities-management-report-2-c6427cd1.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-lens-cre-operations-inline-us?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/cre-operations/26-lens-cre-operations-inline-us-73575862.jpg"
    },
    "en-us/services/technology/financial-investing": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-campaign-capital-markets-technology?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/financial-investing/25-campaign-capital-markets-technology-54fca59c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-campaign-capital-markets-technology?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/technology/financial-investing/25-campaign-capital-markets-technology-2e83e25a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insight-global-bid-intensity-index?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/financial-investing/25-insight-global-bid-intensity-index-9847e7ef.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/financial-investing/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-newsroom-jll-arranges-135m-in-equity-and-construction-financing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/financial-investing/26-newsroom-jll-arranges-135m-in-equity-and-construction-financing-a69e1bf7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-newsroom-jll-arranges-95m-refinancing-for-luxury-multifamily-property?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/financial-investing/26-newsroom-jll-arranges-95m-refinancing-for-luxury-multifamily-property-dfd76141.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-newsroom-jll-arranges-financing-for-lightstone?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/financial-investing/26-newsroom-jll-arranges-financing-for-lightstone-08e18c3a.jpg"
    },
    "en-us/services/technology/leasing": {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-leasing-inline-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/leasing/25-lens-leasing-inline-1-3276280e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-leasing-inline-2?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/leasing/25-lens-leasing-inline-2-4f4dc1cb.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-tech-leasing-hero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/technology/leasing/25-lens-tech-leasing-hero-bb08b331.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-tech-leasing-hero?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/technology/leasing/25-lens-tech-leasing-hero-4cde43d7.jpg"
    },
    "en-us/services/urban-logistics": {
      "https://cf-images.us-east-1.prod.boltdns.net/v1/jit/4884802277001/4ab782a9-538e-45b6-8a81-7e2deb0b318a/main/1280x720/2m51s232ms/match/image.jpg": "/media-da/en-us/services/urban-logistics/image-3339e792.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1749060895/prod/ny5xcfvogzag9jlkf7wn.jpg": "/media-da/en-us/services/urban-logistics/ny5xcfvogzag9jlkf7wn-1be8c738.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/urban-logistics/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-guides-find-the-ideal-location-for-your-heavy-manufacturing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/urban-logistics/25-guides-find-the-ideal-location-for-your-heavy-manufacturing-e4e212d8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-navigating-construction-industry-volatility-in-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/urban-logistics/25-insights-navigating-construction-industry-volatility-in-2025-d0fe337a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-urban-logistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/urban-logistics/25-offering-urban-logistics-3b64613a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-urban-logistics?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/urban-logistics/25-offering-urban-logistics-5e2cc193.jpg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/guide/25-guide-modern-strategies-for-last-mile-delivery-in-urban-areas.jpg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/urban-logistics/cq5dam-web-1280-1280-c3673dcd.jpeg",
      "https://www.jll.com/content/dam/jllcom/non-text/images/stock/insights/26-insights-innovation-geographies.jpeg/jcr:content/renditions/cq5dam.web.1280.1280.jpeg": "/media-da/en-us/services/urban-logistics/cq5dam-web-1280-1280-c2f2d5d8.jpeg"
    },
    "en-us/services/value-risk": {
      "https://cf-images.us-east-1.prod.boltdns.net/v1/jit/1268729899001/1d061185-779c-4428-8b89-c092f5e29781/main/1280x720/35s520ms/match/image.jpg": "/media-da/en-us/services/value-risk/image-fa385bc2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-a-global-insurance-firm-powers-esg-strategy-with-novel-risk-modeling?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/23-client-story-a-global-insurance-firm-powers-esg-strategy-with-novel-risk-mode-08aba8df.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-community-housing-provider-reduces-valuation-time-and-cost?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/23-client-story-community-housing-provider-reduces-valuation-time-and-cost-db7d8116.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-leveraging-data-to-fuel-net-zero-value-for-planet-and-profit?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/23-client-story-leveraging-data-to-fuel-net-zero-value-for-planet-and-profit-2a6dc839.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/25-global-divider-0d1a9952.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-value-and-risk?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/25-hub-value-and-risk-029d4c9a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insight-workplace-wellbeing-still-missing-the-mark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/25-insight-workplace-wellbeing-still-missing-the-mark-1fd66954.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-amenities-als-erfolgsfaktor-von-buroimmobilien-latest?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/25-insights-amenities-als-erfolgsfaktor-von-buroimmobilien-latest-2a97d8b8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-insights-navigating-construction-industry-volatility-in-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/25-insights-navigating-construction-industry-volatility-in-2025-d0fe337a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-brazil-industrial-outlook-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/25-research-brazil-industrial-outlook-q1-2025-9c64cd09.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-ai-human-valuation-a-powerful-team-teaser-800x600?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/jll-ai-human-valuation-a-powerful-team-teaser-800x600-9217185d.jpg"
    },
    "en-us/services/value-risk/due-diligence": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742478221/prod/wwne8emussbztavamjoo.jpg": "/media-da/en-us/services/value-risk/due-diligence/wwne8emussbztavamjoo-691f96b6.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742543503/prod/banmyq0hegp9baedf3rt.jpg": "/media-da/en-us/services/value-risk/due-diligence/banmyq0hegp9baedf3rt-e58ad03d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-a-global-insurance-firm-powers-esg-strategy-with-novel-risk-modeling?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/23-client-story-a-global-insurance-firm-powers-esg-strategy-with-novel-risk-mode-08aba8df.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-community-housing-provider-reduces-valuation-time-and-cost?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/23-client-story-community-housing-provider-reduces-valuation-time-and-cost-db7d8116.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-leveraging-data-to-fuel-net-zero-value-for-planet-and-profit?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/23-client-story-leveraging-data-to-fuel-net-zero-value-for-planet-and-profit-2a6dc839.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-environmental-property-condition?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/25-offering-environmental-property-condition-85b9e156.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-environmental-property-condition?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/value-risk/due-diligence/25-offering-environmental-property-condition-82887c2e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/due-diligence/26-insights-industrial-market-statistics-956f3b82.jpg"
    },
    "en-us/services/value-risk/litigation-support": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742543372/prod/wsfri0ymjzv6c434hmas.jpg": "/media-da/en-us/services/value-risk/litigation-support/wsfri0ymjzv6c434hmas-2848ccaf.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742543437/prod/nayj4g30csaf6v6eu7m0.jpg": "/media-da/en-us/services/value-risk/litigation-support/nayj4g30csaf6v6eu7m0-54c52187.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742543561/prod/fxbjbncjg8vxzfl5avnf.jpg": "/media-da/en-us/services/value-risk/litigation-support/fxbjbncjg8vxzfl5avnf-2244742d.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742543563/prod/y0s3brbsogveefvtvnxp.jpg": "/media-da/en-us/services/value-risk/litigation-support/y0s3brbsogveefvtvnxp-0a5b83bf.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/litigation-support/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-litigation-support-new?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/litigation-support/25-offering-litigation-support-new-281ec874.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-litigation-support-new?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/value-risk/litigation-support/25-offering-litigation-support-new-38aec6c5.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/litigation-support/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/litigation-support/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/litigation-support/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/litigation-support/26-insights-industrial-market-statistics-956f3b82.jpg"
    },
    "en-us/services/value-risk/property-tax": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742228862/prod/eht6hchn5xtlvohlvycf.jpg": "/media-da/en-us/services/value-risk/property-tax/eht6hchn5xtlvohlvycf-5b4d3049.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742543266/prod/bc2wffmacw2idjodr5gi.jpg": "/media-da/en-us/services/value-risk/property-tax/bc2wffmacw2idjodr5gi-336b8bca.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/property-tax/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-tax?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/property-tax/25-offering-property-tax-05a5089c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-property-tax?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/value-risk/property-tax/25-offering-property-tax-142a7c06.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/property-tax/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/property-tax/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/property-tax/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/property-tax/26-insights-industrial-market-statistics-956f3b82.jpg"
    },
    "en-us/services/value-risk/risk": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733679235/broker_profile_management_PROD/wp1qovb00ikr07wl4bxi.jpg": "/media-da/en-us/services/value-risk/risk/wp1qovb00ikr07wl4bxi-9125b310.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1769005795/prod/htl0uvh6koehyi7cwkf8.jpg": "/media-da/en-us/services/value-risk/risk/htl0uvh6koehyi7cwkf8-27a01303.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1789557276/prod/i8e0wyfeyptdxuv57pew.jpg": "/media-da/en-us/services/value-risk/risk/i8e0wyfeyptdxuv57pew-f4dcfd95.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-community-housing-provider-reduces-valuation-time-and-cost?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/23-client-story-community-housing-provider-reduces-valuation-time-and-cost-db7d8116.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-leveraging-data-to-fuel-net-zero-value-for-planet-and-profit?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/23-client-story-leveraging-data-to-fuel-net-zero-value-for-planet-and-profit-2a6dc839.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/24-client-story-jll-helps-international-bank-simplify-portfolio-valuation-and-risk-assessment?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/24-client-story-jll-helps-international-bank-simplify-portfolio-valuation-and-ri-09ae5078.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/26-insights-industrial-market-statistics-956f3b82.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-risk-hero?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/risk/jll-risk-hero-885e65fe.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/jll-risk-hero?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/value-risk/risk/jll-risk-hero-da92cc67.jpg"
    },
    "en-us/services/value-risk/valuations": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1742543522/prod/d5jegdveyfnwxqhliume.jpg": "/media-da/en-us/services/value-risk/valuations/d5jegdveyfnwxqhliume-65ce2b9b.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1782309272/prod/wjkpadodtmsr5ddcc9w7.jpg": "/media-da/en-us/services/value-risk/valuations/wjkpadodtmsr5ddcc9w7-ff4aa293.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-a-global-insurance-firm-powers-esg-strategy-with-novel-risk-modeling?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/23-client-story-a-global-insurance-firm-powers-esg-strategy-with-novel-risk-mode-08aba8df.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-leveraging-data-to-fuel-net-zero-value-for-planet-and-profit?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/23-client-story-leveraging-data-to-fuel-net-zero-value-for-planet-and-profit-2a6dc839.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/23-client-story-unlocking-the-green-premium-with-expert-data-driven-valuation?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/23-client-story-unlocking-the-green-premium-with-expert-data-driven-valuation-2685b5a6.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-valuations?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/25-offering-valuations-b090d471.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-valuations?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/en-us/services/value-risk/valuations/25-offering-valuations-a12ed940.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-columbus-office?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/25-research-columbus-office-d4319c20.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-research-dublin-capital-markets-dynamics-q1-2025?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/25-research-dublin-capital-markets-dynamics-q1-2025-9e314c5e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-dublin-residential-market-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/26-insights-dublin-residential-market-1-1f7ab916.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-industrial-market-statistics?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/value-risk/valuations/26-insights-industrial-market-statistics-956f3b82.jpg"
    },
    "en-us/services/workplace-strategy": {
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733525364/broker_profile_management_PROD/rjcfxfmbkhmwodipo57w.jpg": "/media-da/en-us/services/workplace-strategy/rjcfxfmbkhmwodipo57w-89824521.jpg",
      "https://res.cloudinary.com/jll-global-broker-profile/image/upload/v1733678939/broker_profile_management_PROD/fxgghpsdveikrff2210z.jpg": "/media-da/en-us/services/workplace-strategy/fxgghpsdveikrff2210z-8a15b333.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1701979403/Prod/DealX/Img/6dfd7e53-efed-46be-b0f2-fc645bccdabf.jpg": "/media-da/en-us/services/workplace-strategy/6dfd7e53-efed-46be-b0f2-fc645bccdabf-3ff640ff.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1731526501/Prod/DealX/Img/707a89e0-9099-4de3-8e50-ae451488f743.jpg": "/media-da/en-us/services/workplace-strategy/707a89e0-9099-4de3-8e50-ae451488f743-ff52b172.jpg",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1743437729/Prod/DealX/Img/6ae412cf-b0ea-441f-805f-1431123ac3d4.png": "/media-da/en-us/services/workplace-strategy/6ae412cf-b0ea-441f-805f-1431123ac3d4-98161a2b.png",
      "https://res.cloudinary.com/jll-global-cmg/image/upload/f_auto,q_auto/w_780/v1746457376/Prod/DealX/Img/047a8782-880a-4dab-896a-ec631c3aba34.jpg": "/media-da/en-us/services/workplace-strategy/047a8782-880a-4dab-896a-ec631c3aba34-04b4c65e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-divider-contact?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/workplace-strategy/25-global-divider-contact-372907a8.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-workplace-strategy?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/workplace-strategy/25-offering-workplace-strategy-d82c0527.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-higher-education-portfolio-planning-benchmark?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/workplace-strategy/26-insights-higher-education-portfolio-planning-benchmark-1205a24d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-o-alto-padrao-do-rio-de-janeiro-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/workplace-strategy/26-insights-o-alto-padrao-do-rio-de-janeiro-1-686e1b81.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-office-market-dynamics-q3-2026-taipei-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/workplace-strategy/26-insights-office-market-dynamics-q3-2026-taipei-1-0260a8da.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-us-retail-q3-26?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/en-us/services/workplace-strategy/26-insights-us-retail-q3-26-22b710bb.jpg"
    },
    index: {
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-career-brokerage-sales?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-career-brokerage-sales-c6e59d59.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-career-path-early-careers?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-career-path-early-careers-9f3053ae.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-career-path-facilities-property-management?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-career-path-facilities-property-management-367ec583.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-collection-industries?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-collection-industries-69e778ec.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-global-promo?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-global-promo-7a83388e.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-homepage-carousel-3?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-homepage-carousel-3-93c9cbaa.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-homepage-hero-carousel-1?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-homepage-hero-carousel-1-11f5e917.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-homepage-new-york-stock-exchange?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-homepage-new-york-stock-exchange-8a5b3a4f.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-homepage-shaping-the-future?wid=1200&hei=630&fit=crop&fmt=jpg&qlt=85": "/media-da/index/25-homepage-shaping-the-future-827c1c38.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-capital-markets?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-hub-capital-markets-b7a05da2.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-leasing?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-hub-leasing-bd8f5e78.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-hub-strategy-design?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-hub-strategy-design-856635c7.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-future-of-spaces?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-lens-future-of-spaces-bf707c49.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-lens-government-facilities-technology?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-lens-government-facilities-technology-c2dfec3b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-newsroom-jll-to-expand-us-energy-and-infrastructure?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-newsroom-jll-to-expand-us-energy-and-infrastructure-b073f2fd.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-artificial-intelligence?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-offering-artificial-intelligence-c896921d.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-banking?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-offering-banking-e6fb681c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/25-offering-optimization?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/25-offering-optimization-2d783b75.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-campaign-davos-homepage?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/26-campaign-davos-homepage-97074f3a.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-artificial-intelligence-and-its-implications?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/26-insights-artificial-intelligence-and-its-implications-efa1d235.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-real-estate-investor-aI-survey?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/26-insights-global-real-estate-investor-ai-survey-022de189.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-global-real-estate-perspective-november-2026?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/26-insights-global-real-estate-perspective-november-2026-74efa078.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-insights-real-estates-next-shift-is-physical-ai?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/26-insights-real-estates-next-shift-is-physical-ai-8c99d37b.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-newsroom-jll-foundation-deploys?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/26-newsroom-jll-foundation-deploys-20a25c8c.jpg",
      "https://s7d1.scene7.com/is/image/joneslanglasalle/26-webinar-closing-the-ai-readiness-gap-in-your-cre-portfolio-11-4-26?qlt=85&dpr=off&fit=constrain,0&wid=1600&fmt=jpg": "/media-da/index/26-webinar-closing-the-ai-readiness-gap-in-your-cre-portfolio-11-4-26-b351d69a.jpg"
    }
  };

  // tools/importer/jll-local-media.js
  var sourceOf = {};
  Object.values(media_map_default).forEach((pageMap) => {
    Object.entries(pageMap).forEach(([url, local]) => {
      sourceOf[local] = url;
    });
  });
  var docKey = (path) => String(path).replace(/^\/+/, "").replace(/\.plain\.html$/, "");
  function localizeMedia(element, path) {
    const pageMap = media_map_default[docKey(path)];
    if (!element || !pageMap) return;
    const resolve = (value) => {
      const url = value && (sourceOf[value] || value);
      return url && pageMap[url] || null;
    };
    element.querySelectorAll("img[src], source[src]").forEach((el2) => {
      const local = resolve(el2.getAttribute("src"));
      if (local) el2.setAttribute("src", local);
    });
    element.querySelectorAll("img[srcset], source[srcset]").forEach((el2) => {
      const next = el2.getAttribute("srcset").split(",").map((part) => {
        const [u, ...rest] = part.trim().split(/\s+/);
        const local = resolve(u);
        return local ? [local, ...rest].join(" ") : part.trim();
      }).join(", ");
      el2.setAttribute("srcset", next);
    });
    element.querySelectorAll("a[href]").forEach((a) => {
      const local = resolve(a.getAttribute("href"));
      if (local) a.setAttribute("href", local);
    });
  }

  // tools/importer/transformers/service-overview-cleanup.js
  var TEMPLATE = "service-overview";
  var DETAIL_TEMPLATE = "service-detail";
  var LANDING_TEMPLATE = "service-landing";
  var DESIGN_TEMPLATE = "service-design";
  var HUB_TEMPLATE = "services-hub";
  var STYLE_MARK = "data-excat-style";
  var ANCHORS_MARK = "data-excat-anchors";
  var CONTACT_KEY = " contact";
  var ORIGIN9 = "https://www.jll.com";
  var PIN_HREF2 = "data-excat-href";
  var PIN_LABEL2 = "data-excat-label";
  var CONTACT_MARK = "data-excat-contact";
  var CONTACT_ANCHORS = ["input-form", "contactus", "contact-us", "get-started", "contact"];
  var SITE_HOSTS = ["www.jll.com", "jll.com"];
  var SITE_LOCALE = /^\/en-us(\/|$)/i;
  var AEM_SITE_ROOT = /^\/content\/jll-com-phoenix\/country\/amer\/us\/en(\/|$)/i;
  function clean9(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }
  function absUrl9(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value || value.startsWith("#") || /^(mailto|tel|javascript):/i.test(value)) return value;
    try {
      return new URL(value.startsWith("//") ? `https:${value}` : value, ORIGIN9).href;
    } catch (e) {
      return value;
    }
  }
  function decodeHtml9(document, str) {
    const div = document.createElement("div");
    if (!str) return div;
    div.innerHTML = String(str);
    if (/<[a-z/]/i.test(div.textContent)) div.innerHTML = div.textContent;
    div.querySelectorAll("script, style").forEach((n) => n.remove());
    return div;
  }
  function richParagraphs5(document, container, keepHeadings = false) {
    const out = [];
    const sel = keepHeadings ? "p, ul, ol, h1, h2, h3, h4, h5, h6" : "p, ul, ol";
    const blocks = [...container.querySelectorAll(sel)].filter((n) => !n.parentElement.closest(sel));
    const sources = blocks.length ? blocks : clean9(container.textContent) ? [container] : [];
    sources.forEach((src) => {
      let tag = /^(UL|OL)$/.test(src.tagName) ? src.tagName.toLowerCase() : "p";
      if (keepHeadings && /^H[1-6]$/.test(src.tagName)) tag = "h3";
      const node = document.createElement(tag);
      node.innerHTML = src.innerHTML;
      node.querySelectorAll("span, font").forEach((n) => n.replaceWith(...n.childNodes));
      node.querySelectorAll("*").forEach((n) => {
        [...n.attributes].forEach((attr) => {
          if (!(n.tagName === "A" && attr.name === "href")) n.removeAttribute(attr.name);
        });
        if (n.tagName === "A") n.setAttribute("href", absUrl9(n.getAttribute("href")));
      });
      if (clean9(node.textContent)) out.push(node);
    });
    return out;
  }
  function readConfig8(root, component) {
    const sel = `react-component[data-component="${component}"]`;
    const rc = root.matches(sel) ? root : root.querySelector(`${sel}[data-config]`);
    if (!rc) return null;
    try {
      return JSON.parse(rc.getAttribute("data-config") || "null");
    } catch (e) {
      return null;
    }
  }
  function slugify(text) {
    return clean9(text).toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
  }
  function isTemplate(payload) {
    const name = payload && payload.template && payload.template.name;
    return !name || name === TEMPLATE || name === DETAIL_TEMPLATE || name === LANDING_TEMPLATE || name === DESIGN_TEMPLATE || name === HUB_TEMPLATE;
  }
  function isDetail(payload) {
    const name = payload && payload.template && payload.template.name;
    return name === DETAIL_TEMPLATE || name === LANDING_TEMPLATE || name === DESIGN_TEMPLATE;
  }
  function isLanding(payload) {
    const name = payload && payload.template && payload.template.name;
    return name === LANDING_TEMPLATE || name === DESIGN_TEMPLATE;
  }
  function isDesign(payload) {
    return Boolean(payload && payload.template && payload.template.name === DESIGN_TEMPLATE);
  }
  function mapAemSitePaths(root) {
    root.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      let url;
      try {
        url = new URL(href, `${ORIGIN9}/`);
      } catch (e) {
        return;
      }
      const isAbsolute = /^(https?:)?\/\//i.test(href);
      if (isAbsolute && !SITE_HOSTS.includes(url.hostname.toLowerCase())) return;
      if (!AEM_SITE_ROOT.test(url.pathname)) return;
      const path = url.pathname.replace(AEM_SITE_ROOT, "/en-us$1").replace(/\/$/, "");
      a.setAttribute("href", `${path}${url.search}${url.hash}`);
    });
  }
  function convertSectionHeadings(document, root) {
    root.querySelectorAll("div.sectionheading").forEach((node) => {
      const cfg = readConfig8(node, "sectionheading");
      const lines = (cfg && Array.isArray(cfg.titles) ? cfg.titles : []).map((t) => clean9(decodeHtml9(document, t).textContent)).filter(Boolean);
      const rendered = node.querySelector("h1, h2, h3");
      const title = lines.length ? lines.join(" ") : clean9(rendered && rendered.textContent);
      if (!title) {
        node.remove();
        return;
      }
      const h2 = document.createElement("h2");
      h2.textContent = title;
      node.replaceChildren(h2);
    });
  }
  function pinEmptyLinks(root) {
    root.querySelectorAll("a[href]").forEach((a) => {
      if (clean9(a.textContent) || a.querySelector("img, picture, video")) return;
      const parent = a.parentElement;
      if (!parent || parent.hasAttribute(PIN_HREF2)) return;
      parent.setAttribute(PIN_HREF2, a.getAttribute("href"));
      const label = a.getAttribute("aria-label");
      if (label) parent.setAttribute(PIN_LABEL2, label);
    });
  }
  function revealVideos(root, detail = false) {
    return __async(this, null, function* () {
      const win = root.ownerDocument && root.ownerDocument.defaultView;
      if (!win || typeof win.scrollTo !== "function") return;
      const configOf = (host) => (host.querySelector("react-component[data-config]") || { getAttribute: () => "" }).getAttribute("data-config") || "";
      const hosts = [...root.querySelectorAll("div.banner, div.hero, div.carouselsingledouble")].filter((host) => /"(mediaType"\s*:\s*"video|withVideo"\s*:\s*true)/.test(configOf(host)));
      if (detail) {
        hosts.push(...[...root.querySelectorAll("div.featuredtile")].filter((host) => /"videoPlayer"\s*:\s*"\d+/.test(configOf(host))));
      }
      const wait = (ms) => new Promise((resolve) => {
        win.setTimeout(resolve, ms);
      });
      for (const host of hosts) {
        host.scrollIntoView({ block: "center" });
        const start = Date.now();
        while (Date.now() - start < 6e3) {
          const video = host.querySelector("video[poster]");
          const title = host.querySelector(".vjs-dock-title");
          if (video && video.getAttribute("poster") && (!host.querySelector("video-js") || title && clean9(title.textContent))) break;
          yield wait(250);
        }
      }
      win.scrollTo(0, 0);
    });
  }
  function removeEmptyComponents(root, detail = false) {
    root.querySelectorAll("div.banner.aem-GridColumn").forEach((banner) => {
      const cfg = readConfig8(banner, "banner");
      let empty = !cfg || !cfg.bannerType;
      if (detail && !empty && cfg.bannerType === "message") {
        empty = !clean9(cfg.messageTitle) && !clean9(cfg.messageDescription) && !clean9(cfg.messageButtonTitle);
      }
      if (detail && !empty && cfg.bannerType === "fullwidthmessage") {
        empty = !clean9(cfg.fullWidthMessageTitle) && !clean9(cfg.label);
      }
      if (empty || cfg.hideBanner === true || cfg.hideBanner === "true") banner.remove();
    });
    root.querySelectorAll("div.jumppoint.aem-GridColumn").forEach((jp) => {
      const cfg = readConfig8(jp, "jumppoint");
      const hasLinks = cfg && Array.isArray(cfg.destinations) && cfg.destinations.length;
      if (!hasLinks && !clean9(jp.textContent)) jp.remove();
    });
    root.querySelectorAll("div.accordion.aem-GridColumn").forEach((acc) => {
      const cfg = readConfig8(acc, "accordion");
      const hasItems = cfg && Array.isArray(cfg.accordionItems) && cfg.accordionItems.length;
      if (!hasItems && !clean9(acc.textContent)) acc.remove();
    });
  }
  function normalizeEditorials(document, root, detail = false) {
    root.querySelectorAll("div.editorial.aem-GridColumn").forEach((editorial) => {
      const cfg = readConfig8(editorial, "editorial");
      const nodes = [];
      const renderedTitle = editorial.querySelector("h1, h2, h3");
      const title = cfg && cfg.title ? clean9(decodeHtml9(document, cfg.title).textContent) : clean9(renderedTitle && renderedTitle.textContent);
      let h2 = null;
      if (title) {
        h2 = document.createElement("h2");
        h2.textContent = title;
        nodes.push(h2);
      }
      if (cfg && cfg.text) {
        nodes.push(...richParagraphs5(document, decodeHtml9(document, cfg.text), detail));
      } else {
        [...editorial.querySelectorAll("p")].forEach((p) => {
          if (!clean9(p.textContent)) return;
          const copy = document.createElement("p");
          copy.textContent = clean9(p.textContent);
          nodes.push(copy);
        });
      }
      let next = editorial.nextElementSibling;
      while (next && next.tagName !== "DIV") next = next.nextElementSibling;
      if (h2 && next && next.matches("div.eloquaform")) {
        h2.setAttribute(CONTACT_MARK, cfg && cfg.anchorId || "contact");
      }
      if (!nodes.length) {
        editorial.remove();
        return;
      }
      editorial.replaceChildren(...nodes);
    });
  }
  function ctaParagraph(document, label, href) {
    if (!clean9(label) || !href) return null;
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = absUrl9(href);
    a.textContent = clean9(label);
    p.append(a);
    return p;
  }
  function convertFullWidthMessages(document, root) {
    root.querySelectorAll("div.banner.aem-GridColumn").forEach((banner) => {
      const cfg = readConfig8(banner, "banner");
      if (!cfg || cfg.bannerType !== "fullwidthmessage") return;
      const nodes = [];
      const title = clean9(decodeHtml9(document, cfg.fullWidthMessageTitle).textContent);
      if (title) {
        const p = document.createElement("p");
        p.textContent = title;
        nodes.push(p);
      }
      const cta = ctaParagraph(document, cfg.label || cfg.accessibilityLabel, cfg.url);
      if (cta) nodes.push(cta);
      banner.replaceChildren(...nodes);
      banner.setAttribute(STYLE_MARK, "statement");
    });
  }
  function convertSecondaryNav(document, root) {
    root.querySelectorAll("div.secondarynavigation").forEach((nav) => {
      const cfg = readConfig8(nav, "secondarynavigation");
      const items = (cfg && Array.isArray(cfg.ctas) ? cfg.ctas : []).map((c) => ({ label: clean9(c.ctatitle || c.accessibilitylabel), href: c.ctaurl })).filter((c) => c.label && c.href);
      if (!items.length) {
        nav.remove();
        return;
      }
      const ul = document.createElement("ul");
      items.forEach(({ label, href }) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.setAttribute("href", href);
        a.textContent = label;
        li.append(a);
        ul.append(li);
      });
      nav.replaceChildren(ul);
      nav.setAttribute(STYLE_MARK, "link-bar");
    });
  }
  function collectAnchors(document, root) {
    const anchors = {};
    const seen = {};
    const ids = /* @__PURE__ */ new Map();
    root.querySelectorAll("h1, h2").forEach((h) => {
      const base = slugify(h.textContent);
      if (!base) return;
      const n = seen[base] || 0;
      seen[base] = n + 1;
      ids.set(h, n ? `${base}-${n}` : base);
    });
    root.querySelectorAll("react-component[data-config]").forEach((rc) => {
      let cfg;
      try {
        cfg = JSON.parse(rc.getAttribute("data-config") || "null");
      } catch (e) {
        cfg = null;
      }
      const id = cfg && clean9(cfg.anchorId);
      if (!id || anchors[id]) return;
      const host = rc.closest("div.aem-GridColumn") || rc;
      const heading = host.querySelector("h1, h2");
      const titleSrc = heading && heading.textContent || cfg.title || cfg.maintitle || cfg.accordiontile || "";
      const slug = heading && ids.get(heading) || slugify(decodeHtml9(document, titleSrc).textContent);
      if (slug) anchors[id] = slug;
    });
    const contact = [...root.querySelectorAll("div.editorial.aem-GridColumn")].find((ed) => {
      let next = ed.nextElementSibling;
      while (next && next.tagName !== "DIV") next = next.nextElementSibling;
      return next && next.matches("div.eloquaform");
    });
    const contactHeading = contact && contact.querySelector("h1, h2");
    if (contactHeading && ids.get(contactHeading)) anchors[CONTACT_KEY] = ids.get(contactHeading);
    if (Object.keys(anchors).length) root.setAttribute(ANCHORS_MARK, JSON.stringify(anchors));
  }
  function readAnchors(root) {
    try {
      return JSON.parse(root.getAttribute(ANCHORS_MARK) || "null");
    } catch (e) {
      return null;
    }
  }
  function rewriteComponentAnchors(root, pageUrl) {
    const anchors = readAnchors(root);
    if (!anchors) return;
    const normalize = (p) => p.replace(/\.html?$/i, "").replace(/\/$/, "");
    let pagePath = "";
    try {
      pagePath = normalize(new URL(pageUrl).pathname);
    } catch (e) {
    }
    root.querySelectorAll('a[href*="#"]').forEach((a) => {
      const href = a.getAttribute("href");
      let url;
      try {
        url = new URL(href, pageUrl || `${ORIGIN9}/`);
      } catch (e) {
        return;
      }
      const target = anchors[url.hash.replace(/^#/, "")];
      if (!target) return;
      const samePage = href.startsWith("#") || /^\/#/.test(href) || pagePath && normalize(url.pathname) === pagePath;
      if (samePage) a.setAttribute("href", `#${target}`);
    });
  }
  function rewriteContactAnchors(root, pageUrl, contactId = "") {
    const heading = root.querySelector(`[${CONTACT_MARK}]`);
    if (!heading) return;
    const anchors = new Set(CONTACT_ANCHORS);
    anchors.add(heading.getAttribute(CONTACT_MARK));
    const id = contactId || slugify(heading.textContent);
    if (!id) return;
    const normalize = (p) => p.replace(/\.html?$/i, "").replace(/\/$/, "");
    let pagePath = "";
    try {
      pagePath = normalize(new URL(pageUrl).pathname);
    } catch (e) {
    }
    root.querySelectorAll('a[href*="#"]').forEach((a) => {
      const href = a.getAttribute("href");
      let url;
      try {
        url = new URL(href, pageUrl || `${ORIGIN9}/`);
      } catch (e) {
        return;
      }
      if (!anchors.has(url.hash.replace(/^#/, ""))) return;
      const samePage = href.startsWith("#") || pagePath && normalize(url.pathname) === pagePath;
      if (samePage) a.setAttribute("href", `#${id}`);
    });
  }
  function relativizeLinks(root) {
    root.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      const isAbsolute = /^(https?:)?\/\//i.test(href);
      const isRootRelative = href.startsWith("/") && !href.startsWith("//");
      if (!isAbsolute && !isRootRelative) return;
      let url;
      try {
        url = new URL(href, `${ORIGIN9}/`);
      } catch (e) {
        return;
      }
      if (isAbsolute && !SITE_HOSTS.includes(url.hostname.toLowerCase())) return;
      if (!SITE_LOCALE.test(url.pathname)) return;
      const path = url.pathname.replace(/\.html?$/i, "");
      a.setAttribute("href", `${path}${url.search}${url.hash}`);
    });
  }
  function transform2(hookName, element, payload) {
    if (!isTemplate(payload)) return;
    const document = element.ownerDocument;
    if (hookName === "preprocess") {
      return revealVideos(element, isDetail(payload)).catch(() => {
      }).then(() => pinEmptyLinks(element));
    }
    const detail = isDetail(payload);
    if (hookName === "beforeTransform") {
      element.querySelectorAll("div.spacer, div.separator, div.ghost").forEach((n) => n.remove());
      if (detail) collectAnchors(document, element);
      removeEmptyComponents(element, detail);
      if (detail) {
        convertFullWidthMessages(document, element);
        convertSecondaryNav(document, element);
      }
      if (isLanding(payload)) convertSectionHeadings(document, element);
      normalizeEditorials(document, element, detail);
    }
    if (hookName === "afterTransform") {
      const pageUrl = payload && payload.params && payload.params.originalURL || payload && payload.url || "";
      if (detail) rewriteComponentAnchors(element, pageUrl);
      rewriteContactAnchors(element, pageUrl, detail ? (readAnchors(element) || {})[CONTACT_KEY] || "" : "");
      if (isDesign(payload)) mapAemSitePaths(element);
      relativizeLinks(element);
      element.querySelectorAll(`[${PIN_HREF2}], [${PIN_LABEL2}], [${CONTACT_MARK}]`).forEach((n) => {
        n.removeAttribute(PIN_HREF2);
        n.removeAttribute(PIN_LABEL2);
        n.removeAttribute(CONTACT_MARK);
      });
      if (detail) {
        element.removeAttribute(ANCHORS_MARK);
        element.querySelectorAll(`[${STYLE_MARK}]`).forEach((n) => n.removeAttribute(STYLE_MARK));
      }
    }
  }

  // tools/importer/transformers/service-overview-sections.js
  var TEMPLATE2 = "service-overview";
  var DETAIL_TEMPLATE2 = "service-detail";
  var LANDING_TEMPLATE2 = "service-landing";
  var DESIGN_TEMPLATE2 = "service-design";
  var HUB_TEMPLATE2 = "services-hub";
  var STYLE_MARK2 = "data-excat-style";
  var OWN_STYLE = "style:";
  var MARKER = "data-excat-section-id";
  var LAYOUT_ONLY = "div.spacer, div.separator, div.ghost";
  function isTemplate2(payload) {
    const name = payload && payload.template && payload.template.name;
    return name === TEMPLATE2 || name === DETAIL_TEMPLATE2 || name === LANDING_TEMPLATE2 || name === DESIGN_TEMPLATE2 || name === HUB_TEMPLATE2;
  }
  function isSideBanner(node) {
    return Boolean(node && node.matches("div.banner") && node.querySelector('.c-side-content, react-component[data-component="banner"]') && /"bannerType"\s*:\s*"sideContent"/.test((node.querySelector("react-component[data-config]") || { getAttribute: () => "" }).getAttribute("data-config") || ""));
  }
  function components(root) {
    return [...root.querySelectorAll("div.aem-Grid > div")].filter((node) => {
      if (node.matches(LAYOUT_ONLY)) return false;
      if (node.querySelector(":scope > div.cmp-container > div.aem-Grid, :scope > div.aem-Grid")) return false;
      const outer = node.parentElement && node.parentElement.closest("div.aem-Grid > div");
      if (outer && !outer.querySelector(":scope > div.cmp-container > div.aem-Grid, :scope > div.aem-Grid")) return false;
      return true;
    });
  }
  function styleFor(node, sections, detail = false) {
    const own = detail && node.getAttribute(STYLE_MARK2);
    if (own) return { id: `${OWN_STYLE}${own}`, style: own };
    const match = sections.find((section) => section.style && (section.selector || []).some((sel) => {
      try {
        return node.matches(sel);
      } catch (e) {
        return false;
      }
    }));
    return match || null;
  }
  function transform3(hookName, element, payload) {
    if (!isTemplate2(payload)) return;
    const document = element.ownerDocument;
    const sections = Array.isArray(payload.template.sections) ? payload.template.sections : [];
    const landing = payload.template.name === LANDING_TEMPLATE2 || payload.template.name === DESIGN_TEMPLATE2;
    const detail = payload.template.name === DETAIL_TEMPLATE2 || landing;
    if (hookName === "beforeTransform") {
      const list = components(element);
      list.forEach((node, i) => {
        const prev = list[i - 1];
        const styled = styleFor(node, sections, detail);
        if (i === 0) {
          if (styled) {
            const hr2 = document.createElement("hr");
            hr2.setAttribute(MARKER, styled.id);
            hr2.setAttribute("data-excat-first-section", "true");
            node.before(hr2);
          }
          return;
        }
        if (node.matches("div.eloquaform") && prev && prev.matches("div.editorial")) return;
        if (isSideBanner(node) && isSideBanner(prev)) return;
        if (detail && node.matches("div.featuredtile") && prev && prev.matches("div.editorial")) return;
        if (landing && prev && prev.matches("div.sectionheading")) {
          const hr2 = prev.previousElementSibling;
          if (styled && hr2 && hr2.tagName === "HR" && !hr2.hasAttribute(MARKER)) hr2.setAttribute(MARKER, styled.id);
          return;
        }
        const hr = document.createElement("hr");
        if (styled) hr.setAttribute(MARKER, styled.id);
        node.before(hr);
      });
    }
    if (hookName === "afterTransform") {
      [...element.querySelectorAll(`hr[${MARKER}]`)].forEach((hr) => {
        const marker = hr.getAttribute(MARKER) || "";
        const section = detail && marker.startsWith(OWN_STYLE) ? { style: marker.slice(OWN_STYLE.length) } : sections.find((s) => s.id === marker);
        if (section && section.style) {
          const metadata = WebImporter.Blocks.createBlock(document, {
            name: "Section Metadata",
            cells: { style: section.style }
          });
          hr.after(metadata);
        }
        hr.removeAttribute(MARKER);
        if (hr.hasAttribute("data-excat-first-section")) hr.remove();
      });
    }
  }

  // tools/importer/import-service-detail.js
  var PAGE_TEMPLATE = {
    "name": "service-detail",
    "urls": [
      "https://www.jll.com/en-us/services/consulting",
      "https://www.jll.com/en-us/services/facilities-management/engineering",
      "https://www.jll.com/en-us/services/facilities-management/integrated",
      "https://www.jll.com/en-us/services/financing/agency-lending",
      "https://www.jll.com/en-us/services/financing/debt-advisory",
      "https://www.jll.com/en-us/services/financing/derivative-advisory",
      "https://www.jll.com/en-us/services/financing/distressed-assets",
      "https://www.jll.com/en-us/services/financing/loan-servicing",
      "https://www.jll.com/en-us/services/financing/sales",
      "https://www.jll.com/en-us/services/government-facilities-technology",
      "https://www.jll.com/en-us/services/higher-education-public-private-partnerships",
      "https://www.jll.com/en-us/services/infrastructure-advisory-services",
      "https://www.jll.com/en-us/services/investing/banking",
      "https://www.jll.com/en-us/services/investing/banking/energy-and-infrastructure-advisory",
      "https://www.jll.com/en-us/services/investing/optimization",
      "https://www.jll.com/en-us/services/investing/quants",
      "https://www.jll.com/en-us/services/investing/sales",
      "https://www.jll.com/en-us/services/leasing-for-owners/property-marketing",
      "https://www.jll.com/en-us/services/leasing-for-tenants/lease-administration",
      "https://www.jll.com/en-us/services/leasing-for-tenants/lease-restructuring",
      "https://www.jll.com/en-us/services/leasing-for-tenants/location-strategy",
      "https://www.jll.com/en-us/services/portfolio-management/capital-planning",
      "https://www.jll.com/en-us/services/portfolio-management/transaction-management",
      "https://www.jll.com/en-us/services/project-management",
      "https://www.jll.com/en-us/services/project-management/construction",
      "https://www.jll.com/en-us/services/project-management/cost-management",
      "https://www.jll.com/en-us/services/project-management/development",
      "https://www.jll.com/en-us/services/project-management/multisite",
      "https://www.jll.com/en-us/services/project-management/relocation",
      "https://www.jll.com/en-us/services/property-management",
      "https://www.jll.com/en-us/services/supply-chain",
      "https://www.jll.com/en-us/services/sustainability/decarbonization",
      "https://www.jll.com/en-us/services/sustainability/electric-vehicle-charging",
      "https://www.jll.com/en-us/services/sustainability/program-management",
      "https://www.jll.com/en-us/services/sustainability/renewable-energy",
      "https://www.jll.com/en-us/services/technology/artificial-intelligence",
      "https://www.jll.com/en-us/services/urban-logistics",
      "https://www.jll.com/en-us/services/value-risk/due-diligence",
      "https://www.jll.com/en-us/services/value-risk/litigation-support",
      "https://www.jll.com/en-us/services/value-risk/property-tax",
      "https://www.jll.com/en-us/services/value-risk/risk",
      "https://www.jll.com/en-us/services/value-risk/valuations",
      "https://www.jll.com/en-us/services/workplace-strategy"
    ],
    "representativeUrl": "https://www.jll.com/en-us/services/consulting",
    "description": 'JLL service detail pages (e.g. /en-us/services/consulting, /financing/debt-advisory): side-image hero, text or figure stat tiles, editorial text, rotating-tile image accordion, tabbed information, client-story carousel, people / side-content / full-width message banners, featured video tile, article / listing card lists, FAQ accordion, 2-column "explore similar offerings" link list and a contact section with form.',
    "blocks": [
      {
        "name": "hero-split",
        "instances": [
          "div.hero.aem-GridColumn",
          'react-component[data-component="hero"]'
        ]
      },
      {
        "name": "cards-stats",
        "instances": [
          "div.stats.aem-GridColumn",
          'react-component[data-component="stats"]'
        ]
      },
      {
        "name": "accordion-divided",
        "instances": [
          "div.accordion.aem-GridColumn",
          "div.rotatingtile.aem-GridColumn"
        ]
      },
      {
        "name": "tabs",
        "instances": [
          "div.tabbedinformation"
        ]
      },
      {
        "name": "carousel-split",
        "instances": [
          "div.carouselsingledouble"
        ]
      },
      {
        "name": "cards-eyebrow",
        "instances": [
          "div.dynamiclist.aem-GridColumn",
          "div.dynamiclist",
          "div.jumppoint.aem-GridColumn"
        ]
      },
      {
        "name": "hero-photo-panel",
        "instances": [
          "div.banner.aem-GridColumn:has(.c-people)"
        ]
      },
      {
        "name": "columns-alternating",
        "instances": [
          "div.banner.aem-GridColumn:has(.c-side-content)",
          "div.featuredtile"
        ]
      },
      {
        "name": "form",
        "instances": [
          "div.eloquaform"
        ]
      }
    ],
    "urlPattern": "/en-us/services/*",
    "sections": [
      {
        "id": "section-1-hero",
        "name": "Service hero (side image)",
        "selector": [
          "div.hero.aem-GridColumn"
        ],
        "style": null,
        "blocks": [
          "hero-split"
        ],
        "defaultContent": []
      },
      {
        "id": "section-2-stats",
        "name": "Meeting your needs (text stat tiles)",
        "selector": [
          "div.stats.aem-GridColumn"
        ],
        "style": null,
        "blocks": [
          "cards-stats"
        ],
        "defaultContent": [
          "div.stats.aem-GridColumn h2"
        ]
      },
      {
        "id": "section-3-editorial",
        "name": "Editorial (H2 + rich text)",
        "selector": [
          "div.editorial.aem-GridColumn:not(:has(+ div.eloquaform))"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "div.editorial h2",
          "div.editorial .rich-text p",
          "div.editorial .rich-text h3"
        ]
      },
      {
        "id": "section-4-rotating",
        "name": "Rotating tile (image-swap list)",
        "selector": [
          "div.rotatingtile.aem-GridColumn"
        ],
        "style": null,
        "blocks": [
          "accordion-divided"
        ],
        "defaultContent": [
          "div.rotatingtile h2"
        ]
      },
      {
        "id": "section-5-carousel",
        "name": "See how we do it (client-story carousel)",
        "selector": [
          "div.carouselsingledouble"
        ],
        "style": null,
        "blocks": [
          "carousel-split"
        ],
        "defaultContent": [
          "div.carouselsingledouble h2"
        ]
      },
      {
        "id": "section-6-articles",
        "name": "Read our latest articles",
        "selector": [
          "div.dynamiclist.aem-GridColumn",
          "div.dynamiclist"
        ],
        "style": null,
        "blocks": [
          "cards-eyebrow"
        ],
        "defaultContent": [
          "div.dynamiclist h2"
        ]
      },
      {
        "id": "section-7-faq",
        "name": "FAQs about consulting services",
        "selector": [
          "div.accordion.aem-GridColumn"
        ],
        "style": null,
        "blocks": [
          "accordion-divided"
        ],
        "defaultContent": [
          "div.accordion h2"
        ]
      },
      {
        "id": "section-8-similar",
        "name": "Explore similar offerings (2-column jumppoint)",
        "selector": [
          "div.jumppoint.aem-GridColumn"
        ],
        "style": "split",
        "blocks": [
          "cards-eyebrow"
        ],
        "defaultContent": [
          "div.jumppoint h2",
          "div.jumppoint h2 ~ div p",
          'div.jumppoint a[href="/en-us/services"]'
        ]
      },
      {
        "id": "section-9-contact",
        "name": "Contact us (editorial + form)",
        "selector": [
          "div.editorial.aem-GridColumn:has(+ div.eloquaform)",
          "div.eloquaform"
        ],
        "style": null,
        "blocks": [
          "form"
        ],
        "defaultContent": [
          "div.editorial .editorial__title h2",
          "div.editorial .editorial__body p"
        ]
      }
    ]
  };
  var parsers = {
    "hero-split": parse,
    "cards-stats": parse2,
    "cards-eyebrow": parse3,
    "hero-photo-panel": parse4,
    "columns-alternating": parse5,
    "accordion-divided": parse6,
    "carousel-split": parse7,
    tabs: parse9,
    form: parse8
  };
  var sectionTransformers = [transform3];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var transformers = [transform, transform2, ...lateTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_service_detail_default = {
    preprocess: (payload) => __async(null, null, function* () {
      const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: PAGE_TEMPLATE });
      yield Promise.all(earlyTransformers.map((fn) => __async(null, null, function* () {
        try {
          yield fn("preprocess", payload.document.body, enhancedPayload);
        } catch (e) {
          console.error("Transformer failed at preprocess:", e);
        }
      })));
      if (CATALOG) markPageTargets(payload);
    }),
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const { pathname } = new URL(params.originalURL);
      const rawPath = (pathname.endsWith("/") ? `${pathname}index` : pathname).replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath);
      localizeMedia(main, path);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };

  // tools/importer/import-service-detail-drafts.js
  var DRAFT_PATHS = {
    "/en-us/services/leasing-for-owners/property-marketing": "/drafts/property-marketing-reference"
  };
  var import_service_detail_drafts_default = __spreadProps(__spreadValues({}, import_service_detail_default), {
    transform: (payload) => {
      const [page, ...fragments] = import_service_detail_default.transform(payload);
      const { pathname } = new URL(payload.params.originalURL);
      const draftPath = DRAFT_PATHS[pathname.replace(/\/$/, "")];
      if (!draftPath) throw new Error(`No draft path set for ${pathname} in import-service-detail-drafts.js`);
      const path = WebImporter.FileUtils.sanitizePath(draftPath);
      localizeMedia(page.element, path);
      return [__spreadProps(__spreadValues({}, page), { path }), ...fragments];
    }
  });
  return __toCommonJS(import_service_detail_drafts_exports);
})();
