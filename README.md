# TallyGo

TallyGo tracks group trips, shared expenses, and suggested settlements.

1. Run `npm ci` to install the locked dependencies.
2. Run `npm run dev`.
3. Open http://localhost:3000

Trip and expense data is saved in this browser's local storage; it is not shared across browsers or devices. Shared UI state is managed with React Context API.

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
