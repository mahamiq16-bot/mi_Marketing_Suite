# MI Marketing Suite: API Reference

Backend API for the AI-Powered Brand and Marketing Growth Suite for SMEs.
Version: Iteration 1 (backend complete, Day 21). Laravel 12, Sanctum token authentication.

Base URL (local development): `http://127.0.0.1:8000/api`

## Conventions

| Item | Rule |
|---|---|
| Format | Send and receive JSON. Always send the header `Accept: application/json`. |
| Authentication | Routes marked **Token** need `Authorization: Bearer <token>`. Get a token from `/register` or `/login`. |
| Token lifetime | 7 days (`SANCTUM_EXPIRATION`, in minutes). Logging out deletes the token at once. |
| Ownership | Users only ever see their own profiles and content. Asking for someone else's item returns `404`, as if it did not exist. |
| Validation errors | `422` with a plain-English `message` and an `errors` object listing each field. |
| Rate limits | Too many requests return `429` with a plain-English `message` and a `Retry-After` header. |

### Status codes used

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created (new account, profile or freshly generated content) |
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
| `POST /generate` | 10 a minute and 100 a day | User |

---

## Endpoint summary

| Method | Route | Auth | Purpose | Requirement |
|---|---|---|---|---|
| GET | `/ping` | No | Health check | — |
| POST | `/register` | No | Create an account | FR-1 |
| POST | `/login` | No | Log in and get a token | FR-1 |
| POST | `/logout` | Token | Delete the current token | FR-1 |
| GET | `/user` | Token | The logged-in user | FR-1 |
| GET | `/profiles` | Token | List own business profiles | FR-2 |
| POST | `/profiles` | Token | Create a business profile | FR-2 |
| PUT | `/profiles/{id}` | Token | Edit own business profile | FR-2 |
| POST | `/generate` | Token | Generate marketing content | FR-3, FR-4, FR-8 |
| GET | `/history` | Token | Saved content, with filters and pages | FR-6 |
| PUT | `/content/{id}` | Token | Edit saved content | FR-5 |
| GET | `/guidance` | Token | Budget split, ideas and free actions | FR-7 |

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

### `POST /logout` (Token)

Deletes only the token used for this request.

**200**
```json
{ "message": "Logged out" }
```

### `GET /user` (Token)

**200**: the logged-in user object.

---

## Business profiles (FR-2)

All profile routes need a token. `user_id` is always taken from the token, never from the request body.

### Profile fields

| Field | Rules | Plain-English error |
|---|---|---|
| `business_name` | Required, up to 255 | "Please enter your business name." |
| `industry` | Required, up to 100 | "Please tell us what industry your business is in." |
| `target_audience` | Required, up to 255 | "Please describe who your customers are." |
| `brand_tone` | Required, up to 100 | "Please choose how your brand should sound, for example friendly or professional." |
| `monthly_budget` | Optional, number, 0 or more | "Your monthly budget must be a number, for example 500." |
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
  "monthly_budget": "300.00",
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

| `content_type` | `output_text` JSON keys |
|---|---|
| `facebook_ad` | `headline`, `primary_text`, `call_to_action` |
| `social_caption` | `captions` (3) |
| `hashtag_set` | `hashtags` (15) |
| `email_subject` | `subject_lines` (5) |
| `campaign_strategy` | `goal`, `weeks` (4, each with `week`, `focus`, `actions`, `channels`), `success_measures` |

**How it works**
1. The prompt is built from the profile and the content type's template. The user never writes a prompt.
2. A SHA-256 fingerprint of mode, type and prompt is looked up in the cache. A cache entry is reused for 7 days (`AI_CACHE_DAYS`).
3. On a cache miss, the AI is called: Groq first, then OpenRouter if Groq fails or replies with invalid JSON.
4. Every result is saved to the user's history, with the provider and the request time.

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

**200: served from the cache** (no AI call, no cost)
```json
{ "content": { "...": "...", "is_cached": true }, "from_cache": true }
```

`output_text` is a JSON **string**. The frontend should read it with `JSON.parse(content.output_text)`.

`provider` is `groq`, `openrouter` or `mock` (development mode, no AI call).

**404**: the profile belongs to another user. **422**: unknown content type or missing field. **429**: generation limit reached.

**503**
```json
{ "message": "The AI service is busy right now. Please try again in a minute." }
```
Nothing is saved or cached when this happens. Technical details go to the Laravel log only.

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
| `per_page` | 1–50, default 10 | `?per_page=20` |

Results are newest first. Each item includes its `content_type` (`id`, `slug`, `label`) and `business_profile` (`id`, `business_name`).

**200** (paginated)
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 5,
      "output_text": "{...}",
      "is_cached": true,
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

**200**: the updated item. Its cache entry is deleted, so edited text is never handed out later as an AI answer.

**404**: not found, or another user's item. **422**: missing `output_text`.

---

## Budget guidance (FR-7)

### `GET /guidance` (Token)

Rule-based (no AI), so the same input always gives the same answer. Rules live in `config/marketing.php`.

| Parameter | Rules |
|---|---|
| `profile_id` | Use this profile's budget and industry |
| `industry` | Required if there is no `profile_id`; overrides the profile's industry |
| `budget` | Number, 0–1,000,000; overrides the profile's budget ("what if") |

Examples: `?profile_id=1`, `?industry=gym&budget=500`, `?profile_id=1&budget=1500`.

**Budget bands**

| Band | Monthly budget | Split |
|---|---|---|
| `free` | 0 or not given | Free actions only |
| `starter` | 1–299 | Social ads 70, content 20, email 10 |
| `growing` | 300–999 | Social ads 40, search ads 30, email 15, content 15 |
| `established` | 1000+ | Social ads 35, search ads 35, email 15, content 15 |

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
  "note": "A common guideline is for small businesses to spend about 7–8% of revenue on marketing. ..."
}
```

**404**: another user's profile. **422**: `"Please choose a business profile or an industry."`, or a negative or non-numeric budget.

---

## Testing the API

- Automated: `php artisan test` runs 44 tests (171 assertions) in mock mode, with no AI calls.
- Manual: Thunder Client in VS Code, with `Accept: application/json` and the Bearer token.
- Live AI samples: `php artisan ai:samples` generates all 5 types for the first profile and saves them to `storage/app/private/samples/`.
