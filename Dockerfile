# Dockerfile — PingOne auth server + protected static docs
FROM node:20-alpine

WORKDIR /app

COPY protected ./protected
COPY server/package.json server/package-lock.json ./server/

WORKDIR /app/server
RUN npm ci --omit=dev

COPY server ./

ENV NODE_ENV=production
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "index.js"]
