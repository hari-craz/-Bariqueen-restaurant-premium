// Barbequeen backend: serves the website, takes bookings, and runs the staff admin.
import express from "express";
import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { seedDishes, loadSiteData, rowToDish, rowToAdminDish } from "./db.js";

const STATUSES = ["new", "confirmed", "seated", "cancelled", "no-show"];
const SESSION_HOURS = 12;

/* ---------- small helpers ---------- */
function rateLimiter(limit, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(), key = req.ip || "?";
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= limit) {
      res.set("Retry-After", String(Math.ceil(windowMs / 1000)));
      return res.status(429).json({ error: "Too many requests. Please try again later." });
    }
    list.push(now); hits.set(key, list);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
    next();
  };
}
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
function localISODate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function normalizePhone(v) {
  const digits = String(v || "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
function slugify(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40); }

/* ---------- validation ---------- */
export function validateBooking(body, siteData, now = new Date()) {
  const errors = [];
  const name = str(body.name, 80);
  if (name.length < 2) errors.push("Please give your name.");
  const phone = normalizePhone(body.phone);
  if (!phone) errors.push("Please give a 10-digit mobile number.");
  const date = str(body.date, 10);
  const time = str(body.time, 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push("Please pick a date.");
  if (!/^\d{2}:\d{2}$/.test(time)) errors.push("Please pick a time.");
  const guests = Number(body.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > 50) errors.push("Guests must be between 1 and 50.");
  const zones = (siteData?.booking?.zones || []).map((z) => z.id);
  const zone = body.zone == null || body.zone === "" ? null : str(body.zone, 40);
  if (zone && zones.length && !zones.includes(zone)) errors.push("Unknown seating area.");
  let preorder = null;
  if (body.preorder != null) {
    if (!Array.isArray(body.preorder) || body.preorder.length > 40) errors.push("Pre-order is too long.");
    else preorder = body.preorder.map((x) => str(x, 80)).filter(Boolean);
  }

  if (!errors.length) {
    const today = localISODate(now);
    const max = new Date(now); max.setDate(max.getDate() + 60);
    if (date < today) errors.push("That date has passed.");
    else if (date > localISODate(max)) errors.push("Bookings open up to 60 days ahead.");
    else {
      const [y, m, d] = date.split("-").map(Number);
      const day = new Date(y, m - 1, d).getDay();
      const hours = (siteData?.hours || []).find((h) => h.day === day);
      const last = siteData?.lastSeating ?? 60;
      if (!hours || hours.closed) errors.push("We're closed that day.");
      else {
        const t = toMin(time);
        if (t < toMin(hours.open) || t > toMin(hours.close) - last) errors.push(`Please pick a time between ${hours.open} and the last seating.`);
        else if (date === today && t < now.getHours() * 60 + now.getMinutes() + 15) errors.push("That time has passed. Please pick a later slot.");
      }
    }
  }
  return errors.length ? { errors } : { value: { name, phone, date, time, guests, zone, preorder } };
}

function validateDish(body, { partial = false } = {}) {
  const errors = [], v = {};
  if (!partial || body.name !== undefined) { v.name = str(body.name, 80); if (v.name.length < 2) errors.push("Name is required."); }
  if (!partial || body.cat !== undefined) { v.cat = str(body.cat, 30); if (!v.cat) errors.push("Category is required."); }
  if (body.veg !== undefined) v.veg = body.veg ? 1 : 0;
  if (body.price !== undefined) {
    if (body.price === null || body.price === "") v.price = null;
    else { const p = Number(body.price); if (!Number.isInteger(p) || p < 0 || p > 100000) errors.push("Price must be a whole number of rupees."); else v.price = p; }
  }
  if (body.signature !== undefined) {
    if (body.signature === null || body.signature === "") v.signature = null;
    else { const s = Number(body.signature); if (!Number.isInteger(s) || s < 1 || s > 8) errors.push("Signature slot must be 1–8."); else v.signature = s; }
  }
  if (body.desc !== undefined) v.description = str(body.desc, 400);
  for (const [k, col] of [["img", "img"], ["imgSmall", "img_small"]]) {
    if (body[k] !== undefined) {
      const p = body[k] ? str(body[k], 200) : null;
      if (p && !/^(assets\/dishes|uploads)\/[\w.-]+\.(jpe?g|png|webp)$/i.test(p)) errors.push("Photo path is not allowed.");
      v[col] = p;
    }
  }
  if (body.hidden !== undefined) v.hidden = body.hidden ? 1 : 0;
  if (body.sort !== undefined) { const s = Number(body.sort); if (Number.isInteger(s)) v.sort = s; }
  if (body.ingredients !== undefined) {
    v.ingredients = Array.isArray(body.ingredients) ? JSON.stringify(body.ingredients.map((x) => str(x, 20)).filter(Boolean).slice(0, 6)) : null;
  }
  return errors.length ? { errors } : { value: v };
}

/* ---------- app ---------- */
export function createApp({ db, publicDir, uploadDir, adminPassword, sessionSecret, logger = console }) {
  if (!adminPassword || adminPassword.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
  if (!sessionSecret || sessionSecret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  fs.mkdirSync(uploadDir, { recursive: true });

  const siteData = loadSiteData(publicDir);
  const seeded = seedDishes(db, siteData);
  if (seeded) logger.log(`Seeded ${seeded} dishes from js/data.js`);

  const pwSalt = crypto.randomBytes(16);
  const pwHash = crypto.scryptSync(adminPassword, pwSalt, 32);

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1); // behind one reverse proxy (Nginx Proxy Manager, Traefik, Caddy…)

  app.use((req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "SAMEORIGIN",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'"
    });
    next();
  });
  app.use(express.json({ limit: "32kb" }));

  /* ---- sessions: signed, httpOnly cookie ---- */
  const sign = (payload) => crypto.createHmac("sha256", sessionSecret).update(payload).digest("base64url");
  function makeToken() { const exp = Date.now() + SESSION_HOURS * 3600e3; const p = `${exp}.${crypto.randomBytes(8).toString("hex")}`; return `${p}.${sign(p)}`; }
  function validToken(t) {
    if (!t) return false;
    const i = t.lastIndexOf("."); if (i < 0) return false;
    const p = t.slice(0, i), sig = Buffer.from(t.slice(i + 1)), good = Buffer.from(sign(p));
    if (sig.length !== good.length || !crypto.timingSafeEqual(sig, good)) return false;
    return Number(p.split(".")[0]) > Date.now();
  }
  function readCookie(req, name) {
    const m = (req.headers.cookie || "").split(/;\s*/).find((c) => c.startsWith(name + "="));
    return m ? decodeURIComponent(m.slice(name.length + 1)) : null;
  }
  function setSession(req, res, token, maxAgeSec) {
    const secure = req.secure ? "; Secure" : "";
    res.set("Set-Cookie", `bq_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}${secure}`);
  }
  function requireAdmin(req, res, next) {
    if (!validToken(readCookie(req, "bq_admin"))) return res.status(401).json({ error: "Please sign in." });
    // Cross-site requests can't send a SameSite=Strict cookie; requiring JSON for writes is a second guard.
    const hasBody = Number(req.headers["content-length"] || 0) > 0 || req.headers["transfer-encoding"];
    if (!["GET", "HEAD", "DELETE"].includes(req.method) && hasBody && !req.is("application/json") && !req.is("multipart/form-data")) return res.status(415).json({ error: "Unsupported request." });
    if (req.method !== "GET" && req.method !== "HEAD" && req.headers.origin && req.headers.host && new URL(req.headers.origin).host !== req.headers.host) return res.status(403).json({ error: "Cross-site request blocked." });
    next();
  }

  /* ---- public API ---- */
  app.get("/api/health", (req, res) => res.json({ ok: true }));

  const bookingLimit = rateLimiter(6, 10 * 60e3);
  app.post("/api/bookings", bookingLimit, (req, res) => {
    if (!req.is("application/json")) return res.status(415).json({ error: "Send JSON." });
    if (req.body && req.body.website) return res.status(201).json({ id: 0 }); // honeypot: bots fill hidden fields
    const r = validateBooking(req.body || {}, siteData);
    if (r.errors) return res.status(400).json({ error: r.errors[0], errors: r.errors });
    const v = r.value;
    const info = db.prepare("INSERT INTO bookings (name, phone, date, time, guests, zone, preorder) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(v.name, v.phone, v.date, v.time, v.guests, v.zone, v.preorder && v.preorder.length ? JSON.stringify(v.preorder) : null);
    logger.log(`Booking #${info.lastInsertRowid}: ${v.guests} guests on ${v.date} ${v.time}`);
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  });

  // Live menu for the website: overrides the dishes in js/data.js with what staff set in the admin.
  app.get("/js/data-live.js", (req, res) => {
    const rows = db.prepare("SELECT * FROM dishes WHERE hidden = 0 ORDER BY sort, name").all();
    const dishes = JSON.stringify(rows.map(rowToDish)).replace(/</g, "\\u003c");
    res.type("application/javascript").set("Cache-Control", "no-cache")
      .send(`/* generated by the Barbequeen server */\nif (window.DATA) { window.DATA.dishes = ${dishes}; }\n`);
  });

  /* ---- admin API ---- */
  const loginLimit = rateLimiter(10, 15 * 60e3);
  app.post("/api/admin/login", loginLimit, (req, res) => {
    const given = Buffer.from(String(req.body?.password || ""));
    const hash = crypto.scryptSync(given, pwSalt, 32);
    if (!crypto.timingSafeEqual(hash, pwHash)) return res.status(401).json({ error: "Wrong password." });
    setSession(req, res, makeToken(), SESSION_HOURS * 3600);
    res.json({ ok: true });
  });
  app.post("/api/admin/logout", (req, res) => { setSession(req, res, "", 0); res.json({ ok: true }); });
  app.get("/api/admin/me", requireAdmin, (req, res) => res.json({ ok: true }));

  app.get("/api/admin/bookings", requireAdmin, (req, res) => {
    const view = String(req.query.view || "upcoming");
    const today = localISODate(new Date());
    let sql = "SELECT * FROM bookings", args = [];
    if (view === "upcoming") { sql += " WHERE date >= ? AND status NOT IN ('cancelled')"; args.push(today); }
    else if (view === "today") { sql += " WHERE date = ?"; args.push(today); }
    else if (STATUSES.includes(view)) { sql += " WHERE status = ?"; args.push(view); }
    sql += view === "upcoming" || view === "today" ? " ORDER BY date, time" : " ORDER BY date DESC, time DESC";
    sql += " LIMIT 500";
    const rows = db.prepare(sql).all(...args).map((b) => ({ ...b, preorder: b.preorder ? JSON.parse(b.preorder) : [] }));
    const counts = Object.fromEntries(db.prepare("SELECT status, COUNT(*) AS n FROM bookings WHERE date >= ? GROUP BY status").all(today).map((r) => [r.status, r.n]));
    res.json({ bookings: rows, counts, zones: siteData?.booking?.zones || [] });
  });

  app.patch("/api/admin/bookings/:id", requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const sets = [], args = [];
    if (req.body.status !== undefined) {
      if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: "Unknown status." });
      sets.push("status = ?"); args.push(req.body.status);
    }
    if (req.body.staffNote !== undefined) { sets.push("staff_note = ?"); args.push(str(req.body.staffNote, 300) || null); }
    if (!sets.length) return res.status(400).json({ error: "Nothing to change." });
    const info = db.prepare(`UPDATE bookings SET ${sets.join(", ")}, updated_at = datetime('now') WHERE id = ?`).run(...args, id);
    if (!info.changes) return res.status(404).json({ error: "Booking not found." });
    res.json({ ok: true });
  });

  app.get("/api/admin/dishes", requireAdmin, (req, res) => {
    const rows = db.prepare("SELECT * FROM dishes ORDER BY sort, name").all();
    res.json({ dishes: rows.map(rowToAdminDish), tabs: siteData?.tabs || [] });
  });

  function saveDish(id, v) {
    const cols = Object.keys(v);
    db.prepare(`UPDATE dishes SET ${cols.map((c) => `${c} = ?`).join(", ")}, updated_at = datetime('now') WHERE id = ?`).run(...cols.map((c) => v[c]), id);
  }
  app.post("/api/admin/dishes", requireAdmin, (req, res) => {
    const r = validateDish(req.body || {});
    if (r.errors) return res.status(400).json({ error: r.errors[0] });
    let id = slugify(req.body.id || r.value.name) || "dish";
    const exists = db.prepare("SELECT 1 FROM dishes WHERE id = ?");
    for (let n = 2; exists.get(id); n++) id = `${slugify(r.value.name)}-${n}`;
    const sort = db.prepare("SELECT COALESCE(MAX(sort), 0) + 1 AS s FROM dishes").get().s;
    db.prepare("INSERT INTO dishes (id, name, cat, sort, updated_at) VALUES (?, ?, ?, ?, datetime('now'))").run(id, r.value.name, r.value.cat, sort);
    saveDish(id, r.value);
    res.status(201).json({ dish: rowToAdminDish(db.prepare("SELECT * FROM dishes WHERE id = ?").get(id)) });
  });
  app.put("/api/admin/dishes/:id", requireAdmin, (req, res) => {
    const row = db.prepare("SELECT * FROM dishes WHERE id = ?").get(req.params.id);
    if (!row) return res.status(404).json({ error: "Dish not found." });
    const r = validateDish(req.body || {}, { partial: true });
    if (r.errors) return res.status(400).json({ error: r.errors[0] });
    if (Object.keys(r.value).length) saveDish(row.id, r.value);
    res.json({ dish: rowToAdminDish(db.prepare("SELECT * FROM dishes WHERE id = ?").get(row.id)) });
  });
  app.delete("/api/admin/dishes/:id", requireAdmin, (req, res) => {
    const info = db.prepare("DELETE FROM dishes WHERE id = ?").run(req.params.id);
    if (!info.changes) return res.status(404).json({ error: "Dish not found." });
    res.json({ ok: true });
  });

  const upload = multer({
    storage: multer.diskStorage({
      destination: uploadDir,
      filename: (req, file, cb) => cb(null, `${Date.now().toString(36)}-${crypto.randomBytes(5).toString("hex")}${{ "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[file.mimetype]}`)
    }),
    limits: { fileSize: 6 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype))
  });
  app.post("/api/admin/upload", requireAdmin, upload.single("photo"), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "Upload a JPG, PNG or WebP photo (max 6 MB)." });
    // Check the file really is an image (magic bytes), not just labelled as one.
    const head = Buffer.alloc(12); const fd = fs.openSync(req.file.path, "r"); fs.readSync(fd, head, 0, 12, 0); fs.closeSync(fd);
    const ok = (head[0] === 0xff && head[1] === 0xd8) || head.subarray(0, 4).toString("hex") === "89504e47" || (head.subarray(0, 4).toString() === "RIFF" && head.subarray(8, 12).toString() === "WEBP");
    if (!ok) { fs.unlinkSync(req.file.path); return res.status(400).json({ error: "That file isn't a valid image." }); }
    res.status(201).json({ path: `uploads/${req.file.filename}` });
  });

  app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

  /* ---- static files (only the site's own folders, never the server code) ---- */
  const staticOpts = { maxAge: "7d", index: false };
  app.use("/uploads", express.static(uploadDir, staticOpts));
  app.use("/assets", express.static(path.join(publicDir, "assets"), staticOpts));
  app.use("/css", express.static(path.join(publicDir, "css"), { maxAge: "1h" }));
  app.use("/js", express.static(path.join(publicDir, "js"), { maxAge: "1h" }));
  app.use("/admin", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); }, express.static(path.join(publicDir, "admin"), { index: "index.html" }));
  app.get(["/", "/index.html"], (req, res) => res.sendFile(path.join(publicDir, "index.html")));
  app.use((req, res) => res.status(404).type("text").send("Not found"));

  // errors (bad JSON, upload too big…)
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 413 : 500);
    if (status >= 500) logger.error(err);
    res.status(status).json({ error: status === 413 ? "That file is too large." : status < 500 ? "Bad request." : "Something went wrong." });
  });
  return app;
}
