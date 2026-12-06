# MI Marketing Suite: API Reference

Backend API for the AI-Powered Brand and Marketing Growth Suite for SMEs.
Final version (Iteration 2). Laravel 12, Sanctum token authentication.

Base URL (local development): `http://127.0.0.1:8000/api`

## Conventions

| Item | Rule |
|---|---|
| Format | Send and receive JSON. Always send the header `Accept: application/json`. |
| Authentication | Routes marked **Token** need `Authorization: Bearer <token>`. Get a token from `/register` or `/login`. |
| Token lifetime | 7 days (`SANCTUM_EXPIRATION`, in minutes). Logging out or resetting the password deletes the token at once. |
| Ownership | Users only ever see their own profiles, content and lesson progress. Asking for someone else's item returns `404`, as if it did not exist. |
| Validation errors | `422` with a plain-English `message` and an `errors` object listing each field. |
| Rate limits | Too many requests return `429` with a plain-English `message` and a `Retry-After` header. |

### Status codes used

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created (new account, profile or freshly generated content) |
| 204 | Done, with nothing to send back (deleting content) |
| 401 | Not logged in, token expired or wrong login details |
| 404 | Not found, or belongs to another user |
| 422 | Input failed validation |
| 429 | Rate limit reached |
| 503 | The AI service is unavailable (all providers failed) |

### Rate limits

| Route | Limit | Counted per |
|---|---|---|
| `POST /register` | 10 a minute | Connection (IP address) |
| `POST /login` | 5 a minute | Email and connection |
| `POST /forgot-password` and `POST /reset-password` | 5 a minute | Connection (IP address) |
| `POST /generate` | 10 a minute and 100 a day | User |
| `POST /images` | 5 a minute and 20 a day | User |

---

## Endpoint summary

| Method | Route | Auth | Purpose | Requirement |
|---|---|---|---|---|
| GET | `/ping` | No | Health check | n/a |
| POST | `/register` | No | Create an account | FR-1 |
| POST | `/login` | No | Log in and get a token | FR-1 |
| POST | `/forgot-password` | No | Ask for a password reset email | FR-1 (CR-1) |
| POST | `/reset-password` | No | Choose a new password with the emailed token | FR-1 (CR-1) |
| POST | `/logout` | Token | Delete the current token | FR-1 |
| GET | `/user` | Token | The logged-in user | FR-1 |
| PUT | `/user` | Token | Change the account name | FR-1 |
| GET | `/profiles` | Token | List own business profiles | FR-2 |
| POST | `/profiles` | Token | Create a business profile | FR-2 |
| PUT | `/profiles/{id}` | Token | Edit own business profile | FR-2 |
| POST | `/generate` | Token | Generate marketing content | FR-3, FR-4, FR-8 |
| GET | `/history` | Token | Saved content, with filters and pages | FR-6 |
| PUT | `/content/{id}` | Token | Edit saved content | FR-5 |
| DELETE | `/content/{id}` | Token | Delete saved content | FR-5, FR-6 |
| GET | `/guidance` | Token | Budget split, ideas and free actions | FR-7 |
| POST | `/images` | Token | Generate a marketing image | CR-4 |
| GET | `/learn` | Token | List the 17 lessons with done status | FR-9 |
| GET | `/learn/{slug}` | Token | One lesson | FR-9 |
| POST | `/learn/{slug}/complete` | Token | Mark a lesson as done | FR-9 |
| DELETE | `/learn/{slug}/complete` | Token | Mark a lesson as not done | FR-9 |

---

## Health

### `GET /ping`

Used by the React app to check the API is reachable.

**200**
```json
{ "status": "ok", "app": "MI Marketing Suite" }
```

---

## Accounts (FR-1)

### `POST /register`

| Field | Rules |
|---|---|
| `name` | Required, text, up to 255 characters |
| `email` | Required, valid email, not already registered |
| `password` | Required, at least 8 characters |
| `password_confirmation` | Must match `password` |

**201**
```json
{
  "user": { "id": 2, "name": "Test Owner", "email": "owner@example.com", "created_at": "...", "updated_at": "..." },
  "token": "4|xry..."
}
```
The password is stored as a hash and never returned.

**422**: missing field, invalid email, email already used, password too short or not confirmed.

