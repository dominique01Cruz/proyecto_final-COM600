FROM node:20.15.0-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20.15.0-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/proto ./proto
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/openapi.yaml ./openapi.yaml
RUN mkdir -p /registros && chown -R node:node /app /registros
USER node
EXPOSE 3002 50052
CMD ["sh", "-c", "node scripts/seed-mongo.js && node dist/main.js"]
