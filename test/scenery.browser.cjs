const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const url = process.env.SCENERY_URL || "https://ghtorregrosa-maker.github.io/borealis-corporations/";

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]
  });
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const pageErrors = [];
  const assetFailures = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("response", response => {
    if (response.url().includes("/assets/stellar/") && !response.ok()) {
      assetFailures.push({ url: response.url(), status: response.status() });
    }
  });

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForFunction(() => {
      const status = document.querySelector("#sync-status")?.textContent || "";
      return status.includes("Render") || status.includes("respaldo");
    }, null, { timeout: 30000 });

    const initial = await page.evaluate(() => {
      const layer = document.querySelector("#stellar-scenery");
      const active = layer?.querySelector(".stellar-scenery__frame.is-active");
      return {
        visible: layer?.classList.contains("is-visible"),
        frames: layer?.querySelectorAll("[data-scenery-frame]").length,
        index: layer?.dataset.sceneIndex,
        worldLoaded: active?.querySelector(".stellar-scenery__world")?.naturalWidth > 0,
        planetLoaded: active?.querySelector(".stellar-scenery__planet")?.naturalWidth > 0,
        worldWidth: active?.querySelector(".stellar-scenery__world")?.naturalWidth,
        planetWidth: active?.querySelector(".stellar-scenery__planet")?.naturalWidth
      };
    });
    assert.equal(initial.visible, false, "scenery remains hidden over the hero");
    assert.equal(initial.frames, 2, "two frames are available for crossfading");
    assert.equal(initial.index, "0", "the first planet is the initial state");
    assert.equal(initial.worldLoaded, true, "first world background loads");
    assert.equal(initial.planetLoaded, true, "first planet asset loads");

    await page.locator("#menu-toggle").click();
    await page.locator('#site-nav a[href="#servicios"]').click();
    await page.waitForFunction(() => {
      const layer = document.querySelector("#stellar-scenery");
      return layer?.classList.contains("is-visible") && layer.dataset.sceneIndex === "0";
    }, null, { timeout: 8000 });

    const mobileBase = await page.evaluate(() => {
      const layer = document.querySelector("#stellar-scenery");
      return {
        width: document.documentElement.scrollWidth,
        pointerEvents: getComputedStyle(layer).pointerEvents,
        zIndex: Number(getComputedStyle(layer).zIndex),
        sectionZ: Number(getComputedStyle(document.querySelector("#servicios")).zIndex),
        planet: layer.querySelector(".stellar-scenery__frame.is-active .stellar-scenery__planet")?.getAttribute("src")
      };
    });
    assert.ok(mobileBase.width <= 376, "mobile has no horizontal overflow");
    assert.equal(mobileBase.pointerEvents, "none", "scenery cannot capture clicks");
    assert.ok(mobileBase.zIndex < mobileBase.sectionZ, "section content stays above scenery");

    await page.locator("#tecnologia").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector("#stellar-scenery")?.dataset.sceneIndex === "1", null, { timeout: 8000 });
    const secondPlanet = await page.locator("#stellar-scenery .stellar-scenery__frame.is-active .stellar-scenery__planet").getAttribute("src");
    assert.ok(secondPlanet.endsWith("planet-02.png"), "the technology section advances to planet two");

    await page.locator("#ruta-estelar").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector("#stellar-scenery")?.dataset.sceneIndex === "5", null, { timeout: 8000 });
    const lastPlanet = await page.locator("#stellar-scenery .stellar-scenery__frame.is-active .stellar-scenery__planet").getAttribute("src");
    assert.ok(lastPlanet.endsWith("planet-06.png"), "Ruta Estelar advances to the sixth planet");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => !document.querySelector("#stellar-scenery")?.classList.contains("is-visible"), null, { timeout: 5000 });
    const desktop = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      layerZ: Number(getComputedStyle(document.querySelector("#stellar-scenery")).zIndex),
      firstWorld: document.querySelector("#stellar-scenery .stellar-scenery__world")?.naturalWidth
    }));
    assert.ok(desktop.width <= 1441, "desktop has no horizontal overflow");
    assert.ok(desktop.layerZ < 2, "scenery stays behind content at desktop size");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator("#servicios").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector("#stellar-scenery")?.classList.contains("is-visible"), null, { timeout: 5000 });
    const reduced = await page.locator("#stellar-scenery .stellar-scenery__planet").first().evaluate(el => getComputedStyle(el).animationName);
    assert.equal(reduced, "none", "reduced-motion disables planet drift");

    assert.deepEqual(assetFailures, [], "all requested scenic assets return successfully");
    assert.deepEqual(pageErrors, [], "no uncaught browser errors");
    console.log(JSON.stringify({ result: "PASS", initial, mobileBase, desktop, reducedMotionAnimation: reduced, assetFailures, pageErrors }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});