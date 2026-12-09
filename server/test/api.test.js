// Run with:  cd server && npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { openDb } from "../db.js";
import { createApp, validateBooking } from "../app.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(here, "..", "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bq-test-"));
const PASSWORD = "correct-horse-battery";
let server, base, db, cookie = "";

function nextDayAt(hhmm) {
  const d = new Date(); d.setDate(d.getDate() + 1);
  return { date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, time: hhmm };
}
async function call(method, url, body, headers = {}) {
  const opts = { method, headers: { ...headers } };
  if (cookie) opts.headers.cookie = cookie;
  if (body !== undefined) { opts.headers["content-type"] = "application/json"; opts.body = JSON.stringify(body); }
  const r = await fetch(base + url, opts);
  const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
  let j = null; try { j = await r.json(); } catch { /* not json */ }
  return { status: r.status, j };
}

before(async () => {
  db = openDb(path.join(tmp, "test.db"));
  const app = createApp({ db, publicDir, uploadDir: path.join(tmp, "uploads"), adminPassword: PASSWORD, sessionSecret: "x".repeat(40), logger: { log() {}, error() {} } });
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((r) => server.close(r));
  db.close();
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* Windows may hold the file briefly */ }
});

test("serves the website but not the server code", async () => {
  assert.equal((await fetch(base + "/")).status, 200);
  assert.equal((await fetch(base + "/js/main.js")).status, 200);
  assert.equal((await fetch(base + "/server/app.js")).status, 404);
  assert.equal((await fetch(base + "/data/barbequeen.db")).status, 404);
});

test("live menu script contains the seeded dishes", async () => {
  const js = await (await fetch(base + "/js/data-live.js")).text();
  assert.match(js, /Double Marinated Grill Chicken/);
});

test("booking validation rejects bad input", () => {
  const data = { hours: [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, open: "12:00", close: "23:00" })), lastSeating: 60, booking: { zones: [{ id: "family" }] } };
  const ok = validateBooking({ name: "Asha", phone: "+91 98765 43210", guests: 4, zone: "family", ...nextDayAt("19:30") }, data);
  assert.ok(ok.value, JSON.stringify(ok.errors));
  assert.equal(ok.value.phone, "9876543210");
  assert.ok(validateBooking({ name: "A", phone: "123", guests: 0, date: "x", time: "y" }, data).errors.length >= 3);
  assert.ok(validateBooking({ name: "Asha", phone: "9876543210", guests: 2, ...nextDayAt("23:30") }, data).errors);
  assert.ok(validateBooking({ name: "Asha", phone: "9876543210", guests: 2, zone: "rooftop", ...nextDayAt("19:00") }, data).errors);
});

test("a guest can book, and staff can see and confirm it", async () => {
  const b = await call("POST", "/api/bookings", { name: "Test Guest", phone: "9876543210", guests: 3, zone: "family", preorder: ["Chicken 65"], ...nextDayAt("19:30") });
  assert.equal(b.status, 201, JSON.stringify(b.j));
  assert.ok(b.j.id > 0);

  assert.equal((await call("GET", "/api/admin/bookings")).status, 401);
  assert.equal((await call("POST", "/api/admin/login", { password: "wrong-password" })).status, 401);
  assert.equal((await call("POST", "/api/admin/login", { password: PASSWORD })).status, 200);

  const list = await call("GET", "/api/admin/bookings?view=upcoming");
  const mine = list.j.bookings.find((x) => x.id === b.j.id);
  assert.ok(mine); assert.deepEqual(mine.preorder, ["Chicken 65"]);
  assert.equal((await call("PATCH", `/api/admin/bookings/${b.j.id}`, { status: "confirmed", staffNote: "Window table" })).status, 200);
  assert.equal((await call("PATCH", `/api/admin/bookings/${b.j.id}`, { status: "bogus" })).status, 400);
});

test("staff can set a price and hide a dish; the site menu follows", async () => {
  assert.equal((await call("POST", "/api/admin/login", { password: PASSWORD })).status, 200);
  assert.equal((await call("PUT", "/api/admin/dishes/chicken65", { price: 240 })).status, 200);
  assert.equal((await call("PUT", "/api/admin/dishes/friedrice", { hidden: true })).status, 200);
  assert.equal((await call("PUT", "/api/admin/dishes/chicken65", { price: -5 })).status, 400);
  assert.equal((await call("PUT", "/api/admin/dishes/chicken65", { img: "../../etc/passwd" })).status, 400);
  const js = await (await fetch(base + "/js/data-live.js")).text();
  assert.match(js, /"id":"chicken65"[^}]*"price":240/);
  assert.doesNotMatch(js, /Veg Fried Rice/);
  const created = await call("POST", "/api/admin/dishes", { name: "Paneer Tikka", cat: "grill", price: 220, veg: true });
  assert.equal(created.status, 201); assert.equal(created.j.dish.id, "paneer-tikka");
  assert.equal((await call("DELETE", "/api/admin/dishes/paneer-tikka")).status, 200);
});

test("uploads accept real images only", async () => {
  assert.equal((await call("POST", "/api/admin/login", { password: PASSWORD })).status, 200);
  const fake = new FormData(); fake.append("photo", new Blob(["<?php echo 1;"], { type: "image/jpeg" }), "x.jpg");
  assert.equal((await fetch(base + "/api/admin/upload", { method: "POST", body: fake, headers: { cookie } })).status, 400);
  const jpg = fs.readFileSync(path.join(publicDir, "assets", "dishes", "chicken65-s.jpg"));
  const real = new FormData(); real.append("photo", new Blob([jpg], { type: "image/jpeg" }), "c.jpg");
  const r = await fetch(base + "/api/admin/upload", { method: "POST", body: real, headers: { cookie } });
  assert.equal(r.status, 201);
  const { path: p } = await r.json();
  assert.equal((await fetch(`${base}/${p}`)).status, 200);
});
