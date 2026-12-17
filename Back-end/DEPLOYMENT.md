# Deploying with Docker

The stack (`docker-compose.prod.yml`) has three containers:

| Container | Image | Role |
|---|---|---|
| `db` | mysql:8.0 | Database (data in the `db_data` volume, not published) |
| `backend` | `Dockerfile.prod` (PHP 8.3 + Apache) | Laravel API; runs migrations on start; uploads in the `uploads_data` volume |
| `frontend` | `../task-management-frontend/Dockerfile` (Node build + nginx) | Serves the Angular app and forwards `/api` and `/storage` to the backend |

Only the frontend port is published. The app and the API share one address, so no CORS setup is needed and the
Angular app calls the API with the relative URL `/api`.

The existing `docker-compose.yml` (MySQL + phpMyAdmin for local development) is **not** changed by this.

## Server requirements
- Docker Engine with the Compose plugin (`docker compose version`).
- Both projects side by side on the server:
  ```
  /srv/app/Task-Management               <- this project (compose file lives here)
  /srv/app/task-management-frontend
  ```

## First start
```bash
cd Task-Management
cp .env.docker.example .env.docker
# edit .env.docker: APP_KEY, DB_PASSWORD, DB_ROOT_PASSWORD, APP_URL, HTTP_PORT, mail settings

# generate APP_KEY and paste it into .env.docker
docker run --rm php:8.3-cli php -r "echo 'base64:'.base64_encode(random_bytes(32)).PHP_EOL;"

docker compose --env-file .env.docker -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml ps        # wait until db/backend are "healthy"
```
Open `http://SERVER_IP:HTTP_PORT`. API base URL for Postman / Thunder Client: `http://SERVER_IP:HTTP_PORT/api`.

## Everyday commands
```bash
alias dc='docker compose --env-file .env.docker -f docker-compose.prod.yml'

dc logs -f backend                 # Laravel logs (LOG_CHANNEL=stderr)
dc up -d --build                   # deploy a new version after git pull (migrations run automatically)
dc exec backend php artisan tinker # e.g. make an admin: User::where('email','a@b.com')->update(['role'=>'admin'])
dc exec db mysqldump -uroot -p"$DB_ROOT_PASSWORD" task_management > backup.sql
dc down                            # stop (data is kept); add -v ONLY if you want to delete the data
```

## HTTPS
Put a TLS reverse proxy in front (Caddy, Traefik, nginx + certbot, Cloudflare...) and point it at the frontend container's
port. Then set `APP_URL=https://your-domain` in `.env.docker`. Keep `API_BASE_URL` empty.

## Different domains for frontend and API
Set `API_BASE_URL=https://api.example.com` (baked in at build time) and `CORS_ALLOWED_ORIGINS=https://app.example.com`
in `.env.docker`, then rebuild with `--build`.

## Notes
- Changing `API_BASE_URL` requires rebuilding the frontend image (`up -d --build`).
- The first frontend build runs `npm install` because the project has no `package-lock.json` yet. Run `npm install`
  once locally and commit the generated `package-lock.json` for faster, reproducible builds (`npm ci`).
- `RUN_MIGRATIONS=false` skips automatic migrations if you prefer to run them manually:
  `dc exec backend php artisan migrate --force`.
