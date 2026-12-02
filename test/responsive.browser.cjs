const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const url = process.env.PAGES_URL || "https://ghtorregrosa-maker.github.io/borealis-corporations/";

(async () => {
  const browser = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForFunction(() => {
      const status = document.querySelector("#sync-status")?.textContent || "";
      return status.includes("Render") || status.includes("respaldo");
    }, null, { timeout: 60000 });
    await page.waitForFunction(() => {
      const canvas = document.querySelector("#neural-canvas canvas.neural-webgl-canvas");
      return canvas && canvas.width > 0 && canvas.height > 0 && document.querySelector("#neural-canvas")?.dataset.neuralReady === "true";
    }, null, { timeout: 60000 });

    const inspect = async (width, height) => {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      return page.evaluate(() => {
        const $ = selector => document.querySelector(selector);
        return {
          width: window.innerWidth,
          height: window.innerHeight,
          documentWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          navDisplay: getComputedStyle($("#site-nav")).display,
          menuDisplay: getComputedStyle($("#menu-toggle")).display,
          services: $("#services-grid").children.length,
          technology: $("#technology-grid").children.length,
          apps: $("#apps-grid").children.length,
          websites: $("#websites-grid").children.length,
          music: $("#music-grid").children.length,
          ships: document.querySelectorAll("#ruta-estelar .ship").length,
          weapons: document.querySelectorAll("#ruta-estelar .stellar-detail").length,
          orbitDurations: Array.from(document.querySelectorAll("#ruta-estelar .stellar-orbit"), el => getComputedStyle(el).animationDuration),
          orbitDirections: Array.from(document.querySelectorAll("#ruta-estelar .stellar-orbit"), el => getComputedStyle(el).animationDirection),
          neuralReady: $("#neural-canvas")?.dataset.neuralReady === "true",
          neuralEngine: $("#neural-canvas")?.dataset.neuralEngine || null,
          neuralCanvasWidth: $("#neural-canvas canvas")?.width || 0,
          neuralCanvasHeight: $("#neural-canvas canvas")?.height || 0,
          neuralServices: document.querySelectorAll(".neural-service").length,
          shipSvgPaths: document.querySelectorAll("#ruta-estelar .ship svg path").length,
          syncStatus: $("#sync-status").textContent
        };
      });
    };

    const mobile = await inspect(375, 812);
    assert.equal(mobile.width, 375, "mobile viewport is 375px");
    assert.ok(mobile.documentWidth <= 376 && mobile.bodyWidth <= 376, "no horizontal overflow at 375px");
    assert.equal(mobile.menuDisplay, "flex", "mobile menu button is visible");
    assert.equal(mobile.navDisplay, "none", "mobile navigation starts collapsed");
    assert.ok(mobile.services > 0 && mobile.apps > 0 && mobile.websites > 0 && mobile.music > 0, "public cards render on mobile");
    assert.equal(mobile.ships, 3, "three orbital ships render on mobile");
    assert.equal(mobile.weapons, 3, "three Ruta Estelar weapon cards render on mobile");
    assert.equal(mobile.neuralReady, true, "Render neural WebGL scene is mounted on mobile");
    assert.equal(mobile.neuralEngine, "three@0.186.1", "exact Render Three.js version is used");
    assert.ok(mobile.neuralCanvasWidth > 0 && mobile.neuralCanvasHeight > 0, "mobile neural canvas is sized");
    assert.equal(mobile.neuralServices, 6, "six capability panels render on mobile");
    assert.ok(mobile.shipSvgPaths >= 12, "spacecraft contain detailed vector silhouettes");
    assert.deepEqual(mobile.orbitDurations, ["22s", "16s", "12s"], "three ships have independent orbit speeds");
    assert.ok(mobile.orbitDirections.includes("reverse"), "middle orbit runs in reverse");

    const menu = page.locator("#menu-toggle");
    await menu.click();
    assert.equal(await menu.getAttribute("aria-expanded"), "true", "mobile navigation opens");
    assert.equal(await page.locator("#site-nav").evaluate(el => getComputedStyle(el).display), "flex");
    await page.locator('#site-nav a[href="#servicios"]').click();
    assert.equal(await menu.getAttribute("aria-expanded"), "false", "mobile navigation closes after selection");

    assert.equal(await page.locator("#email-link").getAttribute("href"), "mailto:borealismakeprograms@gmail.com");
    assert.equal(await page.locator("#whatsapp-link").getAttribute("href"), "https://wa.me/5491122546644");
    assert.equal(await page.locator("#instagram-link").getAttribute("href"), "https://www.instagram.com/borealis.corporations/");
    assert.equal(await page.locator("#contact-quote").getAttribute("href"), "https://borealis-corporation.onrender.com/#contacto");
    assert.equal(await page.locator("#ruta-repo-link").getAttribute("href"), "https://github.com/ghtorregrosa-maker/ruta-estelar");

    const desktop = await inspect(1440, 900);
    assert.equal(desktop.width, 1440, "desktop viewport is 1440px");
    assert.ok(desktop.documentWidth <= 1441 && desktop.bodyWidth <= 1441, "no horizontal overflow at 1440px");
    assert.equal(desktop.menuDisplay, "none", "desktop hides mobile menu button");
    assert.equal(desktop.navDisplay, "flex", "desktop navigation is visible");
    assert.equal(desktop.ships, 3, "three orbital ships render on desktop");
    assert.equal(desktop.neuralReady, true, "Render neural WebGL scene is mounted on desktop");
    assert.equal(desktop.neuralEngine, "three@0.186.1", "desktop uses the Render Three.js version");
    assert.ok(desktop.neuralCanvasWidth > 0 && desktop.neuralCanvasHeight > 0, "desktop neural canvas is sized");
    assert.deepEqual(desktop.orbitDurations, ["22s", "16s", "12s"], "desktop retains independent orbit speeds");

    await page.emulateMedia({ reducedMotion: "reduce" });
    const animationName = await page.locator("#ruta-estelar .stellar-orbit").first().evaluate(el => getComputedStyle(el).animationName);
    assert.equal(animationName, "none", "reduced motion disables orbital animation");

    assert.deepEqual(pageErrors, [], "no uncaught browser JavaScript errors");
    console.log(JSON.stringify({ result: "PASS", mobile, desktop, reducedMotion: animationName, pageErrors }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
