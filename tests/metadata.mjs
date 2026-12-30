import assert from "node:assert/strict";
const base =
  process.env.BASE_URL || "https://ksyncode-rumah-makan-padang.vercel.app";
async function get(path) {
  const r = await fetch(base + path);
  assert.equal(r.status, 200, path);
  return r;
}
await Promise.all(
  ["/", "/racik", "/menu", "/pesanan", "/dapur"].map(async (path) => {
    const r = await get(path);
    assert.ok(
      r.headers
        .get("content-security-policy")
        .includes("frame-ancestors 'none'"),
    );
    const html = await r.text();
    assert.ok(html.includes('rel="canonical" href="' + base + path + '"'));
    assert.ok(html.includes("summary_large_image"));
    const url = html.match(/property="og:image" content="([^"]+)"/)[1];
    assert.ok(url.startsWith(base + "/"));
    const pic = await get(new URL(url).pathname);
    assert.equal(pic.headers.get("content-type"), "image/jpeg");
    const data = Buffer.from(await pic.arrayBuffer());
    const pos = data.indexOf(Buffer.from([255, 192]));
    assert.ok(pos > 0);
    assert.equal(data.readUInt16BE(pos + 5), 630);
    assert.equal(data.readUInt16BE(pos + 7), 1200);
  }),
);
await Promise.all(
  [
    "/robots.txt",
    "/sitemap.xml",
    "/apple.png",
    "/site.webmanifest",
    "/logo.svg",
    "/api/store",
  ].map(get),
);
