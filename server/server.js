// Entry point: reads settings from environment variables and starts the server.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openDb } from "./db.js";
import { createApp } from "./app.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = process.env.PUBLIC_DIR || path.resolve(here, "..");
const dataDir = process.env.DATA_DIR || path.resolve(here, "..", "data");
const port = Number(process.env.PORT || 3000);

const db = openDb(path.join(dataDir, "barbequeen.db"));
const app = createApp({
  db,
  publicDir,
  uploadDir: path.join(dataDir, "uploads"),
  adminPassword: process.env.ADMIN_PASSWORD,
  sessionSecret: process.env.SESSION_SECRET
});

const server = app.listen(port, () => console.log(`Barbequeen running on http://localhost:${port} (data: ${dataDir})`));
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => { server.close(() => { db.close(); process.exit(0); }); setTimeout(() => process.exit(0), 5000).unref(); });
}
