import { $, api, menu, refresh, note } from "./app.js";
import { describe, names, stages, money, type Plate } from "./model.js";
type Order = {
  id: string;
  created: string;
  stage: number;
  plates: Plate[];
  service: string;
  total: number;
};
type EventRow = { created: string; detail: string; actor: string };
const date = (s: string) =>
  new Date(s).toLocaleString("id-ID", { timeZone: "Asia/Makassar" });
let page = 0,
  active = true;
const panel = $("#page");
function login() {
  panel.innerHTML =
    '<form><label>Kunci staf <input required type="password" autocomplete="current-password"></label> <button class="cta">Masuk</button></form>';
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    await api({
      action: "login",
      key: $<HTMLInputElement>("form input").value,
    });
    await board();
  };
}
export function init() {
  board().catch(login);
}
async function board() {
  const { role, orders, stats, events } = await api({
    action: "board",
    active,
    page,
  });
  const admin = role === "admin";
  panel.innerHTML = `<div class="tools"><button id="reload">Perbarui</button><button id="filter">${active ? "Semua pesanan" : "Hanya aktif"}</button><button id="logout">Keluar</button></div>
 <h2>${stats.active} aktif dari ${stats.count} pesanan</h2><p>Nilai pesanan demo selesai · ${money(Number(stats.revenue))}</p>
 ${
   orders
     .slice(0, 15)
     .map(
       (o: Order, i: number) =>
         `<article class="ticket"><strong>#${o.id.slice(0, 8)} · ${date(o.created)} WITA · ${o.service} · ${stages[o.stage]}</strong>${o.plates.map((p, j) => `<p>${j + 1}. ${describe(p)}</p>`).join("")}${money(o.total)} ${o.stage < 3 ? `<button data-next="${i}">${stages[o.stage + 1]}</button> <button data-cancel="${i}">Batalkan</button>` : ""}</article>`,
     )
     .join("") || "<p>Tidak ada pesanan di halaman ini.</p>"
 }
 <button id="prev" ${!page ? "disabled" : ""}>Sebelumnya</button> ${page + 1} <button id="next" ${orders.length < 16 ? "disabled" : ""}>Berikutnya</button>
 ${
   admin
     ? `<h2>Stok dan harga</h2><input id="find" type="search" aria-label="Cari menu" placeholder="Cari menu"><button id="sold">Tandai habis</button><button id="stock">Tersedia lagi</button>
 ${menu.map((m) => `<div class="row item"><label><input type="checkbox" value="${m.id}">${names[m.id]} · ${m.available ? "Ada" : "Habis"}</label><input aria-label="Harga ${names[m.id]}" type="number" value="${m.price}" min="0" max="150000"><button data-price="${m.id}">Simpan</button></div>`).join("")}`
     : ""
 }
 <h2>Aktivitas terakhir</h2>${events.map((e: EventRow) => `<p>${date(e.created)} · ${e.actor} · ${e.detail}</p>`).join("")}`;
  if (admin)
    $("#find").oninput = () =>
      document.querySelectorAll<HTMLElement>(".item").forEach((el) => {
        el.hidden = !el.textContent
          ?.toLowerCase()
          .includes($<HTMLInputElement>("#find").value.toLowerCase());
      });
  panel.onclick = async (e) => {
    const el = (e.target as Element).closest("button");
    if (!el) return;
    const d = el.dataset;
    if (el.id === "logout") {
      await api({ action: "logout" });
      panel.onclick = null;
      login();
      return;
    }
    if (el.id === "filter") {
      active = !active;
      page = 0;
    }
    if (el.id === "prev") page--;
    if (el.id === "next") page++;
    if (d.next || d.cancel) {
      const o = orders[Number(d.next ?? d.cancel)];
      if (d.cancel && !confirm("Batalkan pesanan ini?")) return;
      await api({
        action: "stage",
        id: o.id,
        stage: d.cancel ? 4 : o.stage + 1,
      });
    }
    if (d.price || ["stock", "sold"].includes(el.id)) {
      const ids = d.price
        ? [Number(d.price)]
        : [
            ...document.querySelectorAll<HTMLInputElement>(
              ".item:not([hidden]) input:checked",
            ),
          ].map((input) => Number(input.value));
      if (!ids.length) return note("Pilih menu dulu.");
      const input = el.previousElementSibling as HTMLInputElement;
      if (d.price && (!input.value || !input.reportValidity())) return;
      await api({
        action: "edit",
        ids,
        price: d.price ? Number(input.value) : null,
        available: d.price ? menu[ids[0]].available : el.id === "stock",
      });
      note("Menu diperbarui.");
    }
    await refresh();
    await board();
  };
}