### `POST /login`

| Field | Rules |
|---|---|
| `email` | Required, valid email |
| `password` | Required |

**200**: same shape as register (`user` and `token`).

**401**
```json
{ "message": "Invalid email or password" }
```
The same message is used for a wrong email and a wrong password, so the API never reveals which emails are registered.

**429** (after 5 attempts in a minute)
```json
{ "message": "Too many login attempts. Please wait a minute and try again." }
```

### `POST /forgot-password` (CR-1)

| Field | Rules |
|---|---|
| `email` | Required, valid email |

Sends a reset link by email. The link works for a limited time and can be used once. The reply is the same whether or not the email is registered, so the API never reveals who has an account.

**200**
```json
{ "message": "If an account uses that email, we've sent a link to reset your password." }
```

**422**: missing or invalid email. **429**: too many attempts.

In development the email goes to the Laravel log (`MAIL_MAILER=log`). Set SMTP details in `.env` to send real emails.

### `POST /reset-password` (CR-1)

| Field | Rules |
|---|---|
| `token` | Required, from the emailed link |
| `email` | Required, valid email |
| `password` | Required, at least 8 characters |
| `password_confirmation` | Must match `password` |

All of the user's login tokens are deleted, so the owner is logged out everywhere.

**200**
```json
{ "message": "Your password has been changed. You can log in now." }
```

**422**: for example `"This reset link is not valid or has expired."`, a short password or passwords that do not match. **429**: too many attempts.

### `POST /logout` (Token)

Deletes only the token used for this request.

**200**
```json
{ "message": "Logged out" }
```

### `GET /user` (Token)

**200**: the logged-in user object.

### `PUT /user` (Token)

| Field | Rules |
|---|---|
| `name` | Required, text, up to 255 characters (spaces at the ends are trimmed) |

**200**
```json
{ "user": { "id": 2, "name": "New Name", "email": "owner@example.com", "created_at": "...", "updated_at": "..." } }
```

**422**: `"Please enter your name."` or `"Please keep your name under 255 characters."`

---

## Business profiles (FR-2)

All profile routes need a token. `user_id` is always taken from the token, never from the request body.

### Profile fields

| Field | Rules | Plain-English error |
|---|---|---|
| `business_name` | Required, up to 255 | "Please enter your business name." |
| `industry` | Required, up to 100 | "Please tell us what industry your business is in." |
| `target_audience` | Required, up to 255 | "Please describe who your customers are." |
| `target_area` | Optional, up to 255 | "Your target area is too long. Please keep it under 255 characters." |
| `brand_tone` | Required, up to 100 | "Please choose how your brand should sound, for example friendly or professional." |
| `monthly_budget` | Optional, number, 0 or more | "Your monthly budget must be a number, for example 500." |
| `currency` | Optional, one of `PKR`, `USD`, `GBP`, `EUR`, `AED`, `SAR` (default `PKR`) | "Please choose one of the listed currencies, for example PKR." |
| `description` | Optional, up to 1,000 | "Please keep your description under 1,000 characters." |

### `GET /profiles`

**200**: an array of the user's own profiles.

### `POST /profiles`

**201**
```json
{
  "id": 1,
  "user_id": 2,
  "business_name": "Sweet Crumbs",
  "industry": "Bakery",
  "target_audience": "Local families",
  "target_area": "Lahore",
  "monthly_budget": "300.00",
  "currency": "USD",
  "brand_tone": "Friendly",
  "description": null,
  "created_at": "...",
  "updated_at": "..."
}
```

**422**: see the field table.

### `PUT /profiles/{id}`

Same fields and rules as create. `{id}` must be a number.

**200**: the updated profile. **404**: not found, or another user's profile. **422**: validation.

---

## Content generation (FR-3, FR-4, FR-8)

### `POST /generate` (Token, rate limited)

| Field | Rules |
|---|---|
| `business_profile_id` | Required, one of the user's own profiles |
| `content_type` | Required, one of the slugs below |
| `brief` | Optional, up to 500 characters: what the owner needs this time, in their own words (CR-3) |

