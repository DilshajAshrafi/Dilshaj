const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const outputDirectory = path.join(root, "translation-catalogs");
const voidTags = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "param", "source", "track", "wbr",
]);
const ignoredTags = new Set(["script", "style", "noscript", "svg"]);
const translatableAttributes = ["aria-label", "alt", "placeholder", "title"];
const namedEntities = {
  amp: "&",
  apos: "'",
  bull: "•",
  copy: "©",
  hellip: "…",
  ldquo: "“",
  lsquo: "‘",
  mdash: "—",
  middot: "·",
  nbsp: "\u00a0",
  ndash: "–",
  quot: "\"",
  rdquo: "”",
  reg: "®",
  rsquo: "’",
};

function decodeEntities(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, value) => {
    if (value.startsWith("#")) {
      const codePoint = value[1].toLowerCase() === "x"
        ? Number.parseInt(value.slice(2), 16)
        : Number.parseInt(value.slice(1), 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : entity;
    }
    return namedEntities[value.toLowerCase()] ?? entity;
  });
}

function createNode(tag, attributes = {}) {
  return { tag, attributes, children: [], parent: null };
}

function parseHtml(markup) {
  const withoutExecutableContent = markup
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, "");
  const document = createNode("#document");
  const stack = [document];
  const tokens = /<!--[\s\S]*?-->|<![^>]*>|<\/?[a-z][^>]*>/gi;
  let cursor = 0;
  let token;

  function appendText(value) {
    if (!value) return;
    const text = createNode("#text");
    text.value = decodeEntities(value);
    text.parent = stack[stack.length - 1];
    text.parent.children.push(text);
  }

  function closeOpenTag(tag) {
    for (let index = stack.length - 1; index > 0; index -= 1) {
      if (stack[index].tag === tag) {
        stack.length = index;
        return;
      }
    }
  }

  while ((token = tokens.exec(withoutExecutableContent))) {
    appendText(withoutExecutableContent.slice(cursor, token.index));
    cursor = tokens.lastIndex;
    const raw = token[0];
    if (raw.startsWith("<!--") || raw.startsWith("<!")) continue;

    const isClosingTag = /^<\//.test(raw);
    const tag = raw.match(/^<\/?\s*([\w:-]+)/)[1].toLowerCase();
    if (isClosingTag) {
      closeOpenTag(tag);
      continue;
    }

    if (tag === "p" || tag === "li" || tag === "option") closeOpenTag(tag);
    const nameLength = raw.match(/^<\s*[\w:-]+/)[0].length;
    const attributeText = raw.slice(nameLength, raw.length - 1);
    const attributes = Object.create(null);
    const attributePattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    let attribute;
    while ((attribute = attributePattern.exec(attributeText))) {
      attributes[attribute[1].toLowerCase()] = decodeEntities(
        attribute[2] ?? attribute[3] ?? attribute[4] ?? "",
      );
    }

    const element = createNode(tag, attributes);
    element.parent = stack[stack.length - 1];
    element.parent.children.push(element);
    if (!voidTags.has(tag) && !/\/\s*>$/.test(raw)) stack.push(element);
  }

  appendText(withoutExecutableContent.slice(cursor));
  return document;
}

function normalize(value) {
  return value.replace(/\s+/g, " ").trim();
}

function getTextContent(node) {
  return node.tag === "#text"
    ? node.value
    : node.children.map(getTextContent).join("");
}

function isIgnored(node) {
  return node.tag === "#text" ||
    ignoredTags.has(node.tag) ||
    node.attributes["aria-hidden"] === "true";
}

function findMatchingChild(source, targetChildren, startIndex) {
  const candidates = targetChildren
    .map((node, index) => ({ node, index }))
    .filter(({ node }) => !isIgnored(node) && node.tag !== "font");
  const sourceId = source.attributes.id;
  if (sourceId) {
    const byId = candidates.find(({ node, index }) => index >= startIndex && node.attributes.id === sourceId)
      || candidates.find(({ node }) => node.attributes.id === sourceId);
    if (byId) return byId.index;
  }

  for (const attribute of ["href", "name", "type", "value", "for", "aria-controls", "aria-labelledby"]) {
    const sourceValue = source.attributes[attribute];
    if (!sourceValue) continue;
    const byAttribute = candidates.find(({ node, index }) =>
      index >= startIndex && node.tag === source.tag && node.attributes[attribute] === sourceValue
    ) || candidates.find(({ node }) =>
      node.tag === source.tag && node.attributes[attribute] === sourceValue
    );
    if (byAttribute) return byAttribute.index;
  }

  const sourceClass = source.attributes.class || "";
  const byTagAndClass = candidates.find(({ node, index }) =>
    index >= startIndex && node.tag === source.tag && (node.attributes.class || "") === sourceClass
  ) || candidates.find(({ node }) =>
    node.tag === source.tag && (node.attributes.class || "") === sourceClass
  );
  if (byTagAndClass) return byTagAndClass.index;

  return candidates.find(({ node, index }) => index >= startIndex && node.tag === source.tag)?.index
    ?? candidates.find(({ node }) => node.tag === source.tag)?.index
    ?? -1;
}

