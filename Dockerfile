From nginx:latest

WORKDIR /usr/share/nginx/html

COPY index.html index.html

COPY style.css style.css

COPY script.js script.js

COPY config.js config.js