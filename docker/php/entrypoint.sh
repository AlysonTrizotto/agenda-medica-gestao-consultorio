#!/bin/sh

set -e

cd /var/www

php artisan optimize:clear || true

# Aguarda banco de dados e executa migrations
echo "[entrypoint] Executando migrations..."
until php artisan migrate --force; do
  echo "[entrypoint] Migrations falharam, tentando novamente em 5s..."
  sleep 5
done

# Seeders principais (não críticos se já existirem)
php artisan db:seed --class=RolesAndPermissionsSeeder --force || true
php artisan db:seed --class=AdminUserSeeder --force || true

php artisan optimize || true

exec "$@"