| `content_type` | `output_text` JSON keys |
|---|---|
| `facebook_ad` | `headline`, `primary_text`, `call_to_action` |
| `social_caption` | `captions` (3) |
| `hashtag_set` | `hashtags` (15) |
| `email_subject` | `subject_lines` (5) |
| `campaign_strategy` | `goal`, `weeks` (4, each with `week`, `focus`, `actions`, `channels`), `success_measures` |

**How it works**
1. The prompt is built from the profile, the optional `brief` and the content type's template. The user never writes a prompt.
2. The AI is always called first, so every click gives fresh content (CR-2): Groq first, then OpenRouter if Groq fails or replies with invalid JSON.
3. Every result is saved to the user's history, with the provider and the request time.
4. The newest answer is also kept as a **backup** (SHA-256 fingerprint of mode, type and prompt) for 7 days (`AI_CACHE_DAYS`).
5. If every AI provider fails, the backup for this exact request is returned instead, if there is one. It is not saved again, so History never gets a duplicate.

**201: freshly generated**
```json
{
  "content": {
    "id": 4,
    "user_id": 2,
    "business_profile_id": 1,
    "content_type_id": 4,
    "prompt_input": "You are an experienced digital marketer ...",
    "output_text": "{\"subject_lines\":[\"What's the secret ingredient behind our newest cookie?\", ...]}",
    "provider": "groq",
    "is_cached": false,
    "response_ms": 3592,
    "created_at": "...",
    "updated_at": "..."
  },
  "from_cache": false,
  "provider": "groq"
}
```

**200: backup used because the AI was down**
```json
{ "content": { "...": "...", "is_cached": false }, "from_cache": true }
```

`output_text` is a JSON **string**. The frontend should read it with `JSON.parse(content.output_text)`.

`provider` is `groq`, `openrouter` or `mock` (development mode, no AI call).

**404**: the profile belongs to another user. **422**: unknown content type, `brief` over 500 characters or a missing field. **429**: generation limit reached.

**503** (no AI provider answered and there is no backup)
```json
{ "message": "The AI service is busy right now. Please try again in a minute." }
```
Nothing is saved when this happens. Technical details go to the Laravel log only.

---

## History and editing (FR-5, FR-6)

### `GET /history` (Token)

All query parameters are optional and can be combined.

| Parameter | Rules | Example |
|---|---|---|
| `content_type` | One of the 5 slugs | `?content_type=hashtag_set` |
| `profile_id` | Number | `?profile_id=1` |
| `search` | Text inside `output_text`, up to 100 characters | `?search=cinnamon` |
| `page` | Page number | `?page=2` |
| `per_page` | 1 to 50, default 10 | `?per_page=20` |

Results are newest first. Each item includes its `content_type` (`id`, `slug`, `label`) and `business_profile` (`id`, `business_name`).

