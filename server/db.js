// SQLite storage (Node's built-in node:sqlite, so there are no native modules to build).
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS bookings (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  name        TEXT    NOT NULL,
  phone       TEXT    NOT NULL,
  date        TEXT    NOT NULL,
  time        TEXT    NOT NULL,
  guests      INTEGER NOT NULL,
  zone        TEXT,
  preorder    TEXT,
  status      TEXT    NOT NULL DEFAULT 'new',
  staff_note  TEXT,
  updated_at  TEXT
);
CREATE INDEX IF NOT EXISTS bookings_date ON bookings(date, time);
CREATE TABLE IF NOT EXISTS dishes (
  id          TEXT    PRIMARY KEY,
  name        TEXT    NOT NULL,
  cat         TEXT    NOT NULL,
  veg         INTEGER NOT NULL DEFAULT 0,
  price       INTEGER,
  signature   INTEGER,
  description TEXT    NOT NULL DEFAULT '',
  img         TEXT,
  img_small   TEXT,
  ingredients TEXT,
  hidden      INTEGER NOT NULL DEFAULT 0,
  sort        INTEGER NOT NULL DEFAULT 0,
  updated_at  TEXT
);
`;

export function openDb(file) {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  return db;
}

/** Read window.DATA from the site's js/data.js (a trusted file in this repo). */
export function loadSiteData(publicDir) {
  const code = fs.readFileSync(path.join(publicDir, "js", "data.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { timeout: 1000 });
  return sandbox.window.DATA;
}

/** First run only: copy the dishes from js/data.js into the database. */
export function seedDishes(db, siteData) {
  const count = db.prepare("SELECT COUNT(*) AS n FROM dishes").get().n;
  if (count > 0 || !siteData || !Array.isArray(siteData.dishes)) return 0;
  const insert = db.prepare(`INSERT INTO dishes (id, name, cat, veg, price, signature, description, img, img_small, ingredients, sort, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`);
  siteData.dishes.forEach((d, i) => {
    insert.run(d.id, d.name, d.cat, d.veg ? 1 : 0, Number.isFinite(d.price) ? d.price : null, d.signature || null,
      d.desc || "", d.img || null, d.imgSmall || null, d.ingredients ? JSON.stringify(d.ingredients) : null, i);
  });
  return siteData.dishes.length;
}

/** Database row -> the dish shape the website's js/main.js expects. */
export function rowToDish(r) {
  const d = { id: r.id, name: r.name, cat: r.cat, veg: !!r.veg, desc: r.description };
  if (r.price != null) d.price = r.price;
  if (r.signature != null) d.signature = r.signature;
  if (r.img) d.img = r.img;
  if (r.img_small) d.imgSmall = r.img_small;
  if (r.ingredients) { try { d.ingredients = JSON.parse(r.ingredients); } catch { /* ignore */ } }
  return d;
}

export function rowToAdminDish(r) {
  return { ...rowToDish(r), hidden: !!r.hidden, sort: r.sort, updatedAt: r.updated_at };
}
