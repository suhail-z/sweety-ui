# Sweety UI

The frontend for Sweety, a blood glucose tracker. Built with Next.js and React. Patients add and review glucose readings and view reports. Doctors view patients, their readings and their reports.

## Demo

- **Screen recording:** [Watch the demo on Google Drive](https://drive.google.com/file/d/194Q7Wh0_AejdXKM96uB-odF8U6D1u6Hr/view?usp=sharing)
- **Backend repository (API, database, Docker setup):** https://github.com/suhail-z/sweety-backend
- **Frontend repository (this one):** https://github.com/suhail-z/sweety-ui
- **Fastest way to run everything:** follow [Run with Docker](https://github.com/suhail-z/sweety-backend/blob/raj_workings/README.md#run-with-docker) in the backend repository.
- **Demo logins (after the backend seed):** doctor `suhail@hospital.com` / `Doctor@123`, patient `patient01@example.com` / `Patient@123`.

## Tech stack

Next.js 15 (App Router), React 18, Ant Design 5, Recharts, dayjs, Vitest and React Testing Library.

## Run locally

The API must be running first. Set it up with the [backend README](https://github.com/suhail-z/sweety-backend/blob/raj_workings/README.md#run-locally), which also covers PostgreSQL and the seed.

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm ci
npm run dev
```

Open http://127.0.0.1:3000.

| Variable | Purpose | Default |
|---|---|---|
| `API_BACKEND_URL` | Where the Next.js server forwards `/api/*` requests (the backend origin) | `http://127.0.0.1:4000` |

The browser only talks to the UI's own origin. Next.js forwards the API calls to the backend, so the login cookies stay on one origin. Set the backend's `CORS_ORIGIN` to the URL you use to open the UI.

For a production build, run `npm run build` and then `npm start`.

## Run with Docker

The backend repository's `docker-compose.yml` builds this UI from the `raj_workings` branch using this repository's `Dockerfile`. It also starts PostgreSQL and the API. Clone the backend repository and run `docker compose up --build --wait`, then run `docker compose exec server node dist/seed/seed.js`. Open http://localhost:3000 to sign in.

## Run tests

```powershell
npm test
```

Vitest and React Testing Library cover the sign-up and login form, the readings form and validation, the reports page, the trend chart and the doctor's patient list.

## Pages

| Route | Who | What |
|---|---|---|
| `/signup`, `/login` | Everyone | Create an account and sign in with email or mobile number |
| `/readings` | Patient | Add, view, edit and delete readings, with pagination and a date range filter |
| `/reports` | Patient | Daily, month-to-date and previous-month reports with a trend chart |
| `/patients` | Doctor | Paginated patient list, with a modal showing details, glucose records and reports |

## Reports

- The selected report type and date live in the URL, for example `/reports?type=month-to-date&date=2026-11-04`.
- The UI sends the browser's time zone with its requests, so "today" and the future-date checks use the user's local calendar day.
- The picker disables future dates. The API also rejects future dates sent directly.
- Reports are refetched on every page load, so recent reading changes are included.
- The backend computes the averages. The UI displays them with one decimal.
- Month-to-date and previous-month reports include a glucose trend chart with daily averages, daily low-to-high ranges, a by-slot view and a data table.
- On the chart, days without readings are connected.

## Assumptions

- Validation messages in the readings form follow the assignment text. The backend enforces the same rules, so errors are still shown if the API is called directly.
- Glucose status colors are for display only. Below 70 mg/dL is low, 70 to 180 is in range and above 180 is high. These are placeholder thresholds, not medical advice.
- Doctors can view all patients, read-only. The reasoning is in the backend README.
