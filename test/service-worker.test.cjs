const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

function createWorker() {
  const listeners = {};
  const cachedRequests = [];
  const appShellRequests = [];
  const cache = {
    put: async (request) => cachedRequests.push(request),
    addAll: async (requests) => appShellRequests.push(...requests),
  };
  const caches = {
    open: async () => cache,
    match: async () => undefined,
  };
  const response = { ok: true, clone() { return this; } };
  const self = {
    location: {
      origin: "https://portfolio.example",
      href: "https://portfolio.example/service-worker.js",
    },
    addEventListener: (name, listener) => { listeners[name] = listener; },
    skipWaiting: async () => {},
  };
  runInNewContext(readFileSync("service-worker.js", "utf8"), {
    self, caches, URL, fetch: async () => response, console,
  });
  return { listeners, cachedRequests, appShellRequests, response };
}

function dispatchFetch(worker, options = {}) {
  const request = {
    method: "GET",
    url: "https://portfolio.example/asset",
    destination: "",
    mode: "cors",
    ...options,
    headers: new Headers(options.headers),
  };
  let response;
  worker.listeners.fetch({ request, respondWith: (promise) => { response = promise; } });
  return { request, response };
}

test("media and range requests bypass the service worker cache", () => {
  const worker = createWorker();
  for (const options of [
    { destination: "audio" },
    { destination: "video" },
    { headers: { Range: "bytes=0-1023" } },
  ]) {
    assert.equal(dispatchFetch(worker, options).response, undefined);
  }
  assert.equal(worker.cachedRequests.length, 0);
});

test("ordinary same-origin assets can still be cached", async () => {
  const worker = createWorker();
  const { request, response } = dispatchFetch(worker, { destination: "image" });
  assert.equal(await response, worker.response);
  assert.deepEqual(worker.cachedRequests, [request]);
});

test("install preloads every language pack and text catalog", async () => {
  const worker = createWorker();
  let installPromise;
  worker.listeners.install({
    waitUntil(promise) { installPromise = promise; },
  });
  await installPromise;

  assert.ok(worker.appShellRequests.includes("./index.html"));
  for (const page of ["./work.html", "./cli.html", "./about.html", "./labs.html", "./collaborate.html", "./contact.html", "./styles.css", "./site.js"]) {
    assert.ok(worker.appShellRequests.includes(page), `App shell must cache ${page}`);
  }
  const catalogs = worker.appShellRequests.filter((request) => String(request).includes("/translation-catalogs/"));
  assert.equal(catalogs.length, 31);
  assert.ok(catalogs.some((request) => String(request).endsWith("/translation-catalogs/hi.json")));
  assert.ok(catalogs.some((request) => String(request).endsWith("/translation-catalogs/zh-CN.json")));
  const packs = worker.cachedRequests.filter((request) => String(request).includes("/language-packs/"));
  assert.equal(packs.length, 31);
  assert.ok(packs.some((request) => String(request).endsWith("/language-packs/hi.html")));
  assert.ok(packs.some((request) => String(request).endsWith("/language-packs/zh-CN.html")));
});
