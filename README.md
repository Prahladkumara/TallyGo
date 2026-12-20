# TallyGo

TallyGo tracks group trips, shared expenses, and suggested settlements.

1. Run `npm ci` to install the locked dependencies.
2. Create a Firebase project, register a web app, and create a Realtime Database.
3. In Firebase Console, enable Email/Password and Google in Authentication → Sign-in method.
4. Copy `.env.example` to `.env.local` and fill in the web app's Firebase configuration values, including the Realtime Database URL.
5. In Realtime Database → Rules, publish the rules from `database.rules.json`. They restrict each account to its own data under `users/{uid}`; do not use public read/write rules.
6. Add `localhost` and your deployed host to Firebase Authentication's authorized domains.
7. To enable the chat assistant, set `GEMINI_API_KEY` in `.env.local` to a Google AI Studio API key. Keep it private; it is only used by the server. `GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash-lite`.
8. Run `npm run dev` and open http://localhost:3000

Firebase Authentication provides email/password accounts, Google sign-in, protected app routes, and logout. Auth state is shared through React Context. Trips and expenses are stored in Firebase Realtime Database under the signed-in account and update live across that account's sessions. Existing browser-local trip data is imported into the signed-in account's database the first time it connects. Shared trip UI state is managed through React Context.

Features: trips, members, equal/exact/percentage expense splits, balances, minimum-transfer settlement engine, active-trip HUD, and browser notifications.

The chat assistant uses LangChain with Google Gemini. Chat requests include summaries of saved trips and the full expenses for the open trip (or active trip on the home page). Do not send information in chat unless you are comfortable sharing that trip context with Google Gemini.

Milestone 1 planning and evidence:

- [Assumptions](./docs/milestone-1/ASSUMPTIONS.md)
- [Design and implementation](./docs/milestone-1/DESIGN.md)
- [GitHub issues](./docs/milestone-1/ISSUES.md)
- [Screenshots](./docs/milestone-1/screenshots/)
- [Wireframes](./docs/milestone-1/wireframes/)
