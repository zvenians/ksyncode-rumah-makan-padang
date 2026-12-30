import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(process.env.BASE_URL || "http://127.0.0.1:4141");
for (const [file, label] of Object.entries({
  cover: "NASI PADANG",
  menu: "MENU PADANG",
  racik: "RACIK PIRING",
})) {
  await page.evaluate((title) => {
    document.body.innerHTML = `<div style="height:630px;background:#ffcd49;text-align:center;padding-top:26px;overflow:hidden"><div class="brand" style="justify-content:center;font-size:45px;color:#a51c12"><img src="/logo.svg" alt="">ksyncode</div><h1 style="font-size:204px;letter-spacing:-.03em">${title}</h1><img src="/padang.webp" style="width:520px;margin-top:-70px;filter:drop-shadow(0 12px 13px #68210066)" alt=""></div>`;
  }, label);
  await page.evaluate(() =>
    Promise.all([
      document.fonts.ready,
      ...[...document.images].map((i) => i.decode()),
    ]),
  );
  await page.screenshot({ path: "public/" + file + ".jpg", quality: 86 });
}
await page.setViewportSize({ width: 180, height: 180 });
await page.evaluate(() => {
  document.body.innerHTML =
    '<img style="background:#ffcd49;padding:16px;width:180px;height:180px" src="/logo.svg" alt="">';
});
await page.screenshot({ path: "public/apple.png" });
await browser.close();
