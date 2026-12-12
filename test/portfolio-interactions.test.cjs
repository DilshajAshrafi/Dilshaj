const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const html = readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const thankYouHtml = readFileSync(path.join(__dirname, "..", "thank-you.html"), "utf8");
const resumeHtml = readFileSync(path.join(__dirname, "..", "resume.html"), "utf8");
const manifest = JSON.parse(readFileSync(path.join(__dirname, "..", "manifest.webmanifest"), "utf8"));
const faviconSvg = readFileSync(path.join(__dirname, "..", "assets", "favicon.svg"), "utf8");
const assamesePack = readFileSync(path.join(__dirname, "..", "language-packs", "as.html"), "utf8");
const hindiCatalog = JSON.parse(readFileSync(path.join(__dirname, "..", "translation-catalogs", "hi.json"), "utf8"));

function scriptBetween(startText, endText) {
  const start = html.indexOf(startText);
  const end = html.indexOf(endText, start);
  assert.ok(start !== -1 && end !== -1, "Interaction script must be present");
  return html.slice(start, end);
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
    '    casePreviewImage.addEventListener("error"',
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
    "#project-kisaan", "#project-ai", "#project-mind-care",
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
  const mobileTabs = [...nav[1].matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)]
    .filter(([, href]) => ["#top", "#work", "#about", "#labs", "#contact"].includes(href));
  assert.equal(mobileTabs.length, 5);
  assert.doesNotMatch(nav[1], /nav-index|\b0[0-7]\b/);
  assert.equal((nav[1].match(/class="nav-icon" aria-hidden="true"/g) || []).length, 8);
  for (const [, , markup] of mobileTabs) {
    assert.match(markup, /class="nav-icon" aria-hidden="true"/);
    assert.match(markup, /<span>(Home|Work|About|Labs|Contact)<\/span>/);
  }
  assert.match(html, /\.nav-icon \{ display: grid; width: 18px;/);
  assert.match(html, /\.nav-links a:hover \.nav-icon, \.nav-links a\.active \.nav-icon/);
  assert.doesNotMatch(html, /id="mobile-nav-toggle"|mobile-nav-icon/);
  assert.match(html, /grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)/);
  assert.match(html, /homeNavLink\.setAttribute\("aria-current", "location"\)/);
});

