# Backend API Reference (Task-Management, Laravel + Sanctum)

Base URL = `APP_URL` from the backend `.env` + `/api` (currently `http://localhost/api`).
Errors are always JSON (even without `Accept: application/json`). Send `Authorization: Bearer <token>` once logged in.
A Postman collection is available at `Task-Management/Task-Management.postman_collection.json`.

Rules that apply everywhere: all routes except register/login need a token; every task endpoint works only on the
caller's own tasks (another user's task answers 404); admin-only routes answer 403 for normal users.

## Auth
| Method | Path | Notes |
|---|---|---|
| POST | /register | `name, email, password, password_confirmation` (min 8) -> 201 `{message, user}`. Rate limited (6/min). A failing welcome email does not fail the request |
| POST | /login | `email, password` -> `{message, user, token}`; 401 on bad credentials. Rate limited (10/min) |
| POST | /logout | Deletes the current token |
| GET | /user | Current user with profile |
| GET | /allusers | **Admin only** |
| GET | /user/{id}/profile | Self or admin; 404 if no profile |
| GET | /user/{id}/tasks | Self or admin |

## Tasks (own tasks only)
| Method | Path | Notes |
|---|---|---|
| GET | /tasks | `[tasks, user]` |
| POST | /tasks | `title` (max 40), `description` (optional, max 100), `priority` (high/medium/low) -> `{task, user_id}` |
| GET | /tasks/{id} | 404 if not yours |
| PUT | /tasks/{id} | Any of `title`, `description` (nullable), `priority` |
| DELETE | /tasks/{id} | `{message: "Done"}` |
| GET | /tasks/ordered?direction=asc\|desc | Sorted by priority |
| GET | /tasks/all | **Admin only** |
| GET | /tasks/{id}/user | Task owner |

## Task categories
| Method | Path | Notes |
|---|---|---|
| GET | /tasks/{id}/categories | Categories of a task |
| POST | /tasks/{id}/categories | `{category_id}`; attaching twice is ignored; a task can have many categories |
| DELETE | /tasks/{id}/categories/{categoryId} | Detach |

## Favorites
| Method | Path | Notes |
|---|---|---|
| POST | /tasks/{id}/favorite | Own tasks only |
| DELETE | /tasks/{id}/favorite | |
| GET | /tasks/favorites | Always an array (empty when none) |

## Categories (shared by all users)
| Method | Path | Notes |
|---|---|---|
| GET | /categories | All categories, ordered by name |
| POST | /categories | `{name}` (required, unique, max 50) -> 201 |
| GET | /categories/{id} | One category |
| PUT/PATCH | /categories/{id} | **Admin only**, `{name}` |
| DELETE | /categories/{id} | **Admin only** |
| GET | /categories/{id}/tasks | Only the caller's own tasks in that category |

## Profile (`{userId}` = owner's user id; self or admin)
| Method | Path | Notes |
|---|---|---|
| POST | /profile | multipart: `phone` (req, max 15), `address`, `date_of_birth`, `bio`, `image` (req, png/jpg/jpeg/gif, max 2MB). One profile per user -> 409 if it exists |
| GET | /profile/{userId} | 404 if none |
| PUT | /profile/{userId} | JSON, all fields optional. `address`, `date_of_birth`, `bio` accept `null` to clear them. `user_id` is not accepted |
| POST | /profile/image | multipart `image`: replaces the caller's image and deletes the old file |

Profile images are served from `/storage/<path>` (run `php artisan storage:link`).
