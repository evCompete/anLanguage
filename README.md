# anLanguage

A wiki and repository for the **Aaniiih Nakoda** language. Browse entries, search content, and upload text, audio, and video. Designed for language preservation and community use, with support for multiple Indigenous languages.

## Tech Stack

| Layer     | Technology                   |
| --------- | ---------------------------- |
| Frontend  | React 18, TypeScript, Vite    |
| Database  | Firebase Firestore           |
| Storage   | Firebase Storage             |
| Auth      | Firebase Auth                |
| Hosting   | Firebase Hosting             |
| Search    | Client-side (Algolia planned)|

## Prerequisites

- **Node.js** 18+
- **npm** 9+
- **Firebase CLI** (`npm install -g firebase-tools`)

## Local Setup

1. **Clone and install**

   ```bash
   git clone <repo-url>
   cd anLanguage
   npm install
   ```

2. **Environment variables**

   Copy `.env.staging` to `.env.staging.local` (or `.env.production` to `.env.production.local`) and fill in your Firebase config. See [Environment Variables](#environment-variables) below.

3. **Run locally**

   ```bash
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173).

## Environment Variables

All client-side variables must be prefixed with `VITE_` to be exposed.

| Variable                      | Description                         |
| ----------------------------- | ----------------------------------- |
| `VITE_FIREBASE_API_KEY`      | Firebase API key                    |
| `VITE_FIREBASE_AUTH_DOMAIN`  | Auth domain (e.g. `project.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID`   | Firebase project ID                |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket name              |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Messaging sender ID          |
| `VITE_FIREBASE_APP_ID`       | Firebase app ID                    |
| `VITE_FIREBASE_ENV`          | `staging` or `production`          |

**Where to get these:** Firebase Console → Project Settings → General → Your apps → SDK setup and configuration.

## Firebase Setup

1. Create two Firebase projects: `anlanguage-staging` and `anlanguage-production`.
2. Enable **Authentication** (Email/Password).
3. Create **Firestore** and **Storage** in each project.
4. Add a web app in each project to obtain the config values.
5. Fill in `.env.staging.local` and `.env.production.local`.

## Scripts

| Script              | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start dev server                     |
| `npm run build`     | Production build (default env)       |
| `npm run build:staging` | Build for staging environment |
| `npm run build:production` | Build for production environment |
| `npm run lint`      | Run ESLint                           |
| `npm run preview`   | Preview production build locally     |

## Deployment

1. **Select project**

   ```bash
   firebase use staging   # or: firebase use production
   ```

2. **Build**

   ```bash
   npm run build:staging   # or: npm run build:production
   ```

3. **Deploy**

   ```bash
   firebase deploy
   ```

This deploys Firestore rules, Storage rules, and Hosting.

## Project Structure

```
anLanguage/
├── src/
│   ├── components/     # Reusable UI components
│   ├── contexts/       # React contexts (e.g. AuthContext)
│   ├── hooks/          # Custom hooks
│   ├── pages/           # Page components
│   ├── services/        # Firebase and API clients
│   ├── types/           # TypeScript interfaces
│   ├── config/          # Firebase initialization
│   └── utils/           # Shared utilities
├── docs/                # Architecture and setup docs
├── firebase.json
├── .firebaserc
└── .env.staging / .env.production
```

For more detail, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to work on this project.
