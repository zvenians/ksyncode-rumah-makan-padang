import test from "node:test";
import assert from "node:assert/strict";
import store from "../api/store.js";
process.env.DATABASE_URL = "postgresql://test:local@localhost.invalid/test";
function response() {
  return {
    setHeader() {},
    status(n) {
      this.code = n;
      return this;
    },
    json(body) {
      this.body = body;
    },
  };
}
const headers = {
  host: "localhost",
  origin: "https://localhost",
  "content-type": "application/json",
};
for (const [name, overrides, code] of [
  ["Origin berbeda", { origin: "https://other.invalid" }, 403],
  ["Tanpa origin", { origin: undefined }, 403],
  ["Tipe salah", { "content-type": "text/plain" }, 403],
  ["Ukuran melebihi batas", { "content-length": "8200" }, 413],
]) {
  test(name, async () => {
    const res = response();
    await store(
      { method: "POST", headers: { ...headers, ...overrides }, body: {} },
      res,
    );
    assert.equal(res.code, code);
  });
}
