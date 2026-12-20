TallyGo – Smart Group Expense & Trip Management

TallyGo is a full-stack, AI-enabled group trip and expense management application designed to simplify shared travel expenses. It helps users manage trips, track group spending, split expenses, calculate balances, and find the minimum number of transactions required to settle debts.

Built as part of Tech Sprint 2.0, TallyGo extends the original Tech Week Sprint project into a complete application with Firebase integration, real-time data synchronization, public REST API integration, and an AI-powered chatbot.

 Features

1. Trip Management

- Create and manage group trips.
- Add and manage trip members.
- Track trip-related expenses.
- View active trip information through the Active Trip HUD.

2. Expense Management

- Add, edit, and delete expenses.
- Support for three expense-splitting methods:
  - Equal Split
  - Exact Amount Split
  - Percentage Split
- Track individual contributions and outstanding balances.

3. Smart Settlement Engine

- Automatically calculates how much each member owes.
- Identifies who needs to pay and who needs to receive money.
- Uses a minimum-transfer settlement approach to reduce the number of transactions.

4. Firebase Authentication

- Email and Password authentication.
- Google Sign-In integration.
- Protected application routes.
- Logout functionality.
- Authentication state shared across the application using React Context.

5. Firebase Realtime Database

- Stores trip and expense information in Firebase Realtime Database.
- Supports full CRUD operations (Create, Read, Update, Delete).
- Organizes data separately for each authenticated user.
- Synchronizes changes in real time across signed-in sessions.
- Includes database security rules to prevent users from accessing other users' data.
- Imports existing browser-local trip data into the user's Firebase account on first connection.

6. Public REST API Integration

- Integrates a public REST API to extend the application's functionality.
- Fetches external data dynamically.
- Includes loading, error, and empty states.

7. AI-Powered Chatbot

- Integrated Google Gemini API using Google AI Studio.
- Uses LangChain for AI integration.
- Implemented through a Next.js API route.
- Provides a chatbot interface with message history.
- Designed to answer questions relevant to the TallyGo application.
- API keys are stored securely in environment variables and are not committed to GitHub.

8. Additional Features

- Active Trip HUD for quick trip information.
- Browser notifications.
- Responsive and reusable user interface components.

 Technology Stack

Technology| Purpose
Next.js| Frontend and application framework
TypeScript| Type-safe development
Tailwind CSS| Styling and responsive UI
React Context API| Shared application and authentication state
Firebase Authentication| User authentication
Firebase Realtime Database| Real-time data storage
Google Gemini API| AI chatbot
LangChain| AI integration framework
Public REST API| External data integration
Git & GitHub| Version control and collaboration
Render| Application deployment

 Database Structure

TallyGo uses Firebase Realtime Database with user-specific data organization.

users/
  {uid}/
    trips/
      {tripId}/
        tripDetails
        members/
        expenses/

Each authenticated user has their own data under their Firebase UID.

Database security rules restrict read and write access to the authenticated account's own data.

 Environment Variables

Create a ".env.local" file in the project root using ".env.example" as a reference.

NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_DATABASE_URL=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

GEMINI_API_KEY=

Important: Never commit ".env.local" or expose API keys in the source code.

 Installation and Setup

Prerequisites

- Node.js installed.
- npm installed.
- Firebase project configured.
- Google Gemini API key.

Steps

1. Clone the repository

git clone <YOUR_GITHUB_REPOSITORY_URL>

2. Navigate to the project directory

cd TallyGo

3. Install dependencies

npm install

4. Configure environment variables

Copy ".env.example" to ".env.local" and add your Firebase configuration and Gemini API key.

5. Run the development server

npm run dev

6. Open the application

Visit:

http://localhost:3000

 Firebase Configuration

To configure Firebase:

1. Create a Firebase project.
2. Register a web application.
3. Create a Firebase Realtime Database.
4. Enable Email/Password and Google authentication providers.
5. Add the Firebase configuration to ".env.local".
6. Publish the provided "database.rules.json" security rules.
7. Add localhost and the deployed application domain to Firebase Authentication's authorized domains.

 Deployment

TallyGo is deployed using Render, with the GitHub repository connected to the deployment service.

- Source code is maintained in GitHub.
- Environment variables are configured through the deployment environment settings.
- Firebase and Gemini configurations are supplied through environment variables.
- The deployed application can be accessed through the Render deployment URL.

Live Application: [Insert your Render deployment link]

GitHub Repository: [Insert your GitHub repository link]

 Project Milestones

Milestone 1 – Planning and Foundation

- Product assumptions documentation.
- Design and implementation planning.
- Design system and wireframes.
- GitHub repository setup.
- GitHub issues and task distribution.
- Screenshots and implementation evidence.
- Initial Next.js application development.

Milestone 2 – Full-Stack and AI Integration

- Firebase Authentication with Email/Password and Google Sign-In.
- Firebase Realtime Database integration.
- User-specific data storage and security rules.
- Full CRUD functionality for trips and expenses.
- Public REST API integration.
- Google Gemini and LangChain chatbot.
- Environment variable configuration.
- Deployment using Render.

 Team Collaboration

TallyGo was developed collaboratively by a team of two members.

Both members contributed to the implementation through GitHub, including:

- Task distribution using GitHub Issues.
- Feature development.
- Meaningful commits.
- Branch-based development and Pull Requests.
- Integration and testing.

 Project Objective

The main objective of TallyGo is to make group travel expense management simple, transparent, and efficient. By combining real-time database synchronization, automated expense settlements, and AI assistance, the application provides a convenient solution for managing shared trip finances.

---

Project: TallyGo
Sprint: Tech Sprint 2.0
Category: Full-Stack Web Application with AI Integration
