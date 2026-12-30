import test from "node:test";
import assert from "node:assert/strict";
import { total, suggest, empty, describe } from "../dist/model.js";
const menu = [
  6000, 22000, 17000, 18000, 23000, 5000, 7000, 18000, 0, 4000, 0, 0, 0, 0,
  3000, 8000,
].map((price, id) => ({ price, id, available: true }));
test("Piring kosong", () => assert.equal(total(empty(), menu), 0));
test("Ayam, sambal, kuah dan perkedel", () =>
  assert.equal(total({ items: [2, 10, 12, 5] }, menu), 22000));
test("Porsi ganda", () =>
  assert.equal(
    describe({ items: [2, 2], apart: true }),
    "Ayam goreng ×2 · Kuah dipisah",
  ));
test("Anggaran terlalu kecil", () =>
  assert.equal(suggest(menu, 3000), undefined));
test("Stok dan batas harga", () => {
  const copy = structuredClone(menu);
  copy[1].available = false;
  const p = suggest(copy, 28000);
  assert.ok(!p.items.includes(1) && total(p, copy) <= 28000);
});
