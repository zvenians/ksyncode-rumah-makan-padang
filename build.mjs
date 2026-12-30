import { cpSync, writeFileSync, copyFileSync } from "node:fs";
cpSync("public", "dist", { recursive: true });
for (const [family, weight] of [
  ["anton", "400"],
  ["caveat", "700"],
  ["dm-sans", "wght"],
]) {
  const base =
    "node_modules/@fontsource" +
    (family === "dm-sans" ? "-variable" : "") +
    "/" +
    family;
  copyFileSync(
    base + "/files/" + family + "-latin-" + weight + "-normal.woff2",
    "dist/" + family + ".woff2",
  );
  copyFileSync(base + "/LICENSE", "dist/" + family + "-license.txt");
}
const base =
  process.env.SITE_URL || "https://ksyncode-rumah-makan-padang.vercel.app";
const pages = {
  "": "Rumah Makan Padang",
  racik: "Racik piring",
  menu: "Daftar menu",
  pesanan: "Pesanan saya",
  dapur: "Dapur",
};
const desc =
  "Pilih nasi, lauk, sambal dan kuah khas Padang. Lihat isi piring dan hitung harga per bungkus di simulasi ksyncode.";
const home = `<section class="hero">
<div class="kicker"><span></span>Rumah Makan Minang<span></span></div>
<h1>NASI PADANG</h1>
<div class="spread">
<div class="note left">Sambal ijo<svg viewBox="0 0 120 65"><path d="M4 6 Q34 70 114 45 M97 34L114 45 101 61"/></svg></div>
<picture><source media="(max-width: 900px)" srcset="/kecil.webp"><img class="mainplate" src="/padang.webp" width="960" height="960" alt="Nasi Padang dengan rendang, ayam goreng, gulai nangka dan sambal ijo" fetchpriority="high"></picture>
<div class="note right">Rendang sapi<svg viewBox="0 0 120 65"><path d="M116 6Q98 57 7 45M24 33L7 45 23 60"/></svg></div>
</div>
<div class="intro"><strong>Piringmu, pilihanmu.</strong><p>Ayam goreng atau rendang? Ambil dua-duanya juga boleh.</p></div>
<a class="cta" href="/racik">Racik piringmu <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M3 16H28M17 5L28 16 17 27"/></svg></a>
</section>
<div class="band"><span>Rendang sapi</span><span>Sambal ijo</span><span>Gulai nangka</span><span>Dendeng balado</span><span>Telur dadar</span><span>Ayam goreng</span></div>
<section class="wrap"><h2>Lagi ingin apa?</h2><div id="quick"></div><a class="line" href="/menu">Lihat semua menu</a></section>`;
for (const [path, label] of Object.entries(pages)) {
  const url = base + "/" + path,
    title = label + " | ksyncode",
    privatePage = ["pesanan", "dapur"].includes(path);
  const img =
    base + "/" + (["menu", "racik"].includes(path) ? path : "cover") + ".jpg";
  writeFileSync(
    "dist/" + (path || "index") + ".html",
    `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}">${privatePage ? '<meta name="robots" content="noindex,nofollow">' : ""}
<meta property="og:title" content="${title}"><meta property="og:site_name" content="ksyncode"><meta property="og:url" content="${url}"><meta property="og:locale" content="id_ID"><meta property="og:type" content="website"><meta property="og:description" content="${desc}"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Sepiring nasi Padang ksyncode"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${img}"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}">
<link rel="icon" href="/logo.svg"><link rel="apple-touch-icon" href="/apple.png"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="#ffcd49"><link rel="preload" as="font" href="/anton.woff2" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css">
<link rel="modulepreload" href="/model.js"><link rel="preload" href="/dm-sans.woff2" as="font" crossorigin><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "ksyncode", url: base, description: desc, inLanguage: "id" })}</script><script type="module" src="/app.js"></script></head>
<body class="${path || "home"}"><header><a class="brand" href="/"><img width="49" height="41" src="/logo.svg" alt="">ksyncode</a><nav>${Object.entries(
      {
        "": "Beranda",
        menu: "Menu",
        racik: "Racik piring",
        pesanan: "Pesanan",
      },
    )
      .map(
        ([k, t]) =>
          `<a href="/${k}" ${path === k ? 'aria-current="page"' : ""}>${t}</a>`,
      )
      .join(
        "",
      )}</nav><button id="bag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16l1 14H3zM8 10V6a4 4 0 018 0v4"/></svg>Keranjang <b>0</b></button></header>
<main>${path ? `<section class="wrap"><h1>${label}</h1><div id="page">Menyiapkan menu…</div></section>` : home}</main>
<footer><a href="/">ksyncode</a><span>Simulasi rumah makan Padang</span><button id="help">Cara pesan</button><a href="/dapur">Dapur</a></footer><dialog aria-labelledby="title"></dialog><div role="status" id="notice"></div></body></html>`,
  );
}
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nDisallow: /api/\nSitemap: " + base + "/sitemap.xml",
);
writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["", "racik", "menu"]
      .map((p) => "<url><loc>" + base + "/" + p + "</loc></url>")
      .join("") +
    "</urlset>",
);
