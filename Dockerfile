# cadler for the browser: app/dist, which the workflow built, in nginx.
FROM nginx:1.29-alpine
# No access log, quiet error log.
RUN sed -i -e '/access_log/d' -e 's#^error_log .*#error_log /var/log/nginx/error.log crit;#' /etc/nginx/nginx.conf \
 && rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY app/dist /usr/share/nginx/html
# Packed once here and not for each visitor: the kernel alone has 8 MB
RUN find /usr/share/nginx/html -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' -o -name '*.wasm' \
      -o -name '*.svg' -o -name '*.json' -o -name '*.ttf' \) -exec gzip -9 -k {} +
