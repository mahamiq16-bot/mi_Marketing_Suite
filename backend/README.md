# MI Marketing Suite: Backend

Laravel 12 API for the MI Marketing Suite. It handles accounts and password reset, business profiles, AI content generation with a backup cache, image generation, history, budget guidance and the Learn section.

- Setup, features and AI settings: see the main [README](../README.md).
- Every endpoint, with inputs and responses: see the [API reference](../docs/API.md).

## Quick commands

```powershell
php artisan serve          # start the API at http://127.0.0.1:8000
php artisan test           # run all 83 automated tests (mock mode, no AI calls)
php artisan ai:samples     # generate all 5 text content types live and save them
```

## Where things are

| Folder or file | Contents |
|---|---|
| `app/Http/Controllers` | Auth, PasswordReset, Profile, Content (generate, history, edit, delete), Guidance, Image and Learn controllers |
| `app/Http/Requests` | Business profile validation with plain-English messages |
| `app/Models` | User, BusinessProfile, ContentType, PromptSchemaTemplate, GeneratedContent, ContentCache and LessonProgress |
| `app/Services/OpenAIService.php` | Prompt building, Groq to OpenRouter fallback and JSON validation |
| `app/Services/BudgetGuidance.php` | Rule-based budget split |
| `app/Services/ImageService.php` | Image generation with Cloudflare Workers AI |
| `config/ai.php` | AI providers, mode, image model and backup cache days |
| `config/marketing.php` | Budget bands, industry groups and ideas |
| `config/industry_tones.php` | Writing tone for each industry |
| `config/learn.php` | The 17 Learn lessons |
| `database/seeders` | The 5 content types and their prompt templates |
| `routes/api.php` | All API routes and their rate limits |
| `tests/Feature` | Automated tests |