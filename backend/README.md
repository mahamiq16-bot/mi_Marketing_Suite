# MI Marketing Suite: Backend

Laravel 12 API for the MI Marketing Suite. It handles accounts, business profiles, AI content generation with caching, history and budget guidance.

- Setup, features and AI settings: see the main [README](../README.md).
- Every endpoint, with inputs and responses: see the [API reference](../docs/API.md).

## Quick commands

```powershell
php artisan serve          # start the API at http://127.0.0.1:8000
php artisan test           # run all 44 automated tests (mock mode, no AI calls)
php artisan ai:samples     # generate all 5 content types live and save them
```

## Where things are

| Folder or file | Contents |
|---|---|
| `app/Http/Controllers` | Auth, Profile, Content (generate, history, edit) and Guidance controllers |
| `app/Http/Requests` | Business profile validation with plain-English messages |
| `app/Services/OpenAIService.php` | Prompt building, Groq → OpenRouter fallback and JSON validation |
| `app/Services/BudgetGuidance.php` | Rule-based budget split |
| `config/ai.php` | AI providers, mode and cache days |
| `config/marketing.php` | Budget bands, industry groups and ideas |
| `database/seeders` | The 5 content types and their prompt templates |
| `tests/Feature` | Automated tests |
