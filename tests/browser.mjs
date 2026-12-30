import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const p = await b.newPage({
    baseURL: process.env.BASE_URL || "http://127.0.0.1:4141",
  });
  p.setDefaultTimeout(6500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const route of ["/", "/racik", "/menu", "/pesanan", "/dapur"]) {
    await p.goto(route);
    await p.waitForLoadState("networkidle");
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await p.setViewportSize({
        width,
        height: width < 700 ? 844 : Math.min(1000, Math.round(width * 0.64)),
      });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route + width,
      );
      if ([390, 1440].includes(width) && route === "/")
        await p.screenshot({
          path: width === 390 ? "docs/mobile.png" : "docs/desktop.png",
        });
    }
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("/racik");
  for (const n of [0, 2, 10, 12, 5]) await p.click('[data-add="' + n + '"]');
  assert.equal(await p.innerText("#amount"), "Rp28.000");
  await p.check("#apart");
  await p.click("#save");
  await p.reload();
  await p.waitForSelector(".portion");
  assert.equal(await p.locator(".portion").count(), 5);
  await p.screenshot({ path: "docs/piring.png" });
  await p.click("#addCart");
  await p.click("[data-copy]");
  assert.match(await p.innerText("dialog"), /Rp56.000/);
  await p.click("[data-drop]");
  await p.click("#close");
  await p.click("#budget");
  await p.click("form button");
  assert.ok((await p.locator(".portion").count()) > 0);
  await p.click("#clear");
  await p.click("#favorites");
  await p.click("[data-use]");
  assert.equal(await p.innerText("#amount"), "Rp28.000");
  await p.fill("#search", "gratis");
  assert.equal(await p.locator(".product").count(), 5);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
