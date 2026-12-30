export type Plate = { items: number[]; apart: boolean };
export type Product = { id: number; price: number; available: boolean };
export const names = [
  "Nasi putih",
  "Rendang sapi",
  "Ayam goreng",
  "Ayam gulai",
  "Dendeng balado",
  "Perkedel",
  "Telur balado",
  "Ikan bakar",
  "Daun singkong",
  "Gulai nangka",
  "Sambal ijo",
  "Sambal merah",
  "Kuah rendang",
  "Kuah gulai",
  "Kerupuk",
  "Telur dadar",
];
export const stages = ["Masuk", "Disiapkan", "Siap", "Selesai", "Dibatalkan"];
export const money = (v: number) => "Rp" + v.toLocaleString("id-ID");
export const total = (p: Plate, m: Product[]) =>
  p.items.reduce((a, i) => a + m[i].price, 0);
export const empty = (): Plate => ({ items: [], apart: false });
export const describe = (p: Plate) =>
  [...new Set(p.items)]
    .map(
      (i) =>
        names[i] +
        (p.items.filter((j) => j === i).length > 1
          ? " ×" + p.items.filter((j) => j === i).length
          : ""),
    )
    .join(", ") + (p.apart ? " · Kuah dipisah" : "");
export function suggest(m: Product[], budget: number) {
  const options = [1, 2, 3, 4, 6, 7, 15]
    .flatMap((i) => [
      [0, i, 8, 10],
      [0, i, 5, 8, 10],
      [0, i, 9, 10],
    ])
    .map((items) => ({ items, apart: false }));
  return options
    .filter(
      (p) => p.items.every((i) => m[i].available) && total(p, m) <= budget,
    )
    .sort((a, b) => total(b, m) - total(a, m))[0];
}
