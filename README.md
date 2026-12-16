# TallyGo

TallyGo tracks group trips, shared expenses, and suggested settlements.

1. Run `npm ci` to install the locked dependencies.
2. To enable the chat assistant, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` to a valid Gemini API key. Keep this key private; it is only used by the server. You can optionally set `GEMINI_MODEL`; it defaults to `gemini-3.5-flash-lite`.
3. Run `npm run dev`.
4. Open http://localhost:3000

Trip and expense data is saved in this browser's local storage; it is not shared across browsers or devices. Shared UI state is managed with React Context API.

Features: trips, members, equal/exact/percentage expense splits, balances, minimum-transfer settlement engine, active-trip HUD, and browser notifications.

Milestone 1 planning and evidence:

- [Assumptions](./docs/milestone-1/ASSUMPTIONS.md)
- [Design and implementation](./docs/milestone-1/DESIGN.md)
- [GitHub issues](./docs/milestone-1/ISSUES.md)
- [Screenshots](./docs/milestone-1/screenshots/)
- [Wireframes](./docs/milestone-1/wireframes/)
