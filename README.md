# TallyGo

TallyGo tracks group trips, shared expenses, and suggested settlements.

1. Run `npm ci` to install the locked dependencies.
2. To enable the chat assistant, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` to a valid Gemini API key. Keep this key private; it is only used by the server. You can optionally set `GEMINI_MODEL`; it defaults to `gemini-3.5-flash-lite`.
3. Run `npm run dev`.
4. Open http://localhost:3000

Trip and expense data is stored in the `trips` collection in Firebase Realtime Database and synchronized live across connected clients. Existing trips in browser local storage are imported once when the Firebase database is empty. Shared UI state is managed with React Context API.

The database URL is configured in `lib/trip-storage.js`. Configure Realtime Database security rules before using the app: database access must allow the app's requests, and production deployments should require authenticated users rather than exposing trip data publicly. The app does not configure Firebase Authentication.

When a user sends a chat message, TallyGo includes summaries of saved trips and the full details of the trip currently open (or the active trip on the home page) with the request to the configured Gemini API. Do not enter trip information in chat unless you are comfortable sending that context to the AI service.

Features: trips, members, equal/exact/percentage expense splits, balances, minimum-transfer settlement engine, active-trip HUD, and browser notifications.

Milestone 1 planning and evidence:

- [Assumptions](./docs/milestone-1/ASSUMPTIONS.md)
- [Design and implementation](./docs/milestone-1/DESIGN.md)
- [GitHub issues](./docs/milestone-1/ISSUES.md)
- [Screenshots](./docs/milestone-1/screenshots/)
- [Wireframes](./docs/milestone-1/wireframes/)
