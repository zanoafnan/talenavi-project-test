# Talenavi Backend

Laravel 11 backend with Backpack admin panel for the Talenavi task management application.

## Setup

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Admin panel: [http://localhost:8000/admin](http://localhost:8000/admin)  
Default credentials: `admin@example.com` / `password`

## Environment

Edit `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=talenavi
DB_USERNAME=root
DB_PASSWORD=
```
