const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const url = process.env.PAGES_URL || "https://ghtorregrosa-maker.github.io/borealis-corporations/";

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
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
    await page.waitForFunction(() => !!document.querySelector("#stellar-flyby-layer .stellar-flyby-ship"), null, { timeout: 15000 });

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
          flybyLayerExists: !!$("#stellar-flyby-layer"),
          flybyShips: document.querySelectorAll("#stellar-flyby-layer .stellar-flyby-ship").length,
          flybyPointerEvents: $("#stellar-flyby-layer") ? getComputedStyle($("#stellar-flyby-layer")).pointerEvents : null,
          flybyLayerZ: $("#stellar-flyby-layer") ? Number(getComputedStyle($("#stellar-flyby-layer")).zIndex) : null,
          foregroundZ: Number(getComputedStyle($(".hero-layout")).zIndex),
          headerZ: Number(getComputedStyle($(".header")).zIndex),
          flybyAnimations: $("#stellar-flyby-layer")?.querySelector(".stellar-flyby-ship")?.getAnimations().length || 0,
          neuralHosts: document.querySelectorAll("[data-neural-network]").length,
          neuralOutsideHero: document.querySelectorAll("main > section:not(.hero) [data-neural-network], footer [data-neural-network]").length,
          stellarStageDisplay: getComputedStyle($("#ruta-estelar .stellar-stage")).display,
          weapons: document.querySelectorAll("#ruta-estelar .stellar-detail").length,
          neuralReady: $("#neural-canvas")?.dataset.neuralReady === "true",
          neuralEngine: $("#neural-canvas")?.dataset.neuralEngine || null,
          neuralCanvasWidth: $("#neural-canvas canvas")?.width || 0,
          neuralCanvasHeight: $("#neural-canvas canvas")?.height || 0,
          neuralServices: document.querySelectorAll(".neural-service").length,
          shipSvgPaths: document.querySelectorAll("#ruta-estelar .ship svg path").length,
          sceneryExists: !!$("#stellar-scenery"),
          sceneryVisible: $("#stellar-scenery")?.classList.contains("is-visible") || false,
          sceneryIndex: $("#stellar-scenery")?.dataset.sceneIndex || null,
          sceneryPointerEvents: $("#stellar-scenery") ? getComputedStyle($("#stellar-scenery")).pointerEvents : null,
          sceneryZ: $("#stellar-scenery") ? Number(getComputedStyle($("#stellar-scenery")).zIndex) : null,
          sectionZ: Number(getComputedStyle($("#servicios")).zIndex),
          sceneryFrames: document.querySelectorAll("#stellar-scenery [data-scenery-frame]").length,
          sceneryPlanet: $("#stellar-scenery .stellar-scenery__frame.is-active .stellar-scenery__planet")?.getAttribute("src") || null,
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
    assert.equal(mobile.flybyLayerExists, true, "global ship flyby layer exists on mobile");
    assert.ok(mobile.flybyShips >= 1 && mobile.flybyAnimations >= 1, "a ship is moving through the mobile viewport");
    assert.equal(mobile.flybyPointerEvents, "none", "ships cannot block mobile interactions");
    assert.ok(mobile.flybyLayerZ < mobile.foregroundZ && mobile.headerZ > mobile.flybyLayerZ, "ships pass behind page text and navigation");
    assert.equal(mobile.neuralHosts, 1, "only one neural network is mounted");
    assert.equal(mobile.neuralOutsideHero, 0, "no neural network is rendered at the bottom of the page");
    assert.equal(mobile.stellarStageDisplay, "none", "the static orbital chamber is removed from the visible page");
    assert.equal(mobile.weapons, 3, "three Ruta Estelar weapon cards render on mobile");
    assert.equal(mobile.neuralReady, true, "Render neural WebGL scene is mounted on mobile");
    assert.equal(mobile.neuralEngine, "three@0.186.1", "exact Render Three.js version is used");
    assert.ok(mobile.neuralCanvasWidth > 0 && mobile.neuralCanvasHeight > 0, "mobile neural canvas is sized");
    assert.equal(mobile.neuralServices, 6, "six capability panels render on mobile");
    assert.ok(mobile.shipSvgPaths >= 12, "spacecraft contain detailed vector silhouettes");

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

    await page.locator("#servicios").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const layer = document.querySelector("#stellar-scenery");
      return layer?.classList.contains("is-visible") && layer.dataset.sceneIndex === "0";
    }, null, { timeout: 10000 });
    const firstScenery = await page.locator("#stellar-scenery .stellar-scenery__frame.is-active .stellar-scenery__planet").getAttribute("src");
    const sceneryLayer = await page.locator("#stellar-scenery").evaluate(el => ({
      pointerEvents: getComputedStyle(el).pointerEvents,
      zIndex: Number(getComputedStyle(el).zIndex),
      sectionZ: Number(getComputedStyle(document.querySelector("#servicios")).zIndex),
      frameCount: el.querySelectorAll("[data-scenery-frame]").length
    }));
    assert.equal(sceneryLayer.pointerEvents, "none", "scenery never blocks page interactions");
    assert.ok(sceneryLayer.zIndex < sceneryLayer.sectionZ, "scenery stays behind the page sections");
    assert.equal(sceneryLayer.frameCount, 2, "scenery crossfades between two reusable frames");

    await page.locator("#ruta-estelar").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector("#stellar-scenery")?.dataset.sceneIndex === "5", null, { timeout: 10000 });
    const finalScenery = await page.locator("#stellar-scenery .stellar-scenery__frame.is-active .stellar-scenery__planet").getAttribute("src");
    assert.notEqual(firstScenery, finalScenery, "the planet changes as the visitor reaches Ruta Estelar");
    assert.ok(finalScenery.endsWith("planet-06.png"), "the final visible scene uses the sixth planet from the kit");

    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => !document.querySelector("#stellar-scenery")?.classList.contains("is-visible"), null, { timeout: 5000 });


    const desktop = await inspect(1440, 900);
    assert.equal(desktop.width, 1440, "desktop viewport is 1440px");
    assert.ok(desktop.documentWidth <= 1441 && desktop.bodyWidth <= 1441, "no horizontal overflow at 1440px");
    assert.equal(desktop.menuDisplay, "none", "desktop hides mobile menu button");
    assert.equal(desktop.navDisplay, "flex", "desktop navigation is visible");
    assert.equal(desktop.flybyLayerExists, true, "global ship flyby layer exists on desktop");
    assert.equal(desktop.flybyPointerEvents, "none", "ships cannot block desktop interactions");
    assert.ok(desktop.flybyLayerZ < desktop.foregroundZ && desktop.headerZ > desktop.flybyLayerZ, "desktop foreground stays above ships");
    assert.equal(desktop.neuralHosts, 1, "desktop has exactly one neural network");
    assert.equal(desktop.neuralOutsideHero, 0, "desktop has no bottom neural network");
    assert.equal(desktop.stellarStageDisplay, "none", "orbital chamber remains hidden on desktop");
    assert.equal(desktop.neuralReady, true, "Render neural WebGL scene is mounted on desktop");
    assert.equal(desktop.neuralEngine, "three@0.186.1", "desktop uses the Render Three.js version");
    assert.ok(desktop.neuralCanvasWidth > 0 && desktop.neuralCanvasHeight > 0, "desktop neural canvas is sized");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);
    const reducedMotionLayerCount = await page.locator("#stellar-flyby-layer").count();
    assert.equal(reducedMotionLayerCount, 0, "reduced motion disables all moving spacecraft");

    assert.deepEqual(pageErrors, [], "no uncaught browser JavaScript errors");
    console.log(JSON.stringify({ result: "PASS", mobile, desktop, reducedMotionLayerCount, pageErrors }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});