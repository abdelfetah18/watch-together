FROM node:20-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends nginx gettext-base supervisor \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build \
    && chmod +x /app/docker/entrypoint.sh

ENV NODE_ENV=production
EXPOSE 8080

ENTRYPOINT ["/app/docker/entrypoint.sh"]
