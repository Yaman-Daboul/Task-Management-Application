# Task Management Frontend (Angular 20)

## Run
```
npm install
npm start
```
`npm start` and `npm run build` first run `scripts/sync-env.mjs`, which reads only `APP_URL`
from `../Task-Management/.env` and writes `src/environments/environment.ts`.
Use `BACKEND_ENV_PATH` to point at a different `.env` file.

Backend requirements: the Laravel API must be running at `APP_URL` (+ `/api`), CORS must allow
`http://localhost:4200` (see `config/cors.php`), and `php artisan storage:link` must have been run so
profile images load.

## Features
- Auth: login, register, route guards, Bearer-token interceptor, auto logout on 401
- Tasks: list, create, edit, delete, search, priority filter, sorting, favorites, category assignment
- Categories: list, create, view tasks per category
- Favorites: list and remove
- Profile: view, create (image required), edit
- Light (white + petrol) and dark (black + gray) themes, collapsible sidebar, RTL

## Structure
- `src/app/core`: config (endpoints), models, services, guards, interceptors
- `src/app/shared`: reusable components (icon, modal, confirm dialog, theme toggle) and utils
- `src/app/layout`: navbar, sidebar, main layout, auth layout, `nav-items.config.ts`
- `src/app/features`: auth, tasks, categories, favorites, profile

To add a page: create it under `features/`, add its route in `app.routes.ts`, and add an entry in
`layout/nav-items.config.ts`.

API reference: `docs/API_ENDPOINTS.md`.