function createCatalog(sourceDocument, translatedDocument, language) {
  const catalog = {
    language,
    text: Object.create(null),
    attributes: Object.fromEntries(translatableAttributes.map((name) => [name, Object.create(null)])),
  };
  const conflicts = new Set();

  function addEntry(entries, sourceValue, translatedValue, type) {
    const key = normalize(sourceValue);
    const value = normalize(translatedValue);
    if (!key || !value || key === value) return;
    const conflictKey = `${type}\u0000${key}`;
    if (conflicts.has(conflictKey)) return;
    if (entries[key] === undefined) {
      entries[key] = value;
    } else if (entries[key] !== value) {
      delete entries[key];
      conflicts.add(conflictKey);
    }
  }

  function pairElements(source, translated) {
    if (
      !source ||
      !translated ||
      source.tag === "#text" ||
      translated.tag === "#text" ||
      ignoredTags.has(source.tag) ||
      source.attributes["aria-hidden"] === "true"
    ) return;

    for (const attribute of translatableAttributes) {
      const sourceValue = source.attributes[attribute];
      const translatedValue = translated.attributes[attribute];
      if (sourceValue && translatedValue) {
        addEntry(catalog.attributes[attribute], sourceValue, translatedValue, attribute);
      }
    }

    const sourceChildren = source.children;
    const translatedChildren = translated.children;
    const matchingChildren = new Map();
    let searchStart = 0;

    sourceChildren.forEach((child) => {
      if (child.tag === "#text" || isIgnored(child)) return;
      const matchIndex = findMatchingChild(child, translatedChildren, searchStart);
      if (matchIndex === -1) return;
      matchingChildren.set(child, matchIndex);
      searchStart = matchIndex + 1;
    });

    sourceChildren.forEach((child, sourceIndex) => {
      if (child.tag !== "#text" || !normalize(child.value)) return;
      let previousMatch = -1;
      let nextMatch = translatedChildren.length;

      for (let index = sourceIndex - 1; index >= 0; index -= 1) {
        if (matchingChildren.has(sourceChildren[index])) {
          previousMatch = matchingChildren.get(sourceChildren[index]);
          break;
        }
      }
      for (let index = sourceIndex + 1; index < sourceChildren.length; index += 1) {
        if (matchingChildren.has(sourceChildren[index])) {
          nextMatch = matchingChildren.get(sourceChildren[index]);
          break;
        }
      }

      const translatedValue = translatedChildren
        .slice(previousMatch + 1, nextMatch)
        .map((node) => {
          if (node.tag === "#text") return node.value;
          return node.tag === "font" ? getTextContent(node) : "";
        })
        .join("");
      addEntry(catalog.text, child.value, translatedValue, "text");
    });

    matchingChildren.forEach((translatedIndex, sourceChild) => {
      pairElements(sourceChild, translatedChildren[translatedIndex]);
    });
  }

  pairElements(sourceDocument, translatedDocument);
  return { catalog, conflicts: [...conflicts] };
}

const sourcePath = path.join(root, "index.html");
const sourceDocument = parseHtml(fs.readFileSync(sourcePath, "utf8"));
const sourceHtml = fs.readFileSync(sourcePath, "utf8");
const languageSelector = sourceHtml.match(/<select id="site-language"[\s\S]*?<\/select>/)?.[0];
if (!languageSelector) throw new Error("Could not find the site language selector.");
const languages = [...languageSelector.matchAll(/<option value="([^"]+)"([^>]*)>/g)]
  .filter(([, code, attributes]) => code !== "en" && !/\bdisabled\b/.test(attributes))
  .map(([, code]) => code);

fs.mkdirSync(outputDirectory, { recursive: true });
for (const language of languages) {
  const packPath = path.join(root, "language-packs", `${language}.html`);
  if (!fs.existsSync(packPath)) {
    throw new Error(`Missing source translation pack: ${packPath}`);
  }
  const translatedDocument = parseHtml(fs.readFileSync(packPath, "utf8"));
  const { catalog, conflicts } = createCatalog(sourceDocument, translatedDocument, language);
  const outputPath = path.join(outputDirectory, `${language}.json`);
  fs.writeFileSync(outputPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  const textCount = Object.keys(catalog.text).length;
  const attributeCount = Object.values(catalog.attributes).reduce((total, entries) => total + Object.keys(entries).length, 0);
  console.log(`${language}: ${textCount} text entries, ${attributeCount} attribute entries, ${conflicts.length} conflicts`);
}
