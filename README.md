# TallyGo

TallyGo helps a group track shared trip expenses, see each member's balance, and calculate a short list of suggested settlement transfers. The app uses Firebase Authentication and stores trip data under each authenticated user's UID in Firebase Realtime Database.

## Live deployments

- **Vercel (recommended for chat):** [https://skillltallygoo.vercel.app/](https://skillltallygoo.vercel.app/)
- **Render:** [https://tallygo.onrender.com/](https://tallygo.onrender.com/)

Both deployments need the required Firebase configuration and the server-side `GEMINI_API_KEY` environment variable for the app and chatbot features. Use the Vercel deployment for a more responsive chatbot experience.

## Features

- Create trips with member names and a supported currency (INR, USD, EUR, GBP).
- Record expenses and split them equally, by exact amounts, or by percentages.
- View balances and minimum-transfer settlement suggestions.
- Mark one trip active and use the active-trip quick-add bar.
- Sign up and sign in with email/password or Google, and log out.
- Keep trip records isolated by Firebase user account and synchronized through Realtime Database.
- Ask the TallyGo assistant about app usage and the trip context supplied to chat. Chat uses a Next.js API route, LangChain, and Google Gemini.

## Requirements

- Node.js and npm.
- A Firebase project with a web app and Realtime Database.
- Firebase Authentication with Email/Password and Google providers enabled.
- A Gemini API key to use the chatbot.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the Firebase web app values and Gemini key (see [Environment variables](#environment-variables)).
3. In Firebase Console, create a Realtime Database and publish the repository's `database.rules.json` rules. These rules restrict access to the matching signed-in user's `users/{uid}` path; do not replace them with public read/write rules.
4. Enable Email/Password and Google in Firebase Authentication. Add `localhost` and any deployed host to the authorized domains.
5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000`.

Production build and server commands:

```bash
npm run build
npm start
```

## Environment variables

| Variable | Used by | Required | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Browser | Yes | Firebase web app configuration. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Browser | Yes | Firebase Authentication domain. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Browser | Yes | Firebase project ID. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Browser | Yes | Firebase web app ID. |
| `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | Browser | Yes | Realtime Database URL. |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Browser | No | Firebase storage bucket value. |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Browser | No | Firebase messaging sender ID. |
| `GEMINI_API_KEY` | Server only | For chat | Gemini credential read by `/api/chat`; never expose it through a `NEXT_PUBLIC_` variable or commit its value. |
| `GEMINI_MODEL` | Server only | No | Optional Gemini model override. If omitted, the API route uses its configured default. |

Firebase web configuration values prefixed with `NEXT_PUBLIC_` are sent to the browser. Database access must be protected by the Firebase rules; these values are not a substitute for authorization. Keep `.env.local` out of version control and place only blank variable names in `.env.example`.

## Data and access

Trip data is organized by user:

```text
users/{uid}/trips/{tripId}
users/{uid}/trips/{tripId}/expenses/{expenseId}
```

The Firebase client code uses the signed-in user's UID when reading and writing data. `database.rules.json` permits access only when the request is authenticated and the requested UID matches `auth.uid`. The current client supports creating, reading, and deleting trips and expenses, and updating a trip's active state. General editing of trip details and existing expenses is not implemented yet.

Existing browser-local trip data is imported into the signed-in account the first time it connects, when the account's database has no trips.

## Chat assistant

The chat UI sends requests to the app's `POST /api/chat` route. The route validates and limits messages and optional trip context, then calls Google Gemini through LangChain. Chat is available on both the [Vercel deployment](https://skillltallygoo.vercel.app/) and the [Render deployment](https://tallygo.onrender.com/); Vercel is the recommended link for a more responsive experience. Gemini response time still depends on the model and request size. Set `GEMINI_API_KEY` in each deployment's server environment to enable responses. Keep secrets server-side. The route currently does not verify a Firebase ID token itself, so server-side user verification is a remaining hardening task before relying on it as an authenticated endpoint.

## Public REST API status

A public third-party REST API integration is not currently implemented. The chat UI uses `fetch` to call TallyGo's own `/api/chat` route; that is an internal app endpoint, not a public REST API integration. Milestone 2 documents the requirement to select and integrate a relevant public API with visible loading, error, and empty states.

## Project scripts

- `npm run dev` — start the local development server.
- `npm run build` — create a production build.
- `npm start` — serve the production build.
- `npm run lint` — run the configured Next.js lint command.

## Milestone documentation

### Milestone 1

- [Product assumptions](./docs/milestone-1/PRODUCT-ASSUMPTIONS.md)
- [Design system and implementation](./docs/milestone-1/DESIGN-SYSTEM.md)
- [Wireframes](./docs/milestone-1/wireframes/)
- [Screenshots](./docs/milestone-1/screenshots/)

### Milestone 2

- [Milestone 2 overview](./docs/milestone-2/README.md)
- [Product assumptions and acceptance criteria](./docs/milestone-2/PRODUCT-ASSUMPTIONS.md)
- [System design](./docs/milestone-2/SYSTEM-DESIGN.md)
- [Wireframes](./docs/milestone-2/wireframes/)
