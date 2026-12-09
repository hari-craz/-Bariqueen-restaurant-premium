# Barbequeen website + backend in one small container.
FROM node:24-alpine

ENV NODE_ENV=production \
    PORT=3000 \
    DATA_DIR=/data \
    PUBLIC_DIR=/app/public \
    NODE_NO_WARNINGS=1

WORKDIR /app

# Install server dependencies first so this layer is cached between site edits.
COPY server/package.json server/package-lock.json ./server/
RUN cd server && npm ci --omit=dev && npm cache clean --force

COPY server/*.js ./server/
COPY index.html ./public/
COPY css ./public/css
COPY js ./public/js
COPY admin ./public/admin
COPY assets/dishes ./public/assets/dishes

RUN mkdir -p /data && chown node:node /data
USER node
VOLUME ["/data"]
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server/server.js"]
