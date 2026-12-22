# MI Marketing Suite

AI-Powered Brand and Marketing Growth Suite for SMEs. BEng Software Engineering undergraduate project (SWE6010), Maham Iqbal.

Small-business owners set up a business profile once, then generate marketing content without ever writing a prompt: Facebook ad copy, social media captions, hashtag sets, email subject lines, a 4-week campaign plan and marketing images. The app also gives rule-based advice on how to split a monthly marketing budget, and a short Learn section with lessons and certificates.

## Features

| Requirement | Feature |
|---|---|
| FR-1 | Register, log in and log out (token authentication, 7-day tokens), forgot and reset password, and editing the account name |
| FR-2 | Business profiles with plain-English validation, plus target area and currency |
| FR-3 | Generate 5 content types, with Groq as the main AI provider and OpenRouter as the fallback |
| FR-4 | Prompts built automatically from the profile and an optional request, with platform rules, safety rules and a fixed JSON output that is checked before use |
| FR-5 | Edit saved content |
| FR-6 | Content history with filters, search and pages, and deleting items |
| FR-7 | Budget guidance from documented rules (budget bands and industry groups), not from the AI |
| FR-8 | Every request generates fresh content. The MySQL cache is only a backup, used when the AI is down; entries expire after 7 days |
| FR-9 | Learn section: 17 lessons in three levels, saved progress and a certificate for each completed level |
| Change requests | Forgot password (CR-1), fresh content every time (CR-2), a request box for more specific content (CR-3), image generation with Cloudflare Workers AI (CR-4) |
| Extras | Industry themes, and light and dark colour modes |

Security: hashed passwords, ownership checks on every record, rate limits on login, registration, password reset, generation and images, input length limits, secrets kept in `.env` only, and friendly error messages with technical details kept in the log.

## Tech stack

- Backend: Laravel 12 (PHP 8.3), Laravel Sanctum, MySQL (XAMPP)
- Frontend: React 19, Vite, Tailwind CSS 4
- AI text: Groq (`openai/gpt-oss-120b`), OpenRouter fallback; mock mode for development and tests
- AI images: Cloudflare Workers AI (FLUX.1 schnell)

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
Start **MySQL** in the XAMPP Control Panel, then choose one option.

**Option A: with the sample data (submitted zip).** The zip has a full database export, `mi_marketing_suite.sql`, next to this README. 
In phpMyAdmin (`http://localhost/phpmyadmin`), open **Import**, choose the file and click **Import**. It creates the `mi_marketing_suite` database, its tables and its data.

**Option B: empty database (GitHub copy).** Create an empty database named `mi_marketing_suite` in phpMyAdmin. 
The tables are created in step 3.

To run the automated tests, also create an empty database named `marketing_suite_test`.

### 3. Backend
The submitted zip already includes `backend/.env`. Set `DB_USERNAME` and `DB_PASSWORD` in it to match your own MySQL 
(XAMPP's default is `root` with an empty password).

With Option A:
```powershell
cd backend
composer install
php artisan serve
```

With Option B:
```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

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
| `GROQ_API_KEY`, `GROQ_MODEL` | Main text provider |
| `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` | Fallback text provider |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | Image generation (Cloudflare Workers AI) |
| `IMAGE_MODEL`, `IMAGE_STEPS` | Image model and quality steps (defaults are set) |
| `AI_CACHE_DAYS` | Days a backup answer is kept for use when the AI is down (default 7) |
| `SANCTUM_EXPIRATION` | Minutes before a login token expires (default 10080, 7 days) |
| `MAIL_*` | Mail settings. The default `log` writes reset emails to the log file; use SMTP to send real emails |

Rate limits per user: 10 generations a minute and 100 a day; 5 images a minute and 20 a day.
Never commit `.env` or the database export to GitHub. `.env` is listed in `.gitignore`; both files are only in the submitted zip.

## Tests

```powershell
cd backend
php artisan test
```
83 tests cover accounts, password reset, profiles, generation and caching, history, deleting, budget guidance, images, the Learn section, security and the AI fallback. Tests always run in mock mode, and `AiServiceTest` fakes the AI replies, so running the tests never uses API quota.

Generate live samples of all 5 text content types (uses a little API quota):
```powershell
php artisan ai:samples
```

## Documentation

- [API reference](docs/API.md): every endpoint, its inputs, responses, errors and rate limits.