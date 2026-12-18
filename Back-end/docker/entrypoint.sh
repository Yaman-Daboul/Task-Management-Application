#!/bin/sh
set -e
cd /var/www/html

echo "[entrypoint] Checking database at ${DB_HOST}:${DB_PORT}..."
attempt=0
max_attempts=15
db_ready=0

while [ "$attempt" -lt "$max_attempts" ]; do
  if php -r '
    $options = [PDO::ATTR_TIMEOUT => 3];
    $caPath = getenv("MYSQL_ATTR_SSL_CA") ?: getenv("DB_SSL_CA");
    if ($caPath && file_exists($caPath)) {
        $options[PDO::MYSQL_ATTR_SSL_CA] = $caPath;
    }
    try {
        new PDO(
            "mysql:host=" . getenv("DB_HOST") . ";port=" . getenv("DB_PORT") . ";dbname=" . getenv("DB_DATABASE"),
            getenv("DB_USERNAME"),
            getenv("DB_PASSWORD"),
            $options
        );
        exit(0);
    } catch (Throwable $e) {
        fwrite(STDERR, $e->getMessage() . PHP_EOL);
        exit(1);
    }
  '; then
    db_ready=1
    break
  fi
  attempt=$((attempt + 1))
  sleep 2
done

if [ "$db_ready" -eq 1 ]; then
  echo "[entrypoint] Database is ready."
  php artisan package:discover --ansi || true
  php artisan storage:link --force || true
  if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    php artisan migrate --force || true
  fi
  php artisan config:cache || true
  php artisan route:cache || true
  php artisan event:cache || true
  php artisan view:cache || true
else
  echo "[entrypoint] WARNING: DB check timed out; starting Apache anyway."
fi

chown -R www-data:www-data storage bootstrap/cache
exec "$@"
