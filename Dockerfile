# Stage 1: run the tests and build the static site
FROM docker.io/oven/bun:1.4-alpine AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run test && bun run build

# Stage 2: serve the built files with nginx
FROM docker.io/library/nginx:1.27-alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
EXPOSE 80
