import { neon } from "@neondatabase/serverless";
import { createHmac, timingSafeEqual } from "node:crypto";
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const validId = (id) => typeof id === "string" && uuid.test(id);
const item = (i) => Number.isInteger(i) && i >= 0 && i < 16;
const key = (role) =>
  role === "admin" ? process.env.ADMIN_KEY : process.env.KITCHEN_KEY;
const sign = (value, role = "admin") =>
  createHmac("sha256", key(role)).update(value).digest("hex");
const equal = (a, b) =>
  typeof a === "string" &&
  Buffer.byteLength(a) === Buffer.byteLength(b) &&
  timingSafeEqual(Buffer.from(a), Buffer.from(b));
function session(req) {
  const [role, time, signature] = (
    req.headers.cookie?.match(/(?:^|; )__Host-rm=([^;]+)/)?.[1] || ""
  ).split(".");
  if (
    ["admin", "kitchen"].includes(role) &&
    Number(time) > Date.now() &&
    equal(signature, sign(role + time, role))
  )
    return role;
}
export default async function store(req, res) {
  res.setHeader("Cache-Control", "private,no-store");
  const fail = (code, error) => res.status(code).json({ error });
  const send = (data) => res.status(200).json(data);
  try {
    const sql = neon(process.env.DATABASE_URL, {
      fetchOptions: { signal: AbortSignal.timeout(9000) },
    });
    if (req.method === "GET")
      return send(await sql`select * from menu order by id`);
    if (
      req.method !== "POST" ||
      req.headers.origin !== "https://" + req.headers.host ||
      req.headers["content-type"] !== "application/json"
    )
      return fail(403, "Buka ulang dari situs ksyncode.");
    if (Number(req.headers["content-length"]) > 8192)
      return fail(413, "Pesanan terlalu panjang.");
    const b = req.body;
    if (!b || typeof b !== "object" || JSON.stringify(b).length > 8192)
      return fail(400, "Data tidak sesuai.");
    const { action, id, plates, service } = b;
    const role = session(req);
    const ip =
      req.headers["x-vercel-forwarded-for"] ||
      req.headers["x-real-ip"] ||
      req.socket.remoteAddress;
    const bucket = sign(
      ip +
        ":" +
        Math.floor(Date.now() / 60000) +
        ":" +
        (action === "login" ? "auth" : "app"),
    );
    const [{ hits }] =
      await sql`insert into limits values(${bucket},1,now()+interval '2 min') on conflict(bucket) do update set hits=limits.hits+1 returning hits`;
    if (hits > (action === "login" ? 6 : 60))
      return fail(429, "Tunggu satu menit, lalu coba lagi.");
    if (hits === 1) await sql`delete from limits where expires<now()`;
    if (action === "login") {
      const user = ["admin", "kitchen"].find(
        (r) => key(r)?.length >= 32 && equal(b.key, key(r)),
      );
      if (!user) return fail(401, "Kunci akses tidak cocok.");
      const time = String(Date.now() + 14400000);
      await sql`insert into events(actor,detail) values(${user},'Masuk')`;
      res.setHeader(
        "Set-Cookie",
        `__Host-rm=${user}.${time}.${sign(user + time, user)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=14400`,
      );
      return send({ role: user });
    }
    if (action === "logout") {
      res.setHeader(
        "Set-Cookie",
        "__Host-rm=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0",
      );
      return send({});
    }
    if (action === "track" && validId(id)) {
      const [order] =
        await sql`select stage,total from orders where id=${id}::uuid`;
      return order ? send(order) : fail(404, "Pesanan tidak ditemukan.");
    }
    if (action === "order") {
      if (
        !validId(id) ||
        !["Bungkus", "Makan di sini"].includes(service) ||
        !Array.isArray(plates) ||
        !plates.length ||
        !Number.isSafeInteger(b.total) ||
        b.total < 1 ||
        b.total > 30000000 ||
        plates.length > 20 ||
        plates.some(
          (p) =>
            !Array.isArray(p?.items) ||
            p.items.length > 10 ||
            !p.items.length ||
            !p.items.every(item) ||
            typeof p.apart !== "boolean" ||
            Object.keys(p).length !== 2,
        )
      )
        return fail(400, "Periksa lagi isi piring.");
      const ids = plates.flatMap((p) => p.items);
      const [row] =
        await sql`with lines as (select m.id,m.price,m.available from unnest(${ids}::int[]) x join menu m on m.id=x for share of m),
 receipt as (select sum(price) as total, bool_and(available) as ok from lines)
 insert into orders(id,plates,total,service) select ${id},${JSON.stringify(plates)}::jsonb,total,${service} from receipt where ok and total=${b.total} and total>0 and not exists (select 1 from jsonb_array_elements(${JSON.stringify(plates)}::jsonb) p where not exists (select 1 from jsonb_array_elements_text(p->'items') i join lines l on l.id=i::int where l.price>0)) on conflict do nothing returning total`;
      if (row) return send(row);
      const [prior] =
        await sql`select total from orders where id=${id} and service=${service} and plates=${JSON.stringify(plates)}::jsonb and total=${b.total}`;
      return prior
        ? send(prior)
        : fail(409, "Harga atau stok berubah. Muat ulang dan cek piringmu.");
    }
    if (!role) return fail(401, "Masuk dulu untuk membuka dapur.");
    if (action === "board") {
      const offset =
        Number.isInteger(b.page) && b.page >= 0 && b.page < 10000
          ? b.page * 15
          : 0;
      const [orders, stats, events] = await sql.transaction([
        sql`select * from orders where (${b.active === true}=false or stage<3) order by created desc limit 16 offset ${offset}`,
        sql`select count(*) as count, count(*) filter(where stage<3) as active, coalesce(sum(total) filter(where stage=3),0) as revenue from orders`,
        sql`select * from events order by created desc limit 15`,
      ]);
      return send({ role, orders, stats: stats[0], events });
    }
    if (action === "stage" && validId(id) && [1, 2, 3, 4].includes(b.stage)) {
      const rows =
        await sql`with changed as (update orders set stage=${b.stage} where id=${id} and stage<3 and (stage=${b.stage - 1} or ${b.stage}=4) returning id) insert into events(actor,detail) select ${role},${id.slice(0, 8) + " → " + b.stage} from changed returning actor`;
      return rows.length
        ? send({})
        : fail(409, "Status berubah. Perbarui antrean.");
    }
    if (
      action === "edit" &&
      role === "admin" &&
      Array.isArray(b.ids) &&
      b.ids.length &&
      b.ids.every(item) &&
      typeof b.available === "boolean" &&
      (b.price === null ||
        (b.ids.length === 1 &&
          Number.isInteger(b.price) &&
          b.price >= 0 &&
          b.price <= 150000))
    ) {
      await sql.transaction([
        sql`update menu set price=coalesce(${b.price}::int,price),available=${b.available} where id=any(${b.ids}::int[])`,
        sql`insert into events(actor,detail) values('admin',${"Menu " + b.ids.join(", ") + " · " + (b.price ?? "harga tetap") + " · " + (b.available ? "ada" : "habis")})`,
      ]);
      return send({});
    }
    return fail(403, "Akses tidak tersedia.");
  } catch {
    return fail(503, "Dapur belum terhubung. Coba lagi sebentar.");
  }
}