**200** (paginated)
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 5,
      "output_text": "{...}",
      "is_cached": false,
      "provider": "groq",
      "content_type": { "id": 4, "slug": "email_subject", "label": "Email Subject Lines" },
      "business_profile": { "id": 1, "business_name": "Sweet Crumbs" }
    }
  ],
  "per_page": 10,
  "total": 5,
  "last_page": 1
}
```
Laravel also includes `from`, `to`, `first_page_url`, `next_page_url`, `prev_page_url` and `links`.

**422**: for example `"Please choose one of the five content types."`

### `PUT /content/{id}` (Token)

| Field | Rules |
|---|---|
| `output_text` | Required, text |

**200**: the updated item. Its backup entry is deleted, so edited text is never handed out later as an AI answer.

**404**: not found, or another user's item. **422**: missing `output_text`.

### `DELETE /content/{id}` (Token)

Deletes one saved item, and its backup entry with it.

**204**: deleted, with no body. **404**: not found, or another user's item.

---

## Budget guidance (FR-7)

### `GET /guidance` (Token)

Rule-based (no AI), so the same input always gives the same answer. Rules live in `config/marketing.php`.

| Parameter | Rules |
|---|---|
| `profile_id` | Use this profile's budget, industry and currency |
| `industry` | Required if there is no `profile_id`; overrides the profile's industry |
| `budget` | Number, 0 to 1,000,000; overrides the profile's budget ("what if") |
| `currency` | One of `PKR`, `USD`, `GBP`, `EUR`, `AED`, `SAR`; overrides the profile's currency |

Examples: `?profile_id=1`, `?industry=gym&budget=500&currency=USD`, `?profile_id=1&budget=1500`.

**Budget bands**

The band depends on the currency. The split is the same in every currency.

| Band | Monthly budget | Split |
|---|---|---|
| `free` | 0 or not given | Free actions only |
| `starter` | Up to the starter limit | Social ads 70, content 20, email 10 |
| `growing` | Above the starter limit, up to the growing limit | Social ads 40, search ads 30, email 15, content 15 |
| `established` | Above the growing limit | Social ads 35, search ads 35, email 15, content 15 |

| Currency | Starter limit | Growing limit |
|---|---|---|
| PKR | 80,000 | 280,000 |
| USD | 299 | 999 |
| GBP | 249 | 799 |
| EUR | 279 | 899 |
| AED | 1,099 | 3,699 |
| SAR | 1,099 | 3,749 |

**Industry groups** (matched by keyword in the profile's industry): `food`, `beauty`, `fitness` move 10 points from search to social; `services` moves 10 points from social to search; `retail` and `general` are unchanged.

**200**
```json
{
  "monthly_budget": 300,
  "band": "growing",
  "band_label": "Growing",
  "industry_group": "food",
  "industry_label": "Food and drink",
  "split": [
    { "channel": "social_ads", "label": "Facebook and Instagram ads", "percent": 50, "amount": 150 },
    { "channel": "search_ads", "label": "Google search ads", "percent": 20, "amount": 60 },
    { "channel": "email", "label": "Email and WhatsApp tools", "percent": 15, "amount": 45 },
    { "channel": "content", "label": "Photos, design and printed flyers", "percent": 15, "amount": 45 }
  ],
  "ideas": ["A behind-the-scenes photo or short video of today's bake", "..."],
  "free_actions": ["Claim and complete your free Google Business Profile, ...", "..."],
  "note": "A common guideline is for small businesses to spend about 7-8% of revenue on marketing. ..."
}
```
The response also reports the currency used.

**404**: another user's profile. **422**: `"Please choose a business profile or an industry."`, an unknown currency, or a negative or non-numeric budget.

---

## Image generation (CR-4)

### `POST /images` (Token, rate limited)

| Field | Rules |
|---|---|
| `business_profile_id` | Required, one of the user's own profiles |
| `brief` | Optional, up to 500 characters: what the picture should show |

The prompt is built from the profile's industry, description and audience, plus the optional `brief`. It asks for no text, logos or watermarks, because the free image model cannot spell. The app adds the business name to the picture in the browser. Images come from Cloudflare Workers AI (FLUX.1 schnell). In mock mode a tiny placeholder image is returned.

**200**
```json
{ "image": "data:image/jpeg;base64,/9j/4AAQ..." }
```

**404**: the profile belongs to another user. **422**: `"Please select a business profile."` or a `brief` over 500 characters. **429**: `"You have reached the image limit for now. Please try again later."` (5 a minute and 20 a day per user).

---

## Learn section (FR-9)

The 17 lessons live in `config/learn.php`, in three levels: Basic (6), Intermediate (6) and Master (5). Each user's finished lessons are saved in the `lesson_progress` table.

### `GET /learn` (Token)

**200**: an array of lessons, each with `done` for the logged-in user.
```json
[
  { "slug": "marketing-basics", "title": "What is marketing?", "emoji": "📣", "level": "Basic", "done": true }
]
```

### `GET /learn/{slug}` (Token)

**200**: one lesson, including its `body` text and `tip`. **404**: `{ "message": "Lesson not found." }`

### `POST /learn/{slug}/complete` (Token)

Marks the lesson as done for the logged-in user. Safe to repeat.

**200**
```json
{ "slug": "marketing-basics", "done": true }
```

**404**: lesson not found.

### `DELETE /learn/{slug}/complete` (Token)

Marks the lesson as not done.

**200**
```json
{ "slug": "marketing-basics", "done": false }
```

**404**: lesson not found.

---

## Testing the API

- Automated: `php artisan test` runs 83 tests (297 assertions) in mock mode, with no AI calls.
- Manual: Thunder Client in VS Code, with `Accept: application/json` and the Bearer token.
- Live AI samples: `php artisan ai:samples` generates all 5 text types for the first profile and saves them to `storage/app/private/samples/`.