# 📋 Task Management API (Laravel & Docker)

A robust and RESTful Task Management API built with Laravel, secured using Laravel Sanctum, and fully containerized with **Docker & Docker Compose** for a seamless development experience.

---

## 🚀 Features

- **Authentication & Authorization:** Secure user registration, login, and logout powered by Laravel Sanctum (Bearer Token).
- **User & Profile Management:** Complete CRUD operations for user profiles and user-specific task/profile retrieval.
- **Task Management:** Create, read, update, and delete tasks with custom ordering and administrative global view (`checkUser` middleware).
- **Categorization System:** Organize tasks by assigning multiple categories to tasks and filtering tasks by category.
- **Favorites System:** Easily bookmark/unbookmark important tasks and retrieve a dedicated list of favorite tasks.
- **Containerized Environment:** Pre-configured with Docker Compose supporting MySQL 8.0 and phpMyAdmin.
- **Ready-to-Use API Collection:** Pre-configured Thunder Client collection included for instant testing.

---

## 🛠️ Tech Stack

- **Framework:** Laravel (PHP)
- **Containerization:** Docker & Docker Compose (MySQL 8.0 & phpMyAdmin)
- **Authentication:** Laravel Sanctum
- **API Testing:** Thunder Client (VS Code Extension)

---

## ⚙️ Installation & Setup (Docker Guide)

Follow these steps to set up and run the project locally using Docker:

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

### 2. Environment Configuration
Copy the example environment file:
```bash
cp .env.example .env
```

Update your database credentials inside the `.env` file to match the Docker container setup:
```env
DB_CONNECTION=mysql
DB_HOST=host.docker.internal
DB_PORT=3307
DB_DATABASE=laravel_db
DB_USERNAME=root
DB_PASSWORD=root
```
*(Note: If you are running Laravel locally via `php artisan serve` while MySQL runs in Docker, use `DB_HOST=127.0.0.1` and `DB_PORT=3307`).*

### 3. Run Docker Containers
Make sure XAMPP MySQL (or any local MySQL service using port 3306) is stopped to avoid port conflicts, then start the containers using Docker Compose:
```bash
docker compose up -d
```
This will spin up:
- **MySQL 8.0** (exposed on port `3307` externally)
- **phpMyAdmin** (available at `http://localhost:8081`)
- **App Container**

### 4. Install PHP Dependencies & Generate Key
If running inside the application container or locally:
```bash
composer install
php artisan key:generate
```
*(If clearing cache inside Docker container)*:
```bash
docker exec -it task-app php artisan config:clear
```

### 5. Run Database Migrations or Import SQL
You can either run migrations:
```bash
php artisan migrate
```
Or import your pre-existing `.sql` database via phpMyAdmin:
1. Open your browser and go to `http://localhost:8081`.
2. Log in with username `root` and password `root`.
3. Select your database, go to the **Import** tab, upload your `.sql` file, and click **Go**.

### 6. Start the Development Server
```bash
php artisan serve
```
The API will be available at: `http://127.0.0.1:8000/api`

---

## 🧪 Testing with Thunder Client

This repository includes a complete Thunder Client collection containing pre-configured requests for every endpoint.

1. Open the project in VS Code.
2. Install the **Thunder Client** extension if you haven't already.
3. Navigate to the Thunder Client tab -> **Collections** -> **Import**.
4. Select the `thunder-collection_tasks-api.json` file located in the root (or `/docs`) directory of this project.
5. **Authentication Setup:**
   - Run the **Login** request to receive your `access_token`.
   - Copy the token and set it in your Thunder Client Environment variable (`{{token}}`) or paste it directly under the `Auth -> Bearer` tab for protected routes.

⚠️ **Security Note:** Make sure to remove any personal tokens, real passwords, or local `.env` secrets before exporting and committing your Thunder Client JSON file to GitHub.

---

## 📚 API Endpoints Reference

**Base URL:** `/api`  
**Required Headers for Protected Routes:**
```http
Accept: application/json
Authorization: Bearer <your_sanctum_token>
```

### 1. Health Check
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/welcome` | ❌ | Check if the API service is running |

### 2. Authentication & Users
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/register` | ❌ | Register a new user account |
| `POST` | `/login` | ❌ | Authenticate user and retrieve Sanctum token |
| `POST` | `/logout` | ✅ | Revoke current user access token |
| `GET` | `/user` | ✅ | Get currently authenticated user details |
| `GET` | `/users` | ❌ | List all users |
| `POST` | `/users` | ❌ | Create a new user |
| `GET` | `/users/{id}` | ❌ | Get specific user details |
| `PUT/PATCH` | `/users/{id}` | ❌ | Update specific user |
| `DELETE` | `/users/{id}` | ❌ | Delete specific user |
| `GET` | `/user/{id}/profile` | ❌ | Get the profile associated with a specific user |
| `GET` | `/user/{id}/tasks` | ❌ | Get all tasks belonging to a specific user |

### 3. Profiles (Protected)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/profile` | ✅ | Retrieve profiles |
| `POST` | `/profile` | ✅ | Create a user profile |
| `GET` | `/profile/{id}` | ✅ | View a specific profile |
| `PUT/PATCH` | `/profile/{id}` | ✅ | Update a specific profile |
| `DELETE` | `/profile/{id}` | ✅ | Delete a specific profile |

### 4. Tasks (Protected)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/tasks` | ✅ | Get all tasks for the authenticated user |
| `POST` | `/tasks` | ✅ | Create a new task |
| `GET` | `/tasks/{id}` | ✅ | Get details of a specific task |
| `PUT/PATCH` | `/tasks/{id}` | ✅ | Update an existing task |
| `DELETE` | `/tasks/{id}` | ✅ | Delete a task |
| `GET` | `/tasks/all` | ✅ | Get all tasks across system (Requires `checkUser` middleware) |
| `GET` | `/tasks/ordered` | ✅ | Get tasks sorted in a specific order |
| `GET` | `/tasks/{id}/user` | ✅ | Get the creator/owner of a specific task |

### 5. Task Favorites (Protected)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/tasks/favorites` | ✅ | List all tasks marked as favorite |
| `POST` | `/tasks/{id}/favorite` | ✅ | Add a task to favorites |
| `DELETE` | `/tasks/{id}/favorite` | ✅ | Remove a task from favorites |

### 6. Categories & Task Relations (Protected)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/categories` | ✅ | List all categories |
| `POST` | `/categories` | ✅ | Create a new category |
| `GET` | `/categories/{id}` | ✅ | Get details of a specific category |
| `PUT/PATCH` | `/categories/{id}` | ✅ | Update a category |
| `DELETE` | `/categories/{id}` | ✅ | Delete a category |
| `POST` | `/tasks/{taskId}/categories` | ✅ | Attach categories to a specific task |
| `GET` | `/tasks/{tasksId}/categories` | ✅ | Get all categories assigned to a specific task |
| `GET` | `/categories/{categoryId}/tasks` | ✅ | Get all tasks under a specific category |

---

## 💡 Developer Notes & Best Practices

1. **Route Ordering Tip in `api.php`:** In Laravel, static routes like `GET /tasks/favorites` should be placed above `Route::apiResource('tasks', TaskController::class)`. Otherwise, Laravel will treat the word "favorites" as an `{id}` parameter for tasks.
2. **URL Naming:** Consider changing `Route::get('welcome to api', ...)` to `Route::get('welcome', ...)` or `Route::get('health', ...)` to avoid spaces (`%20`) in URLs.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
