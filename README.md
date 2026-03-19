# Talenavi Fullstack Project

A fullstack application using a Next.js frontend (App Router) and a Laravel backend with Backpack admin panel.

## Table of Contents
- [Project Structure](#project-structure)
- [Backend Setup (Laravel)](#backend-setup-laravel)
- [Frontend Setup (Next.js)](#frontend-setup-nextjs)
- [Database Configuration](#database-configuration)
- [How to Run Both Servers](#how-to-run-both-servers)
- [API Documentation](#api-documentation)

---

## Project Structure
```
.
├── backend/                  # Laravel 11 Backend + Backpack Admin Panel
├── frontend/                 # Next.js 15 App Router Frontend
├── Talenavi_Postman_Collection.json # Importable Postman REST Collection
└── README.md
```

---

## Database Configuration

1. Make sure you have **MySQL** running locally.
2. Create a new database named `talenavi`:
   ```sql
   CREATE DATABASE talenavi;
   ```
3. Update the `.env` file in the `backend/` directory if your MySQL credentials differ:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=talenavi
   DB_USERNAME=root
   DB_PASSWORD=
   ```

---

## Backend Setup (Laravel)

1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install PHP dependencies:
   ```bash
   composer install
   ```
3. Make sure the `.env` is configured for MySQL as described above. Generate the application key if missing:
   ```bash
   php artisan key:generate
   ```
4. Run the database migrations and seed the database with sample data:
   ```bash
   php artisan migrate --seed
   ```
5. Start the Laravel development server:
   ```bash
   php artisan serve
   ```
   *The backend API will be available at `http://localhost:8000`.*
   *The Backpack Admin panel is available at `http://localhost:8000/admin` (Login based on seeded `admin@example.com / password`).*

---

## Frontend Setup (Next.js)

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. The `.env.local` is already configured to point to `http://localhost:8000/api`. If you run Laravel on a different port, update it:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *The application will be accessible at `http://localhost:3000`.*

---

## How to Run Both Servers
You need two separate terminal windows.
**Terminal 1:**
```bash
cd backend
php artisan serve
```

**Terminal 2:**
```bash
cd frontend
npm run dev
```

---

## API Documentation

A fully configured Postman collection is included in the root directory: `Talenavi_Postman_Collection.json`. You can import this directly into Postman.

### Endpoints:
- `GET /api/todos`: Fetch all todos. Accepts filters: `title`, `assignee`, `status`, `priority`, `type`.
- `POST /api/todos`: Create a new todo task.
- `PUT /api/todos/{id}`: Update an existing task.
- `GET /api/todos/export`: Export tasks to Excel. Accepts all Table filters.
- `GET /api/chart?type=status`: Returns chart aggregation data for "status" (or priority/assignee/type).