test("language selector lists the scheduled Indian and chosen international languages", () => {
  const selector = html.match(/<select id="site-language"[\s\S]*?<\/select>/);
  assert.ok(selector, "Site language selector must be present");
  const options = [...selector[0].matchAll(/<option value="([^"]+)"([^>]*)>([^<]*)<\/option>/g)];
  const scheduledIndian = ["as", "bn", "brx", "doi", "gu", "hi", "kn", "ks", "gom", "mai", "ml", "mni-Mtei", "mr", "ne", "or", "pa", "sa", "sat", "sd", "ta", "te", "ur"];
  const international = ["en", "es", "fr", "de", "pt-PT", "ar", "zh-CN", "ru", "ja", "ko", "it", "tr"];

  assert.deepEqual(options.map(([, value]) => value), [...scheduledIndian, ...international]);
  assert.equal(options.length, 34);
  assert.match(selector[0], /value="brx"[^>]*disabled[^>]*>🇮🇳 Bodo/);
  assert.match(selector[0], /value="ks"[^>]*disabled[^>]*>🇮🇳 Kashmiri/);
  const downloadableLanguages = options
    .filter(([, value, attributes]) => value !== "en" && !/\bdisabled\b/.test(attributes))
    .map(([, value]) => value);
  assert.equal(downloadableLanguages.length, 31);
  for (const language of downloadableLanguages) {
    assert.ok(existsSync(path.join(__dirname, "..", "language-packs", `${language}.html`)), `${language} pack must exist`);
    assert.ok(existsSync(path.join(__dirname, "..", "translation-catalogs", `${language}.json`)), `${language} catalog must exist`);
  }
  assert.match(html, /function loadLanguagePack\(language, previousLanguage\)/);
  assert.match(html, /fetch\(`\.\/language-packs\/\$\{encodeURIComponent\(language\)\}\.html`\)/);
  assert.match(html, /fetch\(`\.\/translation-catalogs\/\$\{encodeURIComponent\(language\)\}\.json`\)/);
  assert.match(html, /new MutationObserver/);
  assert.doesNotMatch(html, /googleTranslateElementInit|new window\.google\.translate\.TranslateElement/);
  assert.match(html, /siteLanguageSelect\.addEventListener\("change"/);
  assert.match(html, /const rtlSiteLanguages = new Set\(\["ar", "sd", "ur"\]\)/);
  assert.match(html, /document\.documentElement\.dir = direction;/);
  assert.match(html, /document\.documentElement\.dataset\.siteDirection = direction;/);
  assert.match(html, /html\[data-site-direction="rtl"\], html\[data-site-direction="rtl"\] body \{ direction: rtl !important; \}/);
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
  assert.match(html, /\.language-feedback \{ bottom: calc\(82px \+ env\(safe-area-inset-bottom\)\); \}/);
});

test("portfolio, resume, thank-you page, and PWA use the requested brand palette", () => {
  assert.match(html, /--background: #141B2D/);
  assert.match(html, /--primary-text: #F4F1EA/);
  assert.match(html, /--accent: #FF5A4E/);
  assert.match(html, /--background: #F4F1EA/);
  assert.match(html, /--accent: #B2332A/);
  assert.match(html, /id="contrast-foreground" type="color" value="#F4F1EA"/);
  assert.match(html, /id="contrast-background" type="color" value="#141B2D"/);
  assert.match(resumeHtml, /--background:#141B2D/);
  assert.match(resumeHtml, /--accent:#FF5A4E/);
  assert.match(thankYouHtml, /--background: #141B2D/);
  assert.match(thankYouHtml, /--accent: #FF5A4E/);
  assert.equal(manifest.background_color, "#141B2D");
  assert.equal(manifest.theme_color, "#141B2D");
  assert.match(faviconSvg, /fill="#141B2D"/);
  assert.match(faviconSvg, /stroke="#FF5A4E"/);
  assert.match(faviconSvg, /fill="#F4F1EA"/);
});

test("Assamese language pack translates the hero headline", () => {
  const headline = assamesePack.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] || "";
  assert.match(headline, /আগন্তুকক/);
  assert.match(headline, /গঢ়ি/);
  assert.match(headline, /তোলা।/);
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
  const projectStart = html.indexOf('id="project-kisaan"');
  const nextProject = html.indexOf('id="project-ai"', projectStart);
  const kisaanCard = html.slice(projectStart, nextProject);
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
  const themeColor = { content: "#141B2D" };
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
        "--accent": light ? "#B2332A" : "#FF5A4E",
        "--accent-rgb": light ? "178,51,42" : "255,90,78",
        "--primary-text-rgb": light ? "20,27,45" : "244,241,234",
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
  assert.equal(themeColor.content, "#F4F1EA");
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
  assert.equal(themeColor.content, "#141B2D");
  assert.equal(saved["dilshaj-portfolio-theme"], "dark");
  assert.equal(status.textContent, "Night mode enabled.");
  timers.shift().callback();
  assert.equal(document.documentElement.dataset.themeTransition, undefined);
  assert.equal(toggle.disabled, false);
});

test("theme changes animate a sunset into night and a moonset into sunrise", () => {
  assert.match(html, /\[data-theme-transition="sunset"\] \.hero::after/);
  assert.match(html, /\[data-theme-transition="moonset"\] \.hero::after/);
  assert.match(html, /\[data-theme-transition="night"\] \.hero-celestial \.celestial-moon/);
  assert.match(html, /\[data-theme-transition="sunrise"\] \.hero-celestial \.celestial-sun/);
  assert.match(html, /@keyframes celestial-set-west/);
  assert.match(html, /translate\(var\(--celestial-west-x\),var\(--celestial-horizon-y\)\)/);
  assert.match(html, /@keyframes celestial-rise-east/);
  assert.match(html, /translate\(var\(--celestial-east-x\),var\(--celestial-horizon-y\)\)/);
  const themeScript = scriptBetween(
    '    const themePreferenceKey = "dilshaj-portfolio-theme";',
    '    const canvas = document.querySelector("#starfield");',
  );
  assert.doesNotMatch(themeScript, /prefers-reduced-motion/);
  assert.doesNotMatch(themeScript, /startViewTransition/);
});

test("day mode clears night stars and shows an animated landscape with moving clouds", () => {
  assert.match(html, /\[data-theme="light"\] #starfield \{ opacity: 0; \}/);
  assert.match(html, /\[data-theme="light"\] \.day-sky,\s*\[data-theme="dark"\] \.day-sky \{ opacity: 1; \}/);
  assert.match(html, /#CFE8FA 0%,#E4F3FC 62%,#F3FAFF 100%/);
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
  assert.match(html, /\.day-cloud-high \{ animation: cloud-drift-high 18s ease-in-out infinite alternate; \}/);
  assert.match(html, /@keyframes cloud-drift-high/);
  assert.match(html, /@keyframes cloud-drift-low/);
});

test("night mode shows its own moonlit mountain and lake landscape", () => {
  assert.match(html, /\[data-theme="light"\] \.day-sky,\s*\[data-theme="dark"\] \.day-sky \{ opacity: 1; \}/);
  assert.match(html, /\[data-theme="dark"\] \.night-landscape \{ opacity: 1; \}/);
  for (const feature of ["night-mountain-far", "night-mountain-near", "night-lake", "night-water-glimmer"]) {
    assert.match(html, new RegExp(`class="${feature}"`));
  }
  assert.match(html, /@keyframes night-water-shimmer/);
  assert.match(html, /class="night-cloud night-cloud-high"/);
  assert.match(html, /class="night-cloud night-cloud-low"/);
  assert.match(html, /@keyframes night-cloud-drift-high/);
  assert.match(html, /@keyframes night-cloud-drift-low/);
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
  assert.match(html, /<input type="hidden" name="_next" value="https:\/\/dilshaj\.vercel\.app\/thank-you\.html">/);
  assert.match(thankYouHtml, /Thank you\./);
  assert.match(thankYouHtml, /Your message has been sent to <strong>Dilshaj Ashrafi's email<\/strong>\./);
  assert.match(thankYouHtml, /href="\.\/index\.html#contact"/);
  const serviceWorker = readFileSync(path.join(__dirname, "..", "service-worker.js"), "utf8");
  assert.match(serviceWorker, /"\.\/thank-you\.html"/);
  assert.match(serviceWorker, /dilshaj-portfolio-shell-v40/);
});

test("day uses a complete golden sun and night uses a complete animated white moon", () => {
  assert.match(html, /\[data-theme="light"\] body \{ background-image: radial-gradient/);
  assert.match(html, /\[data-theme="light"\] \.hero\[data-day-phase="morning"\]/);
  assert.match(html, /\[data-theme="light"\] \.work, \[data-theme="light"\] \.about, \[data-theme="light"\] \.labs/);
  const heroStart = html.indexOf('<section class="hero"');
  const heroEnd = html.indexOf("</section>", heroStart);
  const hero = html.slice(heroStart, heroEnd);
  assert.match(hero, /class="hero-celestial" aria-hidden="true"><span class="celestial-sun"><\/span><span class="celestial-moon"><\/span><\/div>/);
  assert.doesNotMatch(html, /\.celestial-moon > i/);
  assert.match(html, /\[data-theme="light"\] \.hero-celestial \.celestial-sun/);
  assert.match(html, /sun-shimmer 3\.2s ease-in-out infinite/);
  assert.doesNotMatch(html, /rgba\(239,131,39,\.32\)/);
  assert.match(html, /#FFE68A 38%,#FFC43D 67%,#F59E0B 88%,#E87520 100%/);
  assert.match(html, /#FFFFFF 0%,#F8FAFC 42%,#E2E8F0 76%,#CBD5E1 100%/);
  assert.match(html, /@keyframes moon-shimmer/);
  assert.match(html, /moon-shimmer 3\.2s ease-in-out infinite/);
  assert.match(html, /brightness\(1\.28\)/);
  assert.match(html, /--background: #141B2D;/);
  assert.match(html, /--background: #F4F1EA;/);
});

test("motion effects are built into the hero and project cards, not a playground", () => {
  const heroStart = html.indexOf('<section class="hero"');
  const heroEnd = html.indexOf("</section>", heroStart);
  const hero = html.slice(heroStart, heroEnd);
  assert.doesNotMatch(hero, /hero-sequence|motion-sequence\.svg/);
  assert.equal((html.match(/data-project-flip=/g) || []).length, 3);
  assert.match(html, /aria-label="Show Kisaan Sathi project summary"/);
  assert.match(html, /\.project-card\[data-reveal\]\.visible \.project-visual \{ clip-path: inset\(0\); \}/);
  assert.match(html, /radial-gradient\(320px circle at var\(--pointer-x\) var\(--pointer-y\)/);
  assert.match(html, /perspective: 900px; transform-style: preserve-3d/);
  assert.match(html, /project-visual\.is-flipped \.project-visual-inner \{ transform: rotateY\(180deg\); \}/);
  assert.match(html, /button:active \{ transform: scale\(\.97\)/);
  assert.match(html, /const repel = strength \* 24/);
  assert.match(html, /const swirl = strength \* 15/);
  assert.doesNotMatch(html, /motion-playground|motion-demo-grid|clip-toggle|vortex-canvas|sequence-toggle/);
  assert.match(html, /prefers-reduced-motion: reduce/);

  const serviceWorker = readFileSync(path.join(__dirname, "..", "service-worker.js"), "utf8");
  assert.match(serviceWorker, /dilshaj-portfolio-shell-v40/);
  assert.doesNotMatch(serviceWorker, /assets\/motion-sequence\.svg/);
});
