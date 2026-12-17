#!/bin/sh
# Entrypoint of the production backend container.
# 1) waits for MySQL  2) prepares Laravel (storage link, migrations, caches)  3) starts Apache.
set -e

cd /var/www/html

echo "[entrypoint] Waiting for the database at ${DB_HOST}:${DB_PORT}..."
until php -r '
try {
    new PDO(
        "mysql:host=" . getenv("DB_HOST") . ";port=" . getenv("DB_PORT") . ";dbname=" . getenv("DB_DATABASE"),
        getenv("DB_USERNAME"),
        getenv("DB_PASSWORD")
    );
    exit(0);
} catch (Throwable $e) {
    exit(1);
}'; do
    sleep 2
done
echo "[entrypoint] Database is ready."

# bootstrap/cache is rebuilt here so no development packages (ide-helper...) are ever loaded.
php artisan package:discover --ansi

# public/storage -> storage/app/public (profile images)
php artisan storage:link --force

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    php artisan migrate --force
fi

php artisan config:cache
php artisan route:cache
php artisan event:cache
php artisan view:cache

# Make sure the web server can write to the directories it uses (the uploads folder is a volume).
chown -R www-data:www-data storage bootstrap/cache

exec "$@"
