# OSSC-DBIT Blog : static site served by nginx
FROM nginx:1.27-alpine

# Drop the default nginx config and use ours
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/ossc-blog.conf

# Copy the static site into the web root
COPY index.html post.html 404.html /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY posts /usr/share/nginx/html/posts

EXPOSE 80

# Simple healthcheck
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://localhost/ >/dev/null 2>&1 || exit 1
