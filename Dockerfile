# OSSC-DBIT Journal : SEO build (Node) then static serve (nginx)

# --- stage 1: pre-render the static, crawlable site into /src/dist ---
FROM node:20-alpine AS build
WORKDIR /src
COPY . .
RUN node scripts/generate.mjs

# --- stage 2: serve dist/ with nginx ---
FROM nginx:1.27-alpine
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/ossc-blog.conf
COPY --from=build /src/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://localhost/ >/dev/null 2>&1 || exit 1
