# Running Barbequeen on a VPS (Docker)

One container serves the website, the booking API and the staff admin at `/admin`.
Data (SQLite database + uploaded photos) lives in the `barbequeen-data` Docker volume.

## First start

```sh
git clone https://github.com/hari-craz/-Bariqueen-restaurant-premium.git barbequeen
cd barbequeen
cp .env.example .env
# edit .env: set ADMIN_PASSWORD and SESSION_SECRET (openssl rand -hex 32)
docker compose up -d --build
```

The site is now on port 3000. Point your reverse proxy (Nginx Proxy Manager, Caddy or Traefik)
at `http://<server>:3000` with HTTPS for your domain. Staff sign in at `https://<domain>/admin`.

On the first start the menu is copied from `js/data.js` into the database. After that, staff edit
dishes, prices and photos in the admin; `js/data.js` is only the starting point.

## Updating

```sh
git pull
docker compose up -d --build
```

## Backups

Everything worth keeping is in the volume. A simple nightly backup:

```sh
docker run --rm -v barbequeen_barbequeen-data:/data -v "$PWD":/backup alpine \
  tar czf /backup/barbequeen-$(date +%F).tgz -C /data .
```

## Local development

```sh
cd server && npm install
ADMIN_PASSWORD=local-dev-password SESSION_SECRET=$(openssl rand -hex 32) PORT=3001 DATA_DIR=../data-dev node server.js
cd server && npm test
```

## API

| Method | Path | Who | What |
|---|---|---|---|
| POST | `/api/bookings` | public | Save a table booking (rate-limited) |
| GET | `/js/data-live.js` | public | Current menu for the website |
| POST | `/api/admin/login` / `logout` | staff | Sign in / out (cookie session, 12 h) |
| GET / PATCH | `/api/admin/bookings[/:id]` | staff | List bookings; change status or note |
| GET / POST / PUT / DELETE | `/api/admin/dishes[/:id]` | staff | Edit the menu and prices |
| POST | `/api/admin/upload` | staff | Upload a dish photo (JPG, PNG, WebP, max 6 MB) |
