const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const config = fs.readFileSync(path.join(root, "js/config.js"), "utf8");
const main = fs.readFileSync(path.join(root, "js/main.js"), "utf8");
const content = JSON.parse(fs.readFileSync(path.join(root, "content/site-content.v1.json"), "utf8"));

function makeWindow(remoteAvailable = true) {
  const dom = new JSDOM(html, {
    runScripts: "outside-only",
    url: "https://ghtorregrosa-maker.github.io/borealis-corporations/",
    pretendToBeVisual: true,
  });
  const w = dom.window;
  w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  w.HTMLCanvasElement.prototype.getContext = () => ({
    setTransform() {}, clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {},
    stroke() {}, arc() {}, fill() {},
  });
  w.fetch = async (url) => {
    if (String(url).includes("/api/public-site") && !remoteAvailable) {
      return { ok: false, status: 503, json: async () => ({}) };
    }
    return { ok: true, status: 200, json: async () => content };
  };
  w.eval(config);
  w.eval(main);
  return { w, dom };
}

const wait = () => new Promise(resolve => setTimeout(resolve, 0));

(async () => {
  const live = makeWindow(true);
  await wait();
  const $ = (selector, w = live.w) => w.document.querySelector(selector);
  assert.equal($("#services-grid").children.length, content.services.length, "renders all Render services");
  assert.equal($("#technology-grid").children.length, content.technology.length, "renders all technology capabilities");
  assert.equal($("#apps-grid").children.length, content.apps.length, "renders all public apps");
  assert.equal($("#websites-grid").children.length, content.websites.length, "renders all published websites");
  assert.equal($("#music-grid").children.length, content.music.tracks.length, "renders all music ecosystem tracks");
  assert.equal($("#stellar-tags").children.length, 3, "renders Ruta Estelar feature tags");
  assert.match($("#sync-status").textContent, /Contenido actualizado desde Render/);
  assert.equal($("#loadout-link").href, content.contact.loadoutUrl);
  assert.equal($("#contact-quote").href, content.contact.quoteUrl);
  assert.equal($("#whatsapp-link").href, content.contact.whatsapp);
  assert.equal($("#instagram-link").href, content.contact.instagram);
  assert.equal($("#ruta-repo-link").href, "https://github.com/ghtorregrosa-maker/ruta-estelar");
  assert.equal($("#proyectos").id, "proyectos");
  assert.equal($("#email-link").getAttribute("href"), "mailto:" + content.contact.email);
  assert.equal($("#menu-toggle").getAttribute("aria-expanded"), "false");
  $("#menu-toggle").click();
  assert.equal($("#menu-toggle").getAttribute("aria-expanded"), "true", "mobile menu opens");
  $("#theme-toggle").click();
  assert.equal(live.w.document.documentElement.dataset.theme, "light", "theme toggles");
  live.dom.window.close();

  const fallback = makeWindow(false);
  await wait();
  const $fallback = selector => fallback.w.document.querySelector(selector);
  assert.equal($fallback("#apps-grid").children.length, 5, "fallback snapshot renders apps");
  assert.match($fallback("#sync-status").textContent, /Copia pública de respaldo/);
  fallback.dom.window.close();

  console.log("PASS 19 runtime integration checks");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
