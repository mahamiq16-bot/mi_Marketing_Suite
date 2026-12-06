# MI Marketing Suite: Frontend

React 19 app (Vite and Tailwind CSS 4) for the MI Marketing Suite. It has a landing page, register and log in, forgot and reset password, a setup wizard, a dashboard, the five content tools and an image tool, history, a budget plan, the Learn section with certificates, and settings. It has light and dark colour modes and industry themes.

- Setup and features: see the main [README](../README.md).
- The API this app calls: see the [API reference](../docs/API.md).

## Quick commands

```powershell
npm install      # first time only
npm run dev      # start at http://localhost:5173
npm run build    # make the production build
```

Vite forwards every `/api` request to the Laravel backend at `http://127.0.0.1:8000`, so the backend must be running (`php artisan serve`).

## Where things are

| Folder or file | Contents |
|---|---|
| `src/pages` | One file for each screen (landing, login, register, forgot and reset password, setup, dashboard, tools, history, budget, learn, image, settings, not found) |
| `src/components` | Shared parts: buttons, inputs, the logo, the app layout, the route guard and the Learn certificate |
| `src/lib/api.js` | The one place that sends requests to the API and adds the login token |
| `src/main.jsx`, `src/App.jsx` | App start-up and the page routes |
| `src/index.css` | Design colours, fonts and the light and dark modes |