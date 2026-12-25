const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const html = readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const workHtml = readFileSync(path.join(__dirname, "..", "work.html"), "utf8");
const cliHtml = readFileSync(path.join(__dirname, "..", "cli.html"), "utf8");
const aboutHtml = readFileSync(path.join(__dirname, "..", "about.html"), "utf8");
const labsHtml = readFileSync(path.join(__dirname, "..", "labs.html"), "utf8");
const collaborateHtml = readFileSync(path.join(__dirname, "..", "collaborate.html"), "utf8");
const contactHtml = readFileSync(path.join(__dirname, "..", "contact.html"), "utf8");
const stylesCss = readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
const siteJs = readFileSync(path.join(__dirname, "..", "site.js"), "utf8");
const thankYouHtml = readFileSync(path.join(__dirname, "..", "thank-you.html"), "utf8");
const resumeHtml = readFileSync(path.join(__dirname, "..", "resume.html"), "utf8");
const manifest = JSON.parse(readFileSync(path.join(__dirname, "..", "manifest.webmanifest"), "utf8"));
const faviconSvg = readFileSync(path.join(__dirname, "..", "assets", "favicon.svg"), "utf8");
const hindiPack = readFileSync(path.join(__dirname, "..", "language-packs", "hi.html"), "utf8");
const hindiCatalog = JSON.parse(readFileSync(path.join(__dirname, "..", "translation-catalogs", "hi.json"), "utf8"));

function scriptBetween(startText, endText) {
  const start = siteJs.indexOf(startText);
  const end = siteJs.indexOf(endText, start);
  assert.ok(start !== -1 && end !== -1, `Interaction script must be present (${startText})`);
  return siteJs.slice(start, end);
}

function element() {
  return {
    hidden: false,
    children: [],
    attributes: {},
    handlers: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, handler) { this.handlers[name] = handler; },
    replaceChildren(...children) { this.children = children; },
  };
}

test("live demo loads only on request and unloads on toggle or dialog close", () => {
  const demo = element();
  const button = element();
  const preview = element();
  preview.hidden = true;
  const dialog = element();
  const document = {
    querySelector(selector) {
      return { "#case-demo": demo, "#case-demo-toggle": button, "#case-demo-preview": preview }[selector];
    },
    createElement(tag) { return { tag }; },
  };
  vm.runInNewContext(scriptBetween(
    '    const caseDemo = document.querySelector("#case-demo");',
    '    if (casePreviewImage) casePreviewImage.addEventListener("error"',
  ), { document, caseDialog: dialog, projectCases: { kisaan: { url: "https://example.test/" } } });

  assert.equal(preview.children.length, 0);
  button.handlers.click();
  assert.equal(preview.hidden, false);
  assert.equal(preview.children[0].src, "https://example.test/");
  assert.equal(button.attributes["aria-expanded"], "true");
  button.handlers.click();
  assert.equal(preview.hidden, true);
  assert.equal(preview.children.length, 0);
  button.handlers.click();
  dialog.handlers.close();
  assert.equal(preview.children.length, 0);
  assert.equal(button.attributes["aria-expanded"], "false");
});

test("skill map switches selected skill and related project links", () => {
  const buttons = ["web", "app", "ai"].map((skill) => Object.assign(element(), { dataset: { skill } }));
  const description = element();
  const results = element();
  const about = element();
  const radar = { dataset: {} };
  const document = {
    querySelectorAll: () => buttons,
    querySelector(selector) {
      return { "#skill-description": description, "#skill-results": results, "#about": about, "#skill-radar": radar }[selector];
    },
    createElement: () => element(),
  };
  vm.runInNewContext(scriptBetween(
    "    const skillMaps = {",
    '    const promptBuilderForm = document.querySelector("#prompt-builder-form");',
  ), { document, projectSearch: { value: "" }, projectFilterButtons: [element()] });

  buttons[2].handlers.click();
  assert.equal(buttons[2].attributes["aria-pressed"], "true");
  assert.equal(radar.dataset.selected, "ai");
  assert.equal(buttons[0].attributes["aria-pressed"], "false");
  assert.match(description.textContent, /AI-powered/);
  assert.deepEqual(Array.from(results.children, (link) => link.href), [
    "work.html#project-kisaan", "work.html#project-ai", "work.html#project-mind-care",
  ]);
  buttons[0].handlers.click();
  assert.equal(buttons[2].attributes["aria-pressed"], "false");
  assert.equal(results.children.length, 2);
});

test("focus demo pauses, catches up after a hidden tab, and resets on close", () => {
  const demo = element();
  const time = element();
  const toggle = element();
  const reset = element();
  const status = element();
  const dialog = element();
  const document = {
    hidden: false,
    handlers: {},
    addEventListener(name, handler) { this.handlers[name] = handler; },
    querySelector(selector) {
      return {
        "#focus-demo": demo, "#focus-demo-time": time, "#focus-demo-toggle": toggle,
        "#focus-demo-status": status, "#focus-demo-reset": reset,
      }[selector];
    },
  };
  let now = 0;
  let callback;
  const window = {
    setTimeout(fn) { callback = fn; return 1; },
    clearTimeout() { callback = undefined; },
  };
  vm.runInNewContext(scriptBetween(
    '    const focusDemo = document.querySelector("#focus-demo");',
    '    let currentCaseKey = "";',
  ), { document, window, Date: { now: () => now }, caseDialog: dialog });

  toggle.handlers.click();
  assert.equal(time.textContent, "01:00");
  now = 1500;
  callback();
  assert.equal(time.textContent, "00:59");
  toggle.handlers.click();
  assert.equal(status.textContent, "Timer paused.");
  assert.equal(callback, undefined);
  now = 5000;
  toggle.handlers.click();
  document.hidden = true;
  document.handlers.visibilitychange();
  assert.equal(callback, undefined);
  now = 65000;
  document.hidden = false;
  document.handlers.visibilitychange();
  assert.equal(time.textContent, "00:00");
  assert.equal(status.textContent, "Timer complete.");
  assert.equal(toggle.textContent, "START AGAIN");
  toggle.handlers.click();
  dialog.handlers.close();
  assert.equal(time.textContent, "01:00");
  assert.equal(callback, undefined);
});

test("gallery switches between project screenshot and illustration, including load failure", () => {
  const image = element();
  const artwork = element();
  const controls = element();
  const caption = element();
  const buttons = ["screenshot", "artwork"].map((type) => Object.assign(element(), { dataset: { gallery: type } }));
  const document = {
    querySelector(selector) { return { "#case-artwork": artwork, "#case-gallery-controls": controls }[selector]; },
    querySelectorAll: () => buttons,
  };
  const context = vm.createContext({
    document, casePreviewImage: image, casePreviewCaption: caption, caseScreenshotFailed: false,
    projectCases: { "mind-care": { preview: { caption: "Mind Care screenshot." } } },
  });
  vm.runInContext(scriptBetween('    let currentCaseKey = "";', "    function openProjectCase(key) {"), context);
  vm.runInContext('currentCaseKey = "mind-care"; showCaseGallery("screenshot")', context);
  assert.equal(image.hidden, false);
  assert.equal(artwork.hidden, true);
  assert.equal(caption.textContent, "Mind Care screenshot.");
  buttons[1].handlers.click();
  assert.equal(image.hidden, true);
  assert.equal(artwork.hidden, false);
  assert.match(caption.textContent, /not a project screenshot/);
  vm.runInContext('caseScreenshotFailed = true; showCaseGallery("screenshot")', context);
  assert.equal(image.hidden, true);
  assert.match(caption.textContent, /could not be loaded/);
});

test("phone navigation is a labeled five-tab bar with no expandable plus control", () => {
  const nav = html.match(/<div class="nav-links" id="primary-navigation-links">([\s\S]*?)<\/div>/);
  assert.ok(nav, "Primary navigation must be present");
  const mobileTabs = [...nav[1].matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .filter(([, href]) => ["index.html", "work.html", "about.html", "labs.html", "contact.html"].includes(href));
  assert.equal(mobileTabs.length, 5);
  assert.doesNotMatch(nav[1], /nav-index|\b0[0-7]\b/);
  assert.equal((nav[1].match(/class="nav-icon" aria-hidden="true"/g) || []).length, 8);
  for (const [, , markup] of mobileTabs) {
    assert.match(markup, /class="nav-icon" aria-hidden="true"/);
    assert.match(markup, /<span>(Home|Work|About|Labs|Contact)<\/span>/);
  }
  assert.match(stylesCss, /\.nav-icon \{ display: grid; width: 18px;/);
  assert.match(stylesCss, /\.nav-links a:hover \.nav-icon, \.nav-links a\.active \.nav-icon/);
  assert.doesNotMatch(html, /id="mobile-nav-toggle"|mobile-nav-icon/);
  assert.match(stylesCss, /grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)/);
  assert.match(siteJs, /homeNavLink\.setAttribute\("aria-current", "location"\)/);
});

test("language selector lists English and Hindi only", () => {
  const selector = html.match(/<select id="site-language"[\s\S]*?<\/select>/);
  assert.ok(selector, "Site language selector must be present");
  const options = [...selector[0].matchAll(/<option value="([^"]+)"([^>]*)>([^<]*)<\/option>/g)];

  assert.deepEqual(options.map(([, value]) => value), ["en", "hi"]);
  assert.equal(options.length, 2);
  const downloadableLanguages = options
    .filter(([, value, attributes]) => value !== "en" && !/\bdisabled\b/.test(attributes))
    .map(([, value]) => value);
  assert.deepEqual(downloadableLanguages, ["hi"]);
  for (const language of downloadableLanguages) {
    assert.ok(existsSync(path.join(__dirname, "..", "language-packs", `${language}.html`)), `${language} pack must exist`);
    assert.ok(existsSync(path.join(__dirname, "..", "translation-catalogs", `${language}.json`)), `${language} catalog must exist`);
  }
  assert.ok(!existsSync(path.join(__dirname, "..", "language-packs", "as.html")), "removed language packs must not exist");
  assert.ok(!existsSync(path.join(__dirname, "..", "translation-catalogs", "ar.json")), "removed translation catalogs must not exist");
  assert.match(siteJs, /function loadLanguagePack\(language, previousLanguage\)/);
  assert.match(siteJs, /fetch\(`\.\/language-packs\/\$\{encodeURIComponent\(language\)\}\.html`\)/);
  assert.match(siteJs, /fetch\(`\.\/translation-catalogs\/\$\{encodeURIComponent\(language\)\}\.json`\)/);
  assert.match(siteJs, /new MutationObserver/);
  assert.doesNotMatch(siteJs, /googleTranslateElementInit|new window\.google\.translate\.TranslateElement/);
  assert.match(siteJs, /siteLanguageSelect\.addEventListener\("change"/);
  assert.match(siteJs, /const rtlSiteLanguages = new Set\(\["ar", "sd", "ur"\]\)/);
  assert.match(siteJs, /document\.documentElement\.dir = direction;/);
  assert.match(siteJs, /document\.documentElement\.dataset\.siteDirection = direction;/);
  assert.match(stylesCss, /html\[data-site-direction="rtl"\], html\[data-site-direction="rtl"\] body \{ direction: rtl !important; \}/);
  assert.match(html, /TRANSLATIONS BY GOOGLE/);
});

test("language reconciliation preserves dynamic reply targets omitted from empty snapshots", () => {
  function node(id = "", attributes = []) {
    return {
      nodeType: 1,
      tagName: "P",
      id,
      className: "",
      attributes: new Set(attributes),
      childNodes: [],
      parentNode: null,
      get firstChild() { return this.childNodes[0] || null; },
      get nextSibling() {
        if (!this.parentNode) return null;
        const siblings = this.parentNode.childNodes;
        return siblings[siblings.indexOf(this) + 1] || null;
      },
      hasAttribute(name) { return this.attributes.has(name); },
      insertBefore(child, reference) {
        const currentIndex = this.childNodes.indexOf(child);
        if (currentIndex !== -1) this.childNodes.splice(currentIndex, 1);
        const index = reference ? this.childNodes.indexOf(reference) : -1;
        this.childNodes.splice(index === -1 ? this.childNodes.length : index, 0, child);
        child.parentNode = this;
      },
      remove() {
        if (!this.parentNode) return;
        const siblings = this.parentNode.childNodes;
        siblings.splice(siblings.indexOf(this), 1);
        this.parentNode = null;
      },
      cloneNode() { return node(this.id, this.attributes); },
    };
  }

  const assistantResult = node("assistant-result");
  const assistantReply = node("assistant-reply", ["data-translation-preserve"]);
  assistantResult.childNodes.push(assistantReply);
  assistantReply.parentNode = assistantResult;
  const translatedAssistantResult = node("assistant-result");
  const reconciliation = scriptBetween(
    "    function findMatchingChild(",
    "    function applyCachedTranslation(",
  );
  const context = vm.createContext({
    document: { getElementById: () => null },
    Node: { ELEMENT_NODE: 1, TEXT_NODE: 3, COMMENT_NODE: 8 },
  });

  vm.runInContext(reconciliation, context);
  context.reconcileTranslatedChildren(assistantResult, translatedAssistantResult);

  assert.equal(assistantResult.childNodes[0], assistantReply);
  assert.equal(assistantReply.parentNode, assistantResult);
});

test("language pack application removes injected Translate UI and stale feedback", () => {
  const removedElements = [];
  const widget = { remove() { removedElements.push("widget"); } };
  const staleFeedback = { remove() { removedElements.push("feedback"); } };
  const cachedDocument = {
    body: {},
    title: "Translated page",
    querySelectorAll(selector) {
      assert.match(selector, /\.skiptranslate/);
      assert.match(selector, /#language-feedback/);
      return [widget, staleFeedback];
    },
  };
  const context = vm.createContext({
    DOMParser: function DOMParser() {
      this.parseFromString = () => cachedDocument;
    },
    document: { body: {}, title: "", documentElement: { dataset: {} } },
    reconcileTranslatedChildren() {},
    reconcileNavLabels() {},
    activeSiteLanguage: "en",
    siteLanguageSelect: { value: "en" },
    updateLanguageBadge() {},
    updateLanguageDirection() {},
  });
  const translationFunctions = scriptBetween(
    "    function sanitizeTranslationSnapshot(",
    "    const dynamicTextRecords =",
  );
  vm.runInContext(translationFunctions, context);

  context.applyCachedTranslation("<html></html>", "as");

  assert.deepEqual(removedElements, ["widget", "feedback"]);
  assert.equal(context.document.title, "Translated page");
  assert.equal(context.document.documentElement.dataset.offlineTranslation, "as");
});

test("language feedback stays outside the transformed navigation and survives pack swaps", () => {
  const headerEnd = html.indexOf("</header>");
  const feedbackStart = html.indexOf('<span class="language-feedback"');
  const feedbackEnd = html.indexOf(">", feedbackStart);
  assert.ok(headerEnd !== -1 && feedbackStart > headerEnd);
  assert.match(html.slice(feedbackStart, feedbackEnd), /data-translation-preserve/);
  assert.match(stylesCss, /\.language-feedback \{ bottom: calc\(82px \+ env\(safe-area-inset-bottom\)\); \}/);
});

test("portfolio, resume, thank-you page, and PWA keep the established palette", () => {
  assert.match(stylesCss, /--background: #0B1120/);
  assert.match(stylesCss, /--primary-text: #F8FAFC/);
  assert.match(stylesCss, /--accent: #38BDF8/);
  assert.match(stylesCss, /--background: #F8FAFC/);
  assert.match(stylesCss, /--accent: #2563EB/);
  assert.match(labsHtml, /id="contrast-foreground" type="color" value="#F8FAFC"/);
  assert.match(labsHtml, /id="contrast-background" type="color" value="#0B1120"/);
  assert.match(resumeHtml, /--background:#0B1120/);
  assert.match(resumeHtml, /--accent:#38BDF8/);
  assert.match(thankYouHtml, /--background: #0B1120/);
  assert.match(thankYouHtml, /--accent: #38BDF8/);
  assert.equal(manifest.background_color, "#0B1120");
  assert.equal(manifest.theme_color, "#0B1120");
  assert.match(faviconSvg, /fill="#0B1120"/);
  assert.match(faviconSvg, /stroke="#38BDF8"/);
  assert.match(faviconSvg, /fill="#F8FAFC"/);
});

test("Hindi language pack translates the hero headline", () => {
  const headline = hindiPack.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] || "";
  assert.match(headline, /आगे/);
  assert.match(headline, /क्या होगा/);
  assert.match(headline, /बना रहे हैं/);
  assert.doesNotMatch(headline, /BUILDING|WHAT'S|NEXT\./);
});

test("language catalogs include clean Hindi text and attribute mappings", () => {
  assert.equal(hindiCatalog.language, "hi");
  assert.equal(hindiCatalog.text.Home, "होम");
  assert.equal(hindiCatalog.text.Work, "काम");
  assert.ok(Object.keys(hindiCatalog.attributes["aria-label"]).length > 0);
  assert.equal(hindiCatalog.text["EXPERIENCE."], undefined);
});

test("catalog mappings translate dynamic text and attributes without replacing nodes", () => {
  const context = vm.createContext({
    activeLanguageCatalog: {
      text: { Home: "होम" },
      attributes: { "aria-label": { "Back to top": "ऊपर वापस जाएं" } },
    },
    Node: { ELEMENT_NODE: 1 },
  });
  const catalogFunctions = scriptBetween(
    "    function normalizeCatalogKey(",
    "    function rememberDynamicText(",
  );
  vm.runInContext(catalogFunctions, context);

  const textNode = { data: "  Home  " };
  const textRecord = { node: textNode, original: textNode.data, lastApplied: null };
  context.applyDynamicTextRecord(textRecord);
  assert.equal(textNode.data, "  होम  ");

  const attributes = new Map([["aria-label", "Back to top"]]);
  const element = {
    getAttribute(name) { return attributes.get(name) || null; },
    setAttribute(name, value) { attributes.set(name, value); },
  };
  context.applyDynamicAttributeRecord({
    element, attribute: "aria-label", original: "Back to top", lastApplied: null,
  });
  assert.equal(element.getAttribute("aria-label"), "ऊपर वापस जाएं");
});

test("the local clock does not overwrite the translated hero greeting", () => {
  const greeting = { textContent: "localized greeting" };
  const context = {
    localTime: { dateTime: "", textContent: "" },
    heroWelcome: greeting,
    clockHero: { dataset: {} },
    localTimeFormat: { format: () => "03:00 PM" },
    document: { documentElement: { lang: "hi" } },
  };
  const clockUpdate = scriptBetween("    function updateLocalClock() {", "    function syncLocalClock() {");

  vm.runInNewContext(`${clockUpdate}\nupdateLocalClock();`, context);
  assert.equal(greeting.textContent, "localized greeting");

  context.document.documentElement.lang = "en";
  vm.runInContext("updateLocalClock()", context);
  assert.match(greeting.textContent, /^GOOD (MORNING|AFTERNOON|EVENING) /);
  assert.ok(greeting.textContent.endsWith(" / WELCOME ABOARD"));
});

test("home hero has no solar-system artwork or Earth controls", () => {
  const hero = html.slice(html.indexOf('<section class="hero"'), html.indexOf("</section>", html.indexOf('<section class="hero"')));
  assert.ok(hero.length > 0, "Home hero must be present");
  assert.doesNotMatch(hero, /class="orbital"|solar-orbit-track|earth-telemetry|cloud-toggle|earth-facts-trigger/);
  assert.doesNotMatch(html, /id="earth-facts-dialog"|id="cloud-toggle"/);
  assert.match(hero, /id="hero-welcome"/);
});

test("Kisaan Sathi project artwork retains its plant illustration", () => {
  const projectStart = workHtml.indexOf('id="project-kisaan"');
  const nextProject = workHtml.indexOf('id="project-ai"', projectStart);
  const kisaanCard = workHtml.slice(projectStart, nextProject);
  assert.ok(projectStart !== -1 && nextProject !== -1, "Kisaan Sathi card must be present");
  assert.match(kisaanCard, /class="scene-sway"/);
  assert.doesNotMatch(kisaanCard, /<image href="assets\/earth\.svg"/);
});

test("theme toggle uses day and night labels with matching sun and moon symbols", () => {
  const label = { textContent: "DAY MODE" };
  const icon = { textContent: "☀" };
  const toggle = {
    attributes: { "aria-pressed": "false" },
    handlers: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, handler) { this.handlers[name] = handler; },
    querySelector(selector) { return selector === ".theme-toggle-label" ? label : icon; },
  };
  const timers = [];
  const status = { textContent: "" };
  const themeColor = { content: "#0B1120" };
  const document = {
    documentElement: { dataset: {} },
    querySelector(selector) {
      return {
        "#theme-toggle": toggle,
        "#theme-status": status,
        'meta[name="theme-color"]': themeColor,
      }[selector];
    },
  };
  const saved = {};
  const window = {
    setTimeout(callback, delay) { timers.push({ callback, delay }); },
    localStorage: {
      setItem(key, value) { saved[key] = value; },
    },
  };
  const getComputedStyle = (element) => ({
    getPropertyValue(property) {
      const light = element.dataset.theme === "light";
      return {
        "--accent": light ? "#2563EB" : "#38BDF8",
        "--accent-rgb": light ? "37,99,235" : "56,189,248",
        "--primary-text-rgb": light ? "15,23,42" : "248,250,252",
      }[property];
    },
  });

  vm.runInNewContext(scriptBetween(
    '    const themePreferenceKey = "dilshaj-portfolio-theme";',
    '    const canvas = document.querySelector("#starfield");',
  ), { document, window, getComputedStyle, updateStarfieldPlayback() {} });

  assert.equal(document.documentElement.dataset.theme, "dark");
  assert.equal(toggle.attributes["aria-pressed"], "false");
  assert.equal(toggle.attributes["aria-label"], "Switch to day mode");
  assert.equal(label.textContent, "DAY MODE");
  assert.equal(icon.textContent, "☀");
  assert.equal(saved["dilshaj-portfolio-theme"], undefined);

  toggle.handlers.click();
  assert.equal(document.documentElement.dataset.theme, "dark");
  assert.equal(document.documentElement.dataset.themeTransition, "moonset");
  assert.equal(toggle.disabled, true);
  assert.equal(timers[0].delay, 1000);
  timers.shift().callback();
  assert.equal(document.documentElement.dataset.theme, "light");
  assert.equal(document.documentElement.dataset.themeTransition, "sunrise");
  assert.equal(toggle.attributes["aria-pressed"], "true");
  assert.equal(toggle.attributes["aria-label"], "Switch to night mode");
  assert.equal(label.textContent, "NIGHT MODE");
  assert.equal(icon.textContent, "☾");
  assert.equal(themeColor.content, "#F8FAFC");
  assert.equal(saved["dilshaj-portfolio-theme"], "light");
  assert.equal(status.textContent, "Day mode enabled.");
  assert.equal(timers[0].delay, 1000);
  timers.shift().callback();
  assert.equal(document.documentElement.dataset.themeTransition, undefined);
  assert.equal(toggle.disabled, false);

  toggle.handlers.click();
  assert.equal(document.documentElement.dataset.theme, "light");
  assert.equal(document.documentElement.dataset.themeTransition, "sunset");
  timers.shift().callback();
  assert.equal(document.documentElement.dataset.theme, "dark");
  assert.equal(document.documentElement.dataset.themeTransition, "night");
  assert.equal(toggle.attributes["aria-label"], "Switch to day mode");
  assert.equal(label.textContent, "DAY MODE");
  assert.equal(icon.textContent, "☀");
  assert.equal(themeColor.content, "#0B1120");
  assert.equal(saved["dilshaj-portfolio-theme"], "dark");
  assert.equal(status.textContent, "Night mode enabled.");
  timers.shift().callback();
  assert.equal(document.documentElement.dataset.themeTransition, undefined);
  assert.equal(toggle.disabled, false);
});

test("theme changes animate a sunset into night and a moonset into sunrise", () => {
  assert.match(stylesCss, /\[data-theme-transition="sunset"\] \.hero::after/);
  assert.match(stylesCss, /\[data-theme-transition="moonset"\] \.hero::after/);
  assert.match(stylesCss, /\[data-theme-transition="night"\] \.hero-celestial \.celestial-moon/);
  assert.match(stylesCss, /\[data-theme-transition="sunrise"\] \.hero-celestial \.celestial-sun/);
  assert.match(stylesCss, /@keyframes celestial-set-west/);
  assert.match(stylesCss, /translate\(var\(--celestial-west-x\),var\(--celestial-horizon-y\)\)/);
  assert.match(stylesCss, /@keyframes celestial-rise-east/);
  assert.match(stylesCss, /translate\(var\(--celestial-east-x\),var\(--celestial-horizon-y\)\)/);
  const themeScript = scriptBetween(
    '    const themePreferenceKey = "dilshaj-portfolio-theme";',
    '    const canvas = document.querySelector("#starfield");',
  );
  assert.doesNotMatch(themeScript, /prefers-reduced-motion/);
  assert.doesNotMatch(themeScript, /startViewTransition/);
});

test("day mode clears night stars and shows an animated landscape with moving clouds", () => {
  assert.match(stylesCss, /\[data-theme="light"\] #starfield \{ opacity: 0; \}/);
  assert.match(stylesCss, /\[data-theme="light"\] \.day-sky,\s*\[data-theme="dark"\] \.day-sky \{ opacity: 1; \}/);
  assert.match(stylesCss, /#CFE8FA 0%,#E4F3FC 62%,#F3FAFF 100%/);
  for (const feature of ["day-cloud-high", "day-cloud-low", "day-mountain-far", "day-mountain-near", "day-lake"]) {
    assert.match(html, new RegExp(`class="${feature}"|class="[^"]* ${feature}"`));
  }
  const heroStart = html.indexOf('<section class="hero"');
  const heroEnd = html.indexOf("</section>", heroStart);
  assert.match(html.slice(heroStart, heroEnd), /class="day-sky" aria-hidden="true"/);
  const drawStars = scriptBetween(
    "    function drawStars(time, delta) {",
    "    function animateStars(time) {",
  );
  assert.match(drawStars, /dataset\.theme === "light"\) return;/);
  const playback = scriptBetween(
    "    function updateStarfieldPlayback() {",
    "    function enablePerformanceLite() {",
  );
  assert.match(playback, /dataset\.theme !== "light"/);
  assert.match(stylesCss, /\.day-cloud-high \{ animation: cloud-drift-high 18s ease-in-out infinite alternate; \}/);
  assert.match(stylesCss, /@keyframes cloud-drift-high/);
  assert.match(stylesCss, /@keyframes cloud-drift-low/);
});

test("night mode shows its own moonlit mountain and lake landscape", () => {
  assert.match(stylesCss, /\[data-theme="light"\] \.day-sky,\s*\[data-theme="dark"\] \.day-sky \{ opacity: 1; \}/);
  assert.match(stylesCss, /\[data-theme="dark"\] \.night-landscape \{ opacity: 1; \}/);
  for (const feature of ["night-mountain-far", "night-mountain-near", "night-lake", "night-water-glimmer"]) {
    assert.match(html, new RegExp(`class="${feature}"`));
  }
  assert.match(stylesCss, /@keyframes night-water-shimmer/);
  assert.match(html, /class="night-cloud night-cloud-high"/);
  assert.match(html, /class="night-cloud night-cloud-low"/);
  assert.match(stylesCss, /@keyframes night-cloud-drift-high/);
  assert.match(stylesCss, /@keyframes night-cloud-drift-low/);
});

test("day and night scenes share the same landscape shapes", () => {
  const dayLandscape = html.match(/<svg class="day-landscape"[\s\S]*?<\/svg>/)[0];
  const nightLandscape = html.match(/<svg class="night-landscape"[\s\S]*?<\/svg>/)[0];
  const pathData = (svg, className) => svg.match(new RegExp(`<path class="${className}" d="([^"]+)"`))[1];

  for (const [dayClass, nightClass] of [
    ["day-mountain-far", "night-mountain-far"],
    ["day-mountain-near", "night-mountain-near"],
    ["day-foreland", "night-foreland"],
    ["day-lake", "night-lake"],
    ["day-shoreline", "night-shoreline"],
  ]) {
    assert.equal(pathData(dayLandscape, dayClass), pathData(nightLandscape, nightClass));
  }
  const pinePath = (svg, theme) => svg.match(new RegExp(`<g class="${theme}-pines"[^>]*>\\s*<path d="([^"]+)"`))[1];
  assert.equal(pinePath(dayLandscape, "day"), pinePath(nightLandscape, "night"));
});

test("successful contact submissions redirect to a dedicated thank-you page", () => {
  assert.match(contactHtml, /<input type="hidden" name="_next" value="https:\/\/dilshaj\.vercel\.app\/thank-you\.html">/);
  assert.match(thankYouHtml, /Thank you\./);
  assert.match(thankYouHtml, /Your message has been sent to <strong>Dilshaj Ashrafi's email<\/strong>\./);
  assert.match(thankYouHtml, /href="\.\/contact\.html"/);
  const serviceWorker = readFileSync(path.join(__dirname, "..", "service-worker.js"), "utf8");
  assert.match(serviceWorker, /"\.\/thank-you\.html"/);
  assert.match(serviceWorker, /dilshaj-portfolio-shell-v41/);
});

test("day uses a complete golden sun and night uses a complete animated white moon", () => {
  assert.match(stylesCss, /\[data-theme="light"\] body \{ background-image: radial-gradient/);
  assert.match(stylesCss, /\[data-theme="light"\] \.hero\[data-day-phase="morning"\]/);
  assert.match(stylesCss, /\[data-theme="light"\] \.work, \[data-theme="light"\] \.about, \[data-theme="light"\] \.labs/);
  const heroStart = html.indexOf('<section class="hero"');
  const heroEnd = html.indexOf("</section>", heroStart);
  const hero = html.slice(heroStart, heroEnd);
  assert.match(hero, /class="hero-celestial" aria-hidden="true"><span class="celestial-sun"><\/span><span class="celestial-moon"><\/span><\/div>/);
  assert.doesNotMatch(stylesCss, /\.celestial-moon > i/);
  assert.match(stylesCss, /\[data-theme="light"\] \.hero-celestial \.celestial-sun/);
  assert.match(stylesCss, /sun-shimmer 3\.2s ease-in-out infinite/);
  assert.doesNotMatch(stylesCss, /rgba\(239,131,39,\.32\)/);
  assert.match(stylesCss, /#FFE68A 38%,#FFC43D 67%,#F59E0B 88%,#E87520 100%/);
  assert.match(stylesCss, /#FFFFFF 0%,#F8FAFC 42%,#E2E8F0 76%,#CBD5E1 100%/);
  assert.match(stylesCss, /@keyframes moon-shimmer/);
  assert.match(stylesCss, /moon-shimmer 3\.2s ease-in-out infinite/);
  assert.match(stylesCss, /brightness\(1\.28\)/);
  assert.match(stylesCss, /--background: #0B1120;/);
  assert.match(stylesCss, /--background: #F8FAFC;/);
});

test("motion effects are built into the hero and project cards, not a playground", () => {
  const heroStart = html.indexOf('<section class="hero"');
  const heroEnd = html.indexOf("</section>", heroStart);
  const hero = html.slice(heroStart, heroEnd);
  assert.doesNotMatch(hero, /hero-sequence|motion-sequence\.svg/);
  assert.equal((workHtml.match(/data-project-flip=/g) || []).length, 3);
  assert.match(workHtml, /aria-label="Show Kisaan Sathi project summary"/);
  assert.match(stylesCss, /\.project-card\[data-reveal\]\.visible \.project-visual \{ clip-path: inset\(0\); \}/);
  assert.match(stylesCss, /radial-gradient\(320px circle at var\(--pointer-x\) var\(--pointer-y\)/);
  assert.match(stylesCss, /perspective: 900px; transform-style: preserve-3d/);
  assert.match(stylesCss, /project-visual\.is-flipped \.project-visual-inner \{ transform: rotateY\(180deg\); \}/);
  assert.match(stylesCss, /button:active \{ transform: scale\(\.97\)/);
  assert.match(siteJs, /const repel = strength \* 24/);
  assert.match(siteJs, /const swirl = strength \* 15/);
  assert.doesNotMatch(workHtml, /motion-playground|motion-demo-grid|clip-toggle|vortex-canvas|sequence-toggle/);
  assert.match(stylesCss, /prefers-reduced-motion: reduce/);

  const serviceWorker = readFileSync(path.join(__dirname, "..", "service-worker.js"), "utf8");
  assert.match(serviceWorker, /dilshaj-portfolio-shell-v41/);
  assert.doesNotMatch(serviceWorker, /assets\/motion-sequence\.svg/);
});

test("dialogs use clean close glyphs, backdrop dismissal, and accurate chapter HUD count", () => {
  for (const page of [html, workHtml, cliHtml, aboutHtml, labsHtml, collaborateHtml, contactHtml]) {
    assert.doesNotMatch(page, /Ã—/);
  }
  assert.doesNotMatch(readFileSync(path.join(__dirname, "..", "language-packs", "hi.html"), "utf8"), /Ã—/);
  assert.match(siteJs, /tourDialog\.addEventListener\("click"/);
  assert.match(siteJs, /caseDialog\.addEventListener\("click"/);
});

test("separated pages link cleanly to shared assets and each other", () => {
  const pages = [
    ["index.html", html, '<section class="hero"'],
    ["work.html", workHtml, '<section class="section work"'],
    ["cli.html", cliHtml, '<section class="terminal-section"'],
    ["about.html", aboutHtml, '<section class="section about"'],
    ["labs.html", labsHtml, '<section class="section labs"'],
    ["collaborate.html", collaborateHtml, '<section class="section collaboration"'],
    ["contact.html", contactHtml, '<section class="contact"'],
  ];
  for (const [filename, content, marker] of pages) {
    assert.match(content, /<link rel="stylesheet" href="styles\.css">/, `${filename} must load styles.css`);
    assert.match(content, /<script src="site\.js" defer><\/script>/, `${filename} must load site.js`);
    assert.ok(content.includes(marker), `${filename} must include its primary section`);
    assert.match(content, new RegExp(`<a href="${filename.replace(".", "\\.")}" class="active" aria-current="page"`), `${filename} must mark its nav link active`);
  }
});

test("Hindi and English language packs and catalogs work cleanly across all separated pages", () => {
  const getOptions = (docHtml) => {
    const sel = docHtml.match(/<select id="site-language"[\s\S]*?<\/select>/)[0];
    return [...sel.matchAll(/<option value="([^"]+)"([^>]*)>/g)].map(([, value, attrs]) => ({
      value,
      disabled: /\bdisabled\b/.test(attrs),
    }));
  };
  const baseOptions = getOptions(html);
  assert.equal(baseOptions.length, 2, "selector must include English and Hindi only");
  const downloadable = baseOptions.filter((o) => o.value !== "en" && !o.disabled).map((o) => o.value);
  assert.deepEqual(downloadable, ["hi"], "must list Hindi as the downloadable language pack");

  for (const [pageName, pageContent] of [
    ["work.html", workHtml], ["cli.html", cliHtml], ["about.html", aboutHtml],
    ["labs.html", labsHtml], ["collaborate.html", collaborateHtml], ["contact.html", contactHtml],
  ]) {
    assert.deepEqual(getOptions(pageContent), baseOptions, `${pageName} #site-language must match index.html`);
  }

  const resumeSel = resumeHtml.match(/<select[^>]*id="resume-language"[\s\S]*?<\/select>/)[0];
  const resumeValues = [...resumeSel.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(resumeValues, ["en", "hi"], "resume.html #resume-language must list English and Hindi only");

  for (const lang of downloadable) {
    const pack = readFileSync(path.join(__dirname, "..", "language-packs", `${lang}.html`), "utf8");
    const catalog = JSON.parse(readFileSync(path.join(__dirname, "..", "translation-catalogs", `${lang}.json`), "utf8"));
    assert.doesNotMatch(pack, /VIpgJd-ZVi9od-aZ2wEe-wOHMyf|<div[^>]+class="[^"]*skiptranslate/, `${lang} must not contain Translate widget`);
    assert.doesNotMatch(pack, /Ã—|\uFFFD/, `${lang} must not contain mojibake or replacement characters`);
    const icons = [...pack.matchAll(/<span class="nav-icon" aria-hidden="true">([\s\S]*?)<\/span>/g)].map((m) => m[1]);
    assert.deepEqual(icons, ["⌂", "▦", "&gt;_", "◉", "⚗", "↗", "✉", "▤"], `${lang} nav icons must match`);
    assert.match(pack, /<span class="brand-mark"><span>DA<\/span><\/span>/, `${lang} brand mark must stay DA`);
    assert.match(pack, /id="work"/, `${lang} pack must contain work section`);
    assert.equal(catalog.language, lang, `${lang} catalog language key must match`);
    assert.ok(Object.keys(catalog.text).length >= 50, `${lang} catalog must contain full text mappings`);
    const translatedNavCount = ["Home", "Work", "About", "Labs", "Collaborate", "Contact", "Resume"].filter((k) => Boolean(catalog.text[k])).length;
    assert.ok(translatedNavCount >= 4, `${lang} catalog must include translated nav entries (found ${translatedNavCount})`);
    assert.ok(catalog.text["Flagship Deployments"], `${lang} catalog must include Flagship Deployments alias`);
    for (const [k, v] of Object.entries(catalog.text)) {
      if (/^[.,:;!?/\\-]+$/.test(k)) {
        assert.ok(String(v).trim().length <= 3, `${lang} punctuation key "${k}" must not map to full clause`);
      }
    }
  }
});

test("language reconciliation preserves translate=no/icon nodes, syncs attributes, and supports RTL/mobile/laptop", () => {
  assert.match(siteJs, /function isTranslationSkippedTarget\(/);
  assert.match(siteJs, /function syncTranslatedAttributes\(/);
  assert.match(siteJs, /function reconcileNavLabels\(/);
  assert.match(siteJs, /initialEnglishBody/);
  assert.match(stylesCss, /html\[data-site-direction="rtl"\] body \{ padding-left: 0; padding-right: 0; \}/);
  assert.match(stylesCss, /html\[data-site-direction="rtl"\] .site-header \{ left: 50%; right: auto; transform: translateX\(-50%\); \}/);
  assert.match(stylesCss, /\.hero-stage \{/);
  assert.match(stylesCss, /\.language-picker select, \.prompt-form textarea/);
  assert.match(stylesCss, /\.terminal-form \{ flex-wrap: wrap;/);
});

test("full site.js initializes cleanly across every separated page without hiding sections", () => {
  const pages = [
    ["index.html", html],
    ["work.html", workHtml],
    ["cli.html", cliHtml],
    ["about.html", aboutHtml],
    ["labs.html", labsHtml],
    ["collaborate.html", collaborateHtml],
    ["contact.html", contactHtml],
  ];

  function createPageDom(pageHtml) {
    const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
    let queryAll;
    function makeElement(tag, attrs = {}) {
      const classes = new Set((attrs.class || "").split(/\s+/).filter(Boolean));
      const listeners = {};
      const dataset = {};
      for (const [k, v] of Object.entries(attrs)) {
        if (k.startsWith("data-")) {
          dataset[k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
        }
      }
      const element = {
        tagName: tag.toUpperCase(),
        id: attrs.id || "",
        attrs: { ...attrs },
        dataset,
        style: { setProperty() {}, removeProperty() {}, getPropertyValue() { return ""; } },
        classList: {
          add(...items) { items.forEach((item) => classes.add(item)); },
          remove(...items) { items.forEach((item) => classes.delete(item)); },
          toggle(item, force) {
            if (force === true) { classes.add(item); return true; }
            if (force === false) { classes.delete(item); return false; }
            if (classes.has(item)) { classes.delete(item); return false; }
            classes.add(item);
            return true;
          },
          contains(item) { return classes.has(item); },
        },
        value: attrs.value || "",
        href: attrs.href || "",
        src: attrs.src || "",
        alt: attrs.alt || "",
        textContent: "",
        innerHTML: "",
        disabled: "disabled" in attrs,
        hidden: "hidden" in attrs,
        open: false,
        paused: true,
        ended: false,
        readyState: 0,
        volume: 1,
        width: 800,
        height: 600,
        scrollHeight: 100,
        scrollTop: 0,
        offsetHeight: 20,
        options: [],
        selectedIndex: 0,
        children: [],
        childNodes: [],
        parentNode: null,
        parentElement: null,
        getAttribute(name) { return name in this.attrs ? this.attrs[name] : null; },
        setAttribute(name, val) { this.attrs[name] = String(val); if (name === "id") this.id = String(val); },
        removeAttribute(name) { delete this.attrs[name]; },
        hasAttribute(name) { return name in this.attrs; },
        addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
        removeEventListener() {},
        click() { (listeners.click || []).forEach((fn) => fn({ preventDefault() {}, target: element, currentTarget: element })); },
        focus() {},
        blur() {},
        select() {},
        close() { element.open = false; },
        showModal() { element.open = true; },
        appendChild(child) { child.parentNode = child.parentElement = element; element.children.push(child); return child; },
        prepend(child) { element.children.unshift(child); },
        append(...items) { items.forEach((item) => element.children.push(item)); },
        replaceChildren() { element.children = []; },
        remove() {},
        reset() {},
        checkValidity() { return true; },
        reportValidity() { return true; },
        canPlayType() { return "maybe"; },
        play() { return Promise.resolve(); },
        pause() { element.paused = true; },
        load() {},
        cloneNode() { return makeElement(tag, attrs); },
        scrollIntoView() {},
        getBoundingClientRect() { return { top: 0, left: 0, right: 100, bottom: 100, width: 100, height: 100 }; },
        getContext() {
          return {
            clearRect() {}, save() {}, restore() {}, translate() {}, scale() {}, setTransform() {},
            beginPath() {}, arc() {}, ellipse() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {},
            quadraticCurveTo() {}, bezierCurveTo() {}, closePath() {}, rect() {}, fillRect() {},
            createRadialGradient() { return { addColorStop() {} }; },
            createLinearGradient() { return { addColorStop() {} }; },
          };
        },
        closest() { return null; },
        querySelector(selector) { return queryAll(selector, collectDescendants(element))[0] || null; },
        querySelectorAll(selector) { return queryAll(selector, collectDescendants(element)); },
      };
      return element;
    }

    function collectDescendants(root) {
      const list = [];
      for (const child of root.children) {
        list.push(child, ...collectDescendants(child));
      }
      return list;
    }

    const elements = [];
    const stack = [];
    const tokenRegex = /<(\/)?([a-zA-Z0-9-]+)([^>]*)>/g;
    let match;
    while ((match = tokenRegex.exec(pageHtml)) !== null) {
      const isClose = Boolean(match[1]);
      const tag = match[2].toLowerCase();
      if (isClose) {
        for (let i = stack.length - 1; i >= 0; i -= 1) {
          if (stack[i].tagName.toLowerCase() === tag) {
            stack.length = i;
            break;
          }
        }
        continue;
      }
      const attrs = {};
      const attrRegex = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
      let attrMatch;
      while ((attrMatch = attrRegex.exec(match[3])) !== null) {
        attrs[attrMatch[1]] = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "";
      }
      const el = makeElement(tag, attrs);
      elements.push(el);
      if (stack.length) {
        const parent = stack[stack.length - 1];
        el.parentNode = el.parentElement = parent;
        parent.children.push(el);
      }
      if (!voidTags.has(tag) && !match[3].trim().endsWith("/")) {
        stack.push(el);
      }
    }

    const htmlElement = elements.find((item) => item.tagName === "HTML") || makeElement("html");
    const bodyElement = elements.find((item) => item.tagName === "BODY") || makeElement("body");
    elements.forEach((item) => {
      if (item.tagName === "SELECT") {
        item.options = collectDescendants(item).filter((o) => o.tagName === "OPTION");
        const selected = item.options.find((o) => o.hasAttribute("selected")) || item.options[0];
        item.value = selected?.value || "en";
        Object.defineProperty(item, "selectedOptions", {
          get() {
            const matchOpt = item.options.find((o) => o.value === item.value) || item.options[0];
            return matchOpt ? [matchOpt] : [];
          },
        });
      }
    });

    function matchSingle(el, selector) {
      const last = selector.trim().split(/\s+/).pop();
      if (!last) return false;
      const parts = last.match(/(#[a-zA-Z0-9_-]+|\.[a-zA-Z0-9_-]+|\[[^\]]+\]|[a-zA-Z0-9_-]+)/g) || [];
      return parts.length > 0 && parts.every((part) => {
        if (part.startsWith("#")) return el.id === part.slice(1);
        if (part.startsWith(".")) return el.classList.contains(part.slice(1));
        if (part.startsWith("[")) {
          const attrMatch = part.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
          if (!attrMatch) return false;
          return attrMatch[2] !== undefined ? el.getAttribute(attrMatch[1]) === attrMatch[2] : el.hasAttribute(attrMatch[1]);
        }
        return el.tagName.toLowerCase() === part.toLowerCase();
      });
    }

    queryAll = (selector, pool = elements) => {
      const selectors = selector.split(",");
      return pool.filter((el) => selectors.some((s) => matchSingle(el, s)));
    };

    const document = {
      documentElement: htmlElement,
      body: bodyElement,
      head: makeElement("head"),
      hidden: false,
      title: "",
      activeElement: bodyElement,
      fullscreenElement: null,
      exitFullscreen() { return Promise.resolve(); },
      querySelector(s) { return queryAll(s)[0] || null; },
      querySelectorAll(s) { return queryAll(s); },
      getElementById(id) { return elements.find((e) => e.id === id) || null; },
      createElement(tag) { return makeElement(tag); },
      createTextNode(text) { return { nodeType: 3, textContent: text }; },
      createTreeWalker() { return { nextNode() { return null; } }; },
      addEventListener() {},
      removeEventListener() {},
    };
    return { document };
  }

  for (const [pageName, pageHtml] of pages) {
    for (const storedMusicPref of ["silent", "sound"]) {
      const { document } = createPageDom(pageHtml);
      const storage = { "dilshaj-portfolio-music": storedMusicPref, "dilshaj-portfolio-music-volume": "40" };
      const windowObj = {
        document,
        location: { href: `https://example.test/${pageName}`, pathname: `/${pageName}`, hash: "", origin: "https://example.test", search: "" },
        history: { replaceState() {}, pushState() {} },
        navigator: { onLine: true, connection: {}, serviceWorker: { register() { return Promise.resolve(); } }, clipboard: { writeText() { return Promise.resolve(); } } },
        localStorage: { getItem: (k) => storage[k] ?? null, setItem: (k, v) => { storage[k] = String(v); }, removeItem: (k) => { delete storage[k]; } },
        matchMedia: () => ({ matches: false, addEventListener() {} }),
        IntersectionObserver: class { observe(el) { el.classList.add("visible"); } unobserve() {} disconnect() {} },
        ResizeObserver: class { observe() {} disconnect() {} },
        MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } },
        requestAnimationFrame: () => 1,
        cancelAnimationFrame: () => {},
        scrollTo: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        innerWidth: 1280,
        innerHeight: 800,
        scrollY: 0,
        devicePixelRatio: 1,
        fetch: () => Promise.resolve({ ok: false, status: 404, json: async () => ({}), text: async () => "" }),
        Intl, URL, Promise, Set, Map, Array, Object, String, Number, Boolean, Math, Date, JSON,
        HTMLMediaElement: { HAVE_CURRENT_DATA: 2 },
        Element: function Element() {},
        NodeFilter: { SHOW_TEXT: 4 },
        getComputedStyle: () => ({ getPropertyValue: () => "" }),
        setTimeout, clearTimeout, setInterval, clearInterval,
      };
      windowObj.window = windowObj;
      windowObj.globalThis = windowObj;
      assert.doesNotThrow(
        () => vm.runInNewContext(siteJs, windowObj, { filename: `${pageName}:site.js` }),
        `${pageName} (${storedMusicPref}) must initialize site.js without throwing`
      );
      const hiddenReveals = document.querySelectorAll("[data-reveal]").filter((el) => !el.classList.contains("visible"));
      assert.equal(hiddenReveals.length, 0, `${pageName} must reveal all [data-reveal] elements`);
      const dockEl = document.querySelector(".ai-bot-dock");
      assert.ok(dockEl && dockEl.querySelector("#mini-game-toggle"), `${pageName} must mount #mini-game-toggle inside .ai-bot-dock`);
      assert.ok(document.body.querySelector("#mini-game-dialog"), `${pageName} must mount #mini-game-dialog`);
      assert.ok(document.body.querySelector("#mini-game-canvas"), `${pageName} must mount #mini-game-canvas`);
    }
  }
});

test("all pages show the top under-development banner, subpage controls, page SEO, and footer links", () => {
  const updatedResume = readFileSync(path.join(__dirname, "..", "resume.html"), "utf8");
  const updatedThankYou = readFileSync(path.join(__dirname, "..", "thank-you.html"), "utf8");
  const sitemapXml = readFileSync(path.join(__dirname, "..", "sitemap.xml"), "utf8");
  const robotsTxt = readFileSync(path.join(__dirname, "..", "robots.txt"), "utf8");

  const mainPages = [
    ["index.html", html],
    ["work.html", workHtml],
    ["cli.html", cliHtml],
    ["about.html", aboutHtml],
    ["labs.html", labsHtml],
    ["collaborate.html", collaborateHtml],
    ["contact.html", contactHtml],
  ];

  for (const [pageName, pageContent] of [...mainPages, ["resume.html", updatedResume], ["thank-you.html", updatedThankYou]]) {
    assert.match(pageContent, /class="dev-banner"/, `${pageName} must render top under-development banner`);
    assert.match(pageContent, /PORTFOLIO STILL UNDER DEVELOPMENT/, `${pageName} must mention under development status`);
  }

  for (const [pageName, pageContent] of mainPages) {
    assert.match(pageContent, /id="music-toggle"/, `${pageName} must expose #music-toggle`);
    assert.match(pageContent, /id="fullscreen-toggle"/, `${pageName} must expose #fullscreen-toggle`);
    assert.match(pageContent, /class="footer-page-links"/, `${pageName} must expose footer quick links for mobile access`);
    if (pageName !== "index.html") {
      assert.match(
        pageContent,
        new RegExp(`<meta property="og:url" content="https://dilshaj\\.vercel\\.app/${pageName.replace(".", "\\.")}">`),
        `${pageName} must have accurate og:url`
      );
    }
    assert.ok(sitemapXml.includes(pageName === "index.html" ? "https://dilshaj.vercel.app/" : `https://dilshaj.vercel.app/${pageName}`), `${pageName} must be in sitemap.xml`);
  }
  assert.match(robotsTxt, /Sitemap: https:\/\/dilshaj\.vercel\.app\/sitemap\.xml/);
  assert.match(siteJs, /targetMain\.querySelector\("\.home-directory"\)/);
});

test("personal AI bot, view transitions, case architecture, enhanced CLI, build log, and resume filters exist across pages", () => {
  const updatedResume = readFileSync(path.join(__dirname, "..", "resume.html"), "utf8");
  const mainPages = [
    ["index.html", html],
    ["work.html", workHtml],
    ["cli.html", cliHtml],
    ["about.html", aboutHtml],
    ["labs.html", labsHtml],
    ["collaborate.html", collaborateHtml],
    ["contact.html", contactHtml],
  ];

  for (const [pageName, pageContent] of mainPages) {
    assert.match(pageContent, /id="ai-bot-toggle"/, `${pageName} must expose Personal AI Bot toggle`);
    assert.match(pageContent, /id="ai-bot-panel"/, `${pageName} must expose Personal AI Bot panel`);
    assert.match(pageContent, /id="ai-bot-form"/, `${pageName} must expose Personal AI Bot input form`);
  }

  assert.match(workHtml, /id="case-architecture"/);
  assert.match(workHtml, /id="case-arch-nodes"/);
  assert.match(aboutHtml, /class="build-log"/);
  assert.match(cliHtml, /data-command="kisaan demo"/);
  assert.match(cliHtml, /data-command="theme light"/);
  assert.match(updatedResume, /data-resume-role="web"/);
  assert.match(updatedResume, /id="resume-language"/);
  assert.match(stylesCss, /@view-transition \{ navigation: auto; \}/);
  assert.match(siteJs, /function askDilshajBot\(/);
  assert.match(siteJs, /function renderCaseArchitecture\(/);
  assert.match(siteJs, /function playUiChime\(/);
});

test("cursor swarm overlay is removed and personal photo remains only on resume", () => {
  const updatedResume = readFileSync(path.join(__dirname, "..", "resume.html"), "utf8");
  const updatedThankYou = readFileSync(path.join(__dirname, "..", "thank-you.html"), "utf8");
  const swJs = readFileSync(path.join(__dirname, "..", "service-worker.js"), "utf8");
  const sitePages = [html, workHtml, cliHtml, aboutHtml, labsHtml, collaborateHtml, contactHtml, updatedThankYou];

  assert.doesNotMatch(swJs, /cursor-swarm\.js/);
  assert.doesNotMatch(stylesCss, /\.cursor-swarm-root|\.swarm-hud/);
  for (const pageContent of sitePages) {
    assert.doesNotMatch(pageContent, /dilshaj-face-cropped\.jpg/);
    assert.doesNotMatch(pageContent, /hero-portrait-card/);
    assert.doesNotMatch(pageContent, /cursor-swarm\.js/);
    assert.doesNotMatch(pageContent, /data-build="/);
  }
  assert.match(updatedResume, /assets\/dilshaj-face-cropped\.jpg/);
});

test("knowledge sandbox, comparison matrix, vCard tools, JSON-LD, and catalog aliases work", () => {
  assert.match(workHtml, /id="assistant-demo"/);
  assert.match(workHtml, /class="comparison-matrix"/);
  assert.match(workHtml, /class="matrix-table"/);
  assert.match(contactHtml, /id="save-vcard"/);
  assert.match(contactHtml, /data-copy-contact="dilshajashrafi@gmail\.com"/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /"@type": "Person"/);
  assert.match(stylesCss, /\.comparison-matrix \{/);
  assert.match(stylesCss, /\.assistant-demo-item \{/);
  assert.match(stylesCss, /\.contact-action-chip \{/);
  assert.match(siteJs, /knowledgeIndexChunks/);
  assert.match(siteJs, /BEGIN:VCARD/);

  const updatedHindi = JSON.parse(readFileSync(path.join(__dirname, "..", "translation-catalogs", "hi.json"), "utf8"));
  assert.ok(updatedHindi.text["Flagship Deployments"], "hi catalog should include Flagship Deployments alias");
  assert.ok(updatedHindi.text["Selected projects"], "hi catalog should include Selected projects alias");
  assert.ok(updatedHindi.text["Profile"], "hi catalog should include Profile alias");
});

test("non-invasive Cyber Arcade 4-game hub & Live System Deck work without 3D overlay layer", () => {
  assert.match(stylesCss, /\.ai-bot-dock-actions \{/);
  assert.match(stylesCss, /\.mini-game-toggle \{/);
  assert.match(stylesCss, /\.mini-game-tabs \{/);
  assert.match(stylesCss, /\.mini-game-badges \{/);
  assert.match(stylesCss, /\.mini-game-dialog \{/);
  assert.match(stylesCss, /\.mini-game-dpad \{/);
  assert.match(stylesCss, /\.live-synth-pads \{/);
  assert.match(stylesCss, /\.live-command-bar \{/);
  assert.doesNotMatch(stylesCss, /#dayfield \{|#ambient-scene \{|\.ui-pulse-ring \{|hero-card-float/);
  assert.doesNotMatch(siteJs, /dayHeroSection|octEdges|ambient-scene|ui-pulse-ring/);
  assert.match(siteJs, /Neon Node Snake/);
  assert.match(siteJs, /Void Breaker/);
  assert.match(siteJs, /Cyber Reflex/);
  assert.match(siteJs, /Neural Memory Matrix/);
  assert.match(siteJs, /dilshaj-portfolio-snake-best/);
  assert.match(siteJs, /dilshaj-portfolio-breaker-best/);
  assert.match(siteJs, /dilshaj-portfolio-reflex-best/);
  assert.match(siteJs, /dilshaj-portfolio-memory-best/);
  assert.match(siteJs, /\["game", "arcade", "snake", "breaker", "reflex", "memory", "hack", "play"\]\.includes\(command\)/);
  assert.match(siteJs, /data-translation-preserve/);
  assert.match(html, /id="live-deck"/);
  assert.match(html, /id="live-wave-canvas"/);
  assert.match(html, /id="energy-mode-btn"/);
  assert.match(html, /id="instant-ai-output"/);
  assert.match(html, /id="speak-brief-btn"/);
  assert.match(html, /id="live-command-strip"/);
  assert.match(html, /class="day-breeze-motes"/);
  assert.match(html, /class="day-bird day-bird-1"/);
  assert.match(stylesCss, /\.day-breeze-motes i \{/);
  assert.match(stylesCss, /@keyframes accent-shimmer-flow \{/);
  assert.match(stylesCss, /\[data-theme="light"\] \.hero-grid \{/);
  assert.match(stylesCss, /\.live-deck-grid \{/);
  assert.match(html, /id="craft-matrix"/);
  assert.match(html, /id="play-synth-chord"/);
  assert.match(html, /id="toggle-vivid-glow"/);
  assert.match(html, /id="craft-synergy-readout"/);
  assert.match(stylesCss, /\.craft-grid \{/);
  assert.match(stylesCss, /\.day-sunbeams \{/);
  assert.match(siteJs, /spawnArcadeSparks/);
  assert.match(html, /id="flagship-showcase"/);
  assert.match(html, /id="toggle-synth-loop"/);
  assert.match(html, /id="toggle-blueprint-grid"/);
  assert.match(stylesCss, /\.pipeline-flow-line \{/);
  assert.match(stylesCss, /\.hero-watermark \{/);
  assert.match(stylesCss, /\.footer-page-links a \{/);
  assert.match(stylesCss, /\.section-heading \.eyebrow \{/);
  assert.match(stylesCss, /\.about-layout > div:first-child \{/);
  assert.match(stylesCss, /\.build-log-meta \{/);
  assert.match(stylesCss, /\.mouse-reticle-ring \{/);
  assert.match(stylesCss, /\.mouse-reticle-dot \{/);
  assert.match(siteJs, /mouse-reticle-ring/);
  assert.doesNotMatch(html, /class="shell scroll-cue"/);
  assert.match(siteJs, /renderShowcaseBlueprint/);
});
