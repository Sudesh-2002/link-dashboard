# Link Dashboard

An Angular analytics dashboard for a NestJS link shortener. Create and manage short links, explore click analytics with interactive charts, and manage API keys from one clean interface.

![Angular](https://img.shields.io/badge/Angular-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?logo=chartdotjs&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-B7178C?logo=reactivex&logoColor=white)

<!-- Add screenshots here once you have them:
![Dashboard](docs/dashboard.png)
![Links](docs/links.png)
-->

## Overview

Link Dashboard is the frontend companion to a NestJS link shortener that uses Redis for fast redirects, a queue for click tracking, per-link analytics (geo, device, referrer), API key authentication, and rate limiting.

The backend exposes the data; this app turns it into something you can actually use. It shows how many links you have and how many clicks they get, charts traffic over time, breaks it down by device, country, and referrer, and lets you create links and issue or revoke API keys without touching the database or curl.

The project is built with modern Angular: standalone components, signals for state, the built-in control flow (`@if`, `@for`), lazy-loaded routes, functional HTTP interceptors, and typed reactive forms.

## Features

**Dashboard**
- Summary cards: total links, total clicks, and top-performing link
- Per-link analytics with a 7-day / 30-day range switch
- Clicks-per-day line chart
- Device doughnut chart, plus country and referrer bar charts

**Links**
- Create short links with an optional custom code
- Form validation for http(s) URLs
- Table of all links with click counts and creation dates
- Delete links, with the list updating instantly

**API keys**
- Save the key the dashboard uses to authenticate (stored in the browser only)
- Create named keys; the full secret is shown once with a copy button
- List keys with prefix, creation date, and last used time
- Revoke keys

**Architecture**
- Lazy-loaded feature routes
- Typed services and models for every API call
- Functional interceptor that attaches the `x-api-key` header to API requests
- Dev proxy that forwards `/api` to the NestJS server, so there are no CORS issues in development
- Reusable `ChartCanvas` component wrapping Chart.js

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Angular (standalone components, signals) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Charts | Chart.js |
| HTTP and async | Angular HttpClient, RxJS |
| Forms | Angular Reactive Forms (typed) |
| Backend | NestJS link shortener (separate repository) |

## Project structure

```
src/app/
├── core/
│   ├── api/
│   │   ├── analytics.service.ts
│   │   ├── api-key.interceptor.ts
│   │   ├── api-keys.service.ts
│   │   └── links.service.ts
│   ├── auth/
│   │   └── api-key.store.ts
│   └── models/
│       ├── analytics.model.ts
│       ├── api-key.model.ts
│       └── link.model.ts
├── shared/
│   └── chart-canvas.ts
├── features/
│   ├── dashboard/
│   ├── links/
│   └── api-keys/
├── app.config.ts
├── app.routes.ts
├── app.ts
└── app.html
```

## Getting started

### Prerequisites

- A current Node.js LTS release and npm
- The NestJS link shortener running locally on port 3000, with its Redis instance up
- At least one valid API key for the backend (create the first one with a seed script or directly in the database; the dashboard can manage keys after that)

### Installation

```bash
git clone https://github.com/Sudesh-2002/link-dashboard.git
cd link-dashboard
npm install
```

### Run in development

Start the backend first, then the dashboard:

```bash
ng serve
```

Open `http://localhost:4200`, go to **API Keys**, paste your key, and save it. The dashboard and links pages will then load your data.

### Production build

```bash
ng build
```

The output is written to `dist/`.

## Configuration

API calls go to `/api/...`. In development, `proxy.conf.json` forwards them to the NestJS server and strips the `/api` prefix:

```json
{
  "/api": {
    "target": "http://localhost:3000",
    "secure": false,
    "pathRewrite": { "^/api": "" },
    "changeOrigin": true
  }
}
```

If your backend runs on a different port, change `target`. For a production deployment, serve the built app behind a reverse proxy that maps `/api` to your backend, or add CORS support on the backend and point the services at its full URL.

## API contract

The dashboard expects these endpoints. Adjust `src/app/core/models` and `src/app/core/api` if your backend differs.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/links` | List links |
| POST | `/links` | Create a link (`{ url, customCode? }`) |
| DELETE | `/links/:id` | Delete a link |
| GET | `/links/:id/analytics?days=7` | Click analytics for one link |
| GET | `/api-keys` | List API keys |
| POST | `/api-keys` | Create a key (`{ name }`), returns the secret once |
| DELETE | `/api-keys/:id` | Revoke a key |

All requests include the saved key in the `x-api-key` header.

Analytics response shape:

```json
{
  "totalClicks": 42,
  "clicksByDay": [{ "date": "2026-12-12", "count": 5 }],
  "countries":   [{ "label": "LK", "count": 20 }],
  "devices":     [{ "label": "mobile", "count": 30 }],
  "referrers":   [{ "label": "twitter.com", "count": 8 }]
}
```

## Security notes

- The dashboard API key is stored in `localStorage`. This is fine for a personal or internal tool, but anything stored there can be read by scripts running on the page. For a multi-user product, use short-lived sessions with HttpOnly cookies instead.
- Newly created key secrets are shown once and are never stored by the dashboard unless you choose "Use for this dashboard".
- Revoking the key the dashboard is currently using will lock it out until you save another one.

## Roadmap

- [ ] Live click counts using Server-Sent Events (needs a small streaming endpoint in the NestJS backend)
- [ ] Date range picker and CSV export for analytics
- [ ] QR code generation for each link
- [ ] Dark mode
- [ ] Unit tests for services and key components
- [ ] Deployment (Vercel or Netlify for the app, Render for the API)

## Scripts

| Command | Description |
| --- | --- |
| `ng serve` | Start the dev server with the API proxy |
| `ng build` | Create a production build |
| `ng test` | Run unit tests |

## Author

**Sudesh Hansika**

- GitHub: [Sudesh-2002](https://github.com/Sudesh-2002)
- LinkedIn: [sudesh-hansika](https://linkedin.com/in/sudesh-hansika)

## License

MIT