#!/bin/sh
set -eu

: "${PORT:=8080}"
export PORT
envsubst '${PORT}' < /app/docker/nginx.conf.template > /etc/nginx/conf.d/default.conf
exec /usr/bin/supervisord -n -c /app/docker/supervisord.conf
