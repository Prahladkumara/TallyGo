# TallyGo

Full-Stack Group Expense and Trip Management Application

TallyGo is a full-stack application for managing group trips, tracking shared expenses, calculating individual balances, and generating optimized settlements. It integrates Firebase for authentication and real-time data persistence, a public REST API for external data, and Google Gemini with LangChain for AI assistance.

Tech Stack

- Frontend: Next.js, TypeScript, Tailwind CSS
- State Management: React Context API
- Authentication: Firebase Authentication
- Database: Firebase Realtime Database
- AI Integration: Google Gemini API, LangChain
- External Data: Public REST API
- Version Control: Git, GitHub
- Deployment: Render

Core Features

1. Authentication

- Email/Password authentication.
- Google OAuth sign-in.
- Protected routes and logout.
- Centralized authentication state using React Context.
- Firebase authentication state persistence.

2. Database and CRUD Operations

- Firebase Realtime Database integration.
- Full CRUD operations for trips, members, and expenses.
- User-specific data isolation using Firebase UID.
- Real-time synchronization using database listeners.
- Database security rules for authenticated user access.
- Migration of existing browser-local trip data to Firebase.

3. Expense Management

- Equal, exact, and percentage-based expense splitting.
- Dynamic balance calculation.
- Minimum-transfer settlement algorithm.
- Trip and member-level expense tracking.

4. Public REST API

- External API integration using HTTP requests.
- Asynchronous data fetching.
- Loading, error, and empty-state handling.

5. AI Chatbot

- Google Gemini API integration through Google AI Studio.
- LangChain for model interaction.
- Next.js API route as the backend endpoint.
- Contextual responses related to TallyGo.
- Chat interface with message history.
- API key management through environment variables.

System Architecture

             User Interface
                   |
              Next.js App
                   |
          React Context API
                   |
       +-----------+-----------+
       |           |           |
   Firebase    Public API   Next.js API
   Services                  Route
       |                       |
       |                  LangChain
       |                       |
       |                  Gemini API
       |
  Firebase Backend
       |
  +----+----------+
  |               |
Authentication  Realtime DB

Database Structure

users/
  {uid}/
    trips/
      {tripId}/
        tripDetails
        members/
        expenses/

- Data is partitioned using the authenticated user's UID.
- Firebase security rules enforce user-level access control.
- Realtime listeners synchronize database updates across sessions.

Environment Configuration

Create ".env.local" using ".env.example".

NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_DATABASE_URL=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

GEMINI_API_KEY=

Never commit ".env.local" or expose secret API keys in the repository.

Installation and Execution

1. Clone the Repository

git clone <YOUR_GITHUB_REPOSITORY_URL>
cd TallyGo

2. Install Dependencies

npm install

3. Configure Environment Variables

Copy ".env.example" to ".env.local" and configure Firebase and Gemini credentials.

4. Start Development Server

npm run dev

Application runs at "http://localhost:3000".

Firebase Setup

1. Create a Firebase project and register a web app.
2. Enable Email/Password and Google authentication.
3. Create a Realtime Database.
4. Configure the database URL and Firebase credentials.
5. Publish "database.rules.json".
6. Add localhost and the deployed domain to authorized authentication domains.

Deployment

- Platform: Render
- Source: GitHub repository
- Environment: Render environment variables
- Build: Next.js production build

Live Application: [Insert Render URL]

GitHub Repository: [Insert GitHub URL]

Development Milestones

Milestone 1 – Planning and Foundation

- Product assumptions and design system.
- Wireframes and UI planning.
- Next.js application setup.
- GitHub issues and task distribution.
- Initial implementation and reusable components.

Milestone 2 – Full-Stack Integration

- Firebase Authentication.
- Realtime Database and CRUD implementation.
- Public REST API integration.
- Gemini and LangChain chatbot.
- Environment configuration.
- Deployment using Render.

Team Collaboration

Developed by a team of two members using GitHub-based collaboration.

- Issue-based task management.
- Feature-specific development.
- Branches and Pull Requests.
- Meaningful commits from both contributors.
- Integration and testing.

---

Project: TallyGo
Sprint: Tech Sprint 2.0
Architecture: Full-Stack, Firebase-Backed, AI-Enabled Web Application
