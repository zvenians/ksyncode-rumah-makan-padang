import {
  type Plate,
  type Product,
  names,
  stages,
  money,
  total,
  empty,
  describe,
  suggest,
} from "./model.js";
export function $<T extends HTMLElement = HTMLElement>(q: string) {
  const el = document.querySelector<T>(q);
  if (!el) throw Error("Bagian halaman tidak ditemukan.");
  return el;
}
const path = location.pathname,
  dialog = $<HTMLDialogElement>("dialog");
export const rupiah = (p: Plate) => money(total(p, menu));
export let menu: Product[] = [];
function read<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem("rm." + key) || "null", (_, v) => {
        if (
          typeof v === "string" &&
          !/^(Bungkus|Makan di sini|[0-9a-f-]{36})$/.test(v)
        )
          throw Error();
        return v;
      }) ?? fallback
    );
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  localStorage.setItem("rm." + key, JSON.stringify(value));
}
let plate = read("plate", empty()),
  cart = read<Plate[]>("cart", []),
  saved = read<Plate[]>("saved", []);
type Receipt = { id: string; service: string; plates: Plate[]; total: number };
let receipts = read<Receipt[]>("history", []);
let timer = 0;
export function note(s: string) {
  $("#notice").textContent = s;
  clearTimeout(timer);
  timer = window.setTimeout(() => ($("#notice").textContent = ""), 3800);
}
export async function api(data?: object) {
  const r = await fetch(
    "/api/store",
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout(15000),
        }
      : { signal: AbortSignal.timeout(12000) },
  );
  const json = await r.json();
  if (!r.ok) throw Error(json.error || "Coba lagi sebentar.");
  return json;
}
function popup(title: string, body: string) {
  dialog.innerHTML = `<div class="row"><h2 id="title">${title}</h2><button class="circle" aria-label="Tutup" id="close">×</button></div>${body}<p role="alert"></p>`;
  $("#close").onclick = () => dialog.close();
  dialog.showModal();
}
const errors = (e: Error) => {
  const s = e.message?.length < 95 ? e.message : "Koneksi terputus. Coba lagi.";
  if (dialog.open) $("dialog [role=alert]").textContent = s;
  else note(s);
};
window.addEventListener("unhandledrejection", (e) => errors(e.reason));
const count = () => ($("#bag b").textContent = String(cart.length));
count();
$("#help").onclick = () =>
  popup(
    "Cara pesan",
    '<p>Mulai dari piring kosong. Ketuk lauk untuk menambah, atau ketuk isi piring untuk menguranginya. Maksimal 10 pilihan per piring, termasuk sambal gratis.</p><p>Tiap piring perlu satu pilihan berbayar. Mau pesan bareng? Masukkan piring satu per satu ke keranjang, sampai 20 piring.</p><p>Ini demo portofolio. Dapur menyimpan isi dan status pesanan tanpa identitas. Riwayat di perangkat ini bisa dihapus lewat Pesanan. Tidak ada pembayaran atau pengiriman.</p><a class="line" href="/racik">Racik piring</a>',
  );
function persist() {
  save("cart", cart);
  localStorage.removeItem("rm.pending");
  count();
}
const price = (i: number) => (menu[i].price ? money(menu[i].price) : "Gratis");
function basket() {
  const sum = cart.reduce((s, p) => s + total(p, menu), 0);
  popup(
    "Keranjang",
    cart.length
      ? `${cart.map((p, i) => `<section class="ticket"><strong>Piring ${i + 1} · ${rupiah(p)}</strong><p>${describe(p)}</p><button data-edit="${i}">Ubah</button> <button data-copy="${i}">Salin</button> <button data-drop="${i}">Hapus</button></section>`).join("")}<a class="line" href="/racik">Tambah piring lain</a><p><label>Penyajian <select id="serve"><option>Bungkus</option><option>Makan di sini</option></select></label></p><h3>Total ${money(sum)}</h3><p>Demo saja. Isi pesanan tersimpan di dapur tanpa pembayaran atau pengiriman.</p><button class="cta" id="send">Kirim pesanan demo</button>`
      : '<p>Keranjang masih kosong.</p><a class="cta" href="/racik">Mulai racik</a>',
  );
  if (!cart.length) return;
  $("#send").onclick = async () => {
    const btn = $<HTMLButtonElement>("#send");
    const service = $<HTMLSelectElement>("#serve").value;
    const pending = read<Receipt | null>("pending", null);
    const order = {
      service,
      id:
        pending?.service === service && pending.total === sum
          ? pending.id
          : crypto.randomUUID(),
      plates: cart,
      total: sum,
    };
    save("pending", order);
    dialog.inert = true;
    dialog.oncancel = (e) => e.preventDefault();
    btn.disabled = true;
    btn.textContent = "Mengirim…";
    try {
      await api({ ...order, action: "order" });
      save(
        "history",
        [order, ...receipts.filter((r) => r.id !== order.id)].slice(0, 30),
      );
      cart = [];
      persist();
      location.assign("/pesanan");
    } finally {
      dialog.inert = false;
      dialog.oncancel = null;
      btn.disabled = false;
      btn.textContent = "Kirim pesanan demo";
    }
  };
}
$("#bag").onclick = () =>
  menu.length ? basket() : note("Menu belum siap. Coba lagi sebentar.");
const groups = ["Semua", "Nasi", "Lauk", "Sayur", "Sambal & kuah", "Tambahan"];
const categories = [1, 2, 2, 2, 2, 5, 2, 2, 3, 3, 4, 4, 4, 4, 5, 2];
let category = 0;
function product(i: number) {
  const qty = plate.items.filter((x) => x === i).length;
  return `<div class="product"><img loading="lazy" width="72" height="66" src="/lauk/${i}.webp" alt=""><div><strong>${names[i]}</strong><small>${menu[i].available ? price(i) : "Habis"}</small></div>${qty ? `<button class="circle" data-minus="${i}" aria-label="Kurangi ${names[i]}">−</button><b>${qty}</b>` : ""}<button class="circle" data-add="${i}" aria-label="Tambah ${names[i]}" ${!menu[i].available || plate.items.length >= 10 ? "disabled" : ""}>+</button></div>`;
}
function list() {
  const term = $<HTMLInputElement>("#search").value.toLowerCase().trim();
  const found = menu.filter(
    ({ id }) =>
      (!category || categories[id] === category) &&
      (names[id] + " " + price(id)).toLowerCase().includes(term),
  );
  if ($<HTMLInputElement>("#sort").checked)
    found.sort((a, b) => a.price - b.price);
  $("#list").innerHTML =
    found.map((m) => product(m.id)).join("") ||
    "<p>Tidak ketemu. Coba kata lain atau pilih Semua.</p>";
}
function draw() {
  save("plate", plate);
  if (!path.includes("racik") && !path.includes("menu")) return;
  list();
  $("#amount").textContent = rupiah(plate);
  if (path === "/menu") return;
  const n = plate.items.length;
  $("#food").innerHTML =
    plate.items
      .map((id, k) => {
        const index = plate.items.indexOf(0),
          center = index === k || n === 1;
        const angle =
          ((k - (index >= 0 && index < k ? 1 : 0)) * Math.PI * 2) /
            (n - Number(index >= 0)) -
          0.85;
        const r = n < 4 ? 22 : 26;
        return `<button class="portion" style="left:${center ? 50 : 50 + Math.cos(angle) * r}%;top:${center ? 50 : 50 + Math.sin(angle) * r}%;width:${center ? 42 : n > 6 ? 22 : 31}%" data-remove="${k}" aria-label="Angkat ${names[id]}"><img src="/lauk/${id}.webp" alt=""></button>`;
      })
      .join("") || "<span>Masih kosong.<br>Pilih laukmu!</span>";
  const hint = plate.items.some((i) => !menu[i].available)
    ? "Lauk habis. Hapus dulu dari piring."
    : n && !total(plate, menu)
      ? "Tambahkan satu menu berbayar."
      : n === 10
        ? "Piring penuh."
        : "";
  $("#detail").textContent = [hint, describe(plate)].filter(Boolean).join(" ");
  $<HTMLButtonElement>("#addCart").disabled =
    !total(plate, menu) || plate.items.some((i) => !menu[i].available);
  $<HTMLInputElement>("#apart").checked = plate.apart;
}
function catalog() {
  const isPlate = path === "/racik";
  $("#page").innerHTML =
    `<div class="workspace">${isPlate ? `<aside><div id="food"></div><div class="tools"><button id="clear">Kosongkan</button><button id="save">Simpan</button><button id="share">Bagikan</button></div><div id="detail"></div><label><input type="checkbox" id="apart"> Pisah kuah</label><button id="addCart" class="cta">Ke keranjang <span id="amount" aria-live="polite"></span></button></aside>` : '<a class="cta" href="/racik">Lihat piring <span id="amount"></span></a>'}
<div class="catalog"><div class="row"><input type="search" id="search" placeholder="Cari lauk atau ketik gratis" aria-label="Cari menu"><label><input id="sort" type="checkbox"> Termurah</label></div><div class="tabs">${groups.map((s, i) => `<button data-cat="${i}" aria-pressed="${!i}">${s}</button>`).join("")}</div>${isPlate ? '<button class="line" id="budget">Racik sesuai anggaran</button> · <button class="line" id="favorites">Tersimpan</button>' : ""}<div id="list"></div></div></div>`;
  $("#search").oninput = list;
  $("#sort").onchange = list;
  if (isPlate) {
    const link = location.hash.slice(1);
    if (/^\d{1,2}(,\d{1,2}){0,9}(a)?$/.test(link)) {
      const items = link.replace("a", "").split(",").map(Number);
      if (items.every((i) => i < 16))
        plate = { items, apart: link.endsWith("a") };
      history.replaceState(null, "", "/racik");
    }
    $("#clear").onclick = () => {
      plate = empty();
      draw();
    };
    $("#apart").onchange = () => {
      plate.apart = !plate.apart;
      draw();
    };
    $("#save").onclick = () => {
      if (!plate.items.length) return note("Pilih lauk dulu.");
      saved = [
        structuredClone(plate),
        ...saved.filter((p) => describe(p) !== describe(plate)),
      ].slice(0, 15);
      save("saved", saved);
      note("Piring disimpan di perangkat ini.");
    };
    $("#favorites").onclick = favorites;
    $("#share").onclick = async () => {
      if (!plate.items.length) return note("Pilih lauk dulu.");
      await navigator.clipboard.writeText(
        location.origin +
          "/racik#" +
          plate.items.join(",") +
          (plate.apart ? "a" : ""),
      );
      note("Tautan piring disalin.");
    };
    $("#budget").onclick = () => {
      popup(
        "Anggaran per piring",
        '<form><label>Berapa rupiah? <input required type="number" min="1000" max="1000000" value="30000"></label><p>Nasi, lauk, dan pelengkap yang masih masuk anggaran akan menggantikan isi piring.</p><button class="cta">Susun piring</button></form>',
      );
      $("dialog form").onsubmit = (e) => {
        e.preventDefault();
        const pick = suggest(
          menu,
          Number($<HTMLInputElement>("dialog input").value),
        );
        if (!pick)
          return errors(
            Error("Belum ada kombinasi yang pas. Coba naikkan anggaran."),
          );
        plate = pick;
        draw();
        dialog.close();
      };
    };
    $("#addCart").onclick = () => {
      if (cart.length >= 20) return note("Maksimal 20 piring.");
      cart.push(plate);
      persist();
      plate = empty();
      draw();
      basket();
    };
  }
  draw();
}
function favorites() {
  popup(
    "Piring tersimpan",
    saved
      .map(
        (p, i) =>
          `<section class="ticket">${describe(p)}<br><button data-use="${i}">Pakai · ${rupiah(p)}</button> <button data-delete="${i}">Hapus</button></section>`,
      )
      .join("") || "<p>Belum ada piring yang disimpan di perangkat ini.</p>",
  );
}
function historyPage() {
  $("#page").innerHTML = receipts.length
    ? `<button class="line" id="erase">Hapus riwayat perangkat</button>` +
      receipts
        .map(
          (o, i) =>
            `<article class="ticket"><h2>#${o.id.slice(0, 8)} · <span id="status${i}">Demo</span></h2>${o.plates.map((p, j) => `<p>${j + 1}. ${describe(p)}</p>`).join("")}<strong>${o.service} · ${money(o.total)}</strong><div><button data-track="${i}">Cek status</button> <button data-repeat="${i}">Pesan lagi</button> <button data-print="${i}">Cetak / PDF</button></div></article>`,
        )
        .join("")
    : '<p>Belum ada pesanan di perangkat ini.</p><a class="cta" href="/racik">Racik piring</a>';
  if (receipts.length) {
    $("#erase").onclick = () => {
      if (confirm("Hapus riwayat di perangkat ini?")) {
        save("history", []);
        receipts = [];
        historyPage();
      }
    };
    track(0);
  }
}
async function track(i: number) {
  const data = await api({ action: "track", id: receipts[i].id });
  $("#status" + i).textContent = stages[data.stage];
}
document.addEventListener("click", (e) => {
  const btn = (e.target as Element).closest("button");
  if (!btn) return;
  const [entry] = Object.entries(btn.dataset);
  if (!entry) return;
  const [action, value] = entry,
    i = Number(value);
  switch (action) {
    case "cat":
      category = i;
      document.querySelectorAll("[data-cat]").forEach((el) => {
        el.setAttribute("aria-pressed", String(el === btn));
      });
      list();
      return;
    case "add":
      if (plate.items.length < 10) plate.items.push(i);
      else return;
      break;
    case "remove":
      plate.items.splice(i, 1);
      break;
    case "minus":
      plate.items.splice(plate.items.lastIndexOf(i), 1);
      break;
    case "use":
      plate = structuredClone(saved[i]);
      dialog.close();
      break;
    case "delete":
      saved.splice(i, 1);
      save("saved", saved);
      favorites();
      return;
    case "copy":
      if (cart.length >= 20) return errors(Error("Maksimal 20 piring."));
      cart.push(structuredClone(cart[i]));
      persist();
      basket();
      return;
    case "drop":
      cart.splice(i, 1);
      persist();
      basket();
      return;
    case "edit":
      if (plate.items.length && !confirm("Ganti racikan yang sedang dibuat?"))
        return;
      save("plate", cart.splice(i, 1)[0]);
      persist();
      location.assign("/racik");
      return;
    case "repeat":
      if (cart.length + receipts[i].plates.length > 20)
        return note("Maksimal 20 piring.");
      cart.push(...structuredClone(receipts[i].plates));
      persist();
      basket();
      return;
    case "track":
      track(i);
      return;
    case "print":
      btn.closest("article")?.classList.add("print");
      window.print();
      btn.closest("article")?.classList.remove("print");
      return;
    default:
      return;
  }
  draw();
  if (path === "/") {
    quick();
    note(names[i] + " · Total " + rupiah(plate));
  }
  if (action === "add" || action === "minus")
    document
      .querySelector<HTMLButtonElement>(`[data-${action}="${i}"]`)
      ?.focus({ preventScroll: true });
});
function quick() {
  $("#quick").innerHTML =
    [1, 2, 4, 5].map(product).join("") +
    '<a class="cta" href="/racik">Lihat piring · ' +
    rupiah(plate) +
    "</a>";
}
export async function refresh() {
  menu = await api();
}
async function start() {
  try {
    await refresh();
    if (path === "/") quick();
    else if (path === "/pesanan") historyPage();
    else if (path === "/dapur") (await import("./dapur.js")).init();
    else catalog();
  } catch {
    const el = $("#page,#quick");
    el.innerHTML =
      '<p>Menu belum bisa dibuka.</p><button class="line">Coba lagi</button>';
    $("#page button,#quick button").onclick = start;
  }
}
start();
