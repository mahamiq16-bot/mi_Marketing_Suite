# MI Marketing Suite

AI-Powered Brand and Marketing Growth Suite for SMEs. BEng Software Engineering undergraduate project (SWE6010), Maham Iqbal.

Small-business owners set up a business profile once, then generate five kinds of marketing content without ever writing a prompt: Facebook ad copy, social media captions, hashtag sets, email subject lines and a 4-week campaign plan. The app also gives rule-based advice on how to split a monthly marketing budget.

## Features

| Requirement | Feature |
|---|---|
| FR-1 | Register, log in and log out (token authentication, 7-day tokens) |
| FR-2 | Business profiles with plain-English validation |
| FR-3 | Generate 5 content types, with Groq as the main AI provider and OpenRouter as the fallback |
| FR-4 | Prompts built automatically from the profile, with platform rules, safety rules and a fixed JSON output that is checked before use |
| FR-5 | Edit saved content |
| FR-6 | Content history with filters, search and pages |
| FR-7 | Budget guidance from documented rules (budget bands and industry groups), not from the AI |
| FR-8 | Cache in MySQL, so repeated requests make no AI call; entries expire after 7 days |

Security: hashed passwords, ownership checks on every record, rate limits on login and generation, input length limits, secrets kept in `.env` only, and friendly error messages with technical details kept in the log.

## Tech stack

- Backend: Laravel 12 (PHP 8.3), Laravel Sanctum, MySQL (XAMPP)
- Frontend: React 19, Vite, Tailwind CSS
- AI: Groq (`openai/gpt-oss-120b`), OpenRouter fallback; mock mode for development and tests

## Folder structure

```
mi_Marketing_Suite/
├── backend/     Laravel API
├── frontend/    React app
└── docs/        API reference
```

## Setting up (Windows)

### 1. Requirements
PHP 8.2 or newer, Composer, Node.js, Git, and XAMPP (only MySQL is used).

### 2. Database
Start **MySQL** in the XAMPP Control Panel, then create two empty databases in phpMyAdmin (`http://localhost/phpmyadmin`):
- `mi_marketing_suite` for the app
- `marketing_suite_test` for the automated tests

### 3. Backend
```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```
The API runs at `http://127.0.0.1:8000/api`. Check it with `http://127.0.0.1:8000/api/ping`.

### 4. Frontend
In a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open the address Vite prints (usually `http://localhost:5173`). Vite forwards `/api` requests to Laravel.

## AI settings

All AI settings are in `backend/.env` (see `.env.example` for the full list).

| Setting | Meaning |
|---|---|
| `AI_MODE` | `mock` returns sample JSON with no AI call (free); `live` uses the real AI |
| `GROQ_API_KEY`, `GROQ_MODEL` | Main provider |
| `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` | Fallback provider |
| `AI_CACHE_DAYS` | Days a cached answer is reused (default 7) |
| `SANCTUM_EXPIRATION` | Minutes before a login token expires (default 10080, 7 days) |

Never commit `.env`. It is listed in `.gitignore`.

## Tests

```powershell
cd backend
php artisan test
```
44 tests (171 assertions) in 8 classes cover accounts, profiles, generation and caching, history, budget guidance, security and the AI fallback. Tests always run in mock mode, and `AiServiceTest` fakes the AI replies, so running the tests never uses API quota.

Generate live samples of all 5 content types (uses a little API quota):
```powershell
php artisan ai:samples
```

## Documentation

- [API reference](docs/API.md): every endpoint, its inputs, responses, errors and rate limits.
