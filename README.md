# TallyGo

TallyGo tracks group trips, shared expenses, and suggested settlements.

1. Run `npm install` to install the locked dependencies.
2. Create a Firebase project and register a web app.
3. In Firebase Console, enable Email/Password and Google in Authentication → Sign-in method.
4. Copy `.env.example` to `.env.local` and fill in the web app's Firebase configuration values.
5. Add `localhost` and your deployed host to Firebase Authentication's authorized domains.
6. Run `npm run dev` and open http://localhost:3000

Firebase Authentication provides email/password accounts, Google sign-in, protected app routes, and logout. Auth state is shared through React Context. Trip and expense data remains in browser local storage, scoped to the signed-in account; it is not synced across browsers or devices. Existing trip data is migrated to the first account that signs in after authentication is configured. Shared trip UI state is managed with React Context API.

Features: trips, members, equal/exact/percentage expense splits, balances, minimum-transfer settlement engine, active-trip HUD, and browser notifications.

## Contributors

- Prahlad Kumar A
- Dhruva S Shetty

Milestone 1 planning and evidence:

- [Assumptions](./docs/milestone-1/ASSUMPTIONS.md)
- [Design and implementation](./docs/milestone-1/DESIGN.md)
- [GitHub issues](./docs/milestone-1/ISSUES.md)
- [Screenshots](./docs/milestone-1/screenshots/)
- [Wireframes](./docs/milestone-1/wireframes/)
