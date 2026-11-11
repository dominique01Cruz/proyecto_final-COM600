FROM node:20.15.0-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

FROM node:20.15.0-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/src ./src
COPY --from=builder /app/migrations ./migrations
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/openapi.yaml ./openapi.yaml
RUN mkdir -p /registros && chown -R node:node /app /registros
USER node
EXPOSE 3004
CMD ["node", "src/index.js"]
