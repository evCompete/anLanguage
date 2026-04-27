# anLanguage Architecture

This document describes the structure and data flow of the anLanguage wiki application.

## Folder Structure

```
anLanguage/
├── src/
│   ├── components/      # Reusable UI (Layout, EntryCard, ProtectedRoute)
│   ├── config/          # Firebase initialization
│   ├── contexts/        # React context providers (AuthContext)
│   ├── hooks/           # Custom hooks (useAuth, useEntries, useLanguages)
│   ├── pages/           # Route-level components
│   ├── services/        # Firebase and API clients
│   ├── types/           # TypeScript interfaces
│   └── utils/           # Pure utility functions
├── docs/                # Project documentation
├── firestore.rules      # Firestore security rules
├── storage.rules        # Firebase Storage rules
├── firebase.json
└── .firebaserc          # Firebase project aliases
```

| Layer | Purpose |
|-------|---------|
| **components** | Reusable UI pieces used across pages |
| **config** | App-wide configuration (Firebase app init) |
| **contexts** | Global state (auth) |
| **hooks** | Shared logic for data fetching and state |
| **pages** | Screen components; one per route |
| **services** | All Firebase/API access; no direct Firestore in components |
| **types** | Centralized TypeScript definitions |
| **utils** | Pure, stateless helper functions |

## Data Model

### Firestore Collections

**entries**

| Field | Type | Description |
|-------|------|-------------|
| title | string | Entry title |
| content | string | Markdown content or transcript |
| type | "text" \| "audio" \| "video" | Content type |
| tags | string[] | User-generated tags |
| mediaUrls | string[] | Storage URLs for audio/video |
| slug | string | URL-safe identifier (unique per language) |
| language | string | Language slug (e.g. "aaniiih", "nakoda") |
| createdAt | Timestamp | |
| updatedAt | Timestamp | |
| createdBy | string | Firebase Auth UID |

**languages**

| Field | Type | Description |
|-------|------|-------------|
| name | string | Display name (e.g. "Aaniiih", "Nakoda") |
| slug | string | URL-safe identifier |
| createdAt | Timestamp | |

**tags** (optional, for future autocomplete)

| Field | Type | Description |
|-------|------|-------------|
| name | string | |
| usageCount | number | |
| createdBy | string | Auth UID of creator; required for contributor writes per [firestore.rules](../firestore.rules) |

### Firebase Storage Paths

```
/{env}/audio/{entryId}/{filename}
/{env}/video/{entryId}/{filename}
```

- `env` = staging or production (from `VITE_FIREBASE_ENV`)

## Auth Flow

```mermaid
flowchart TB
    subgraph Public [Public Access]
        Browse[Browse entries]
        Search[Search]
    end

    subgraph Auth [Authenticated Contributors]
        Login[Login via Firebase Auth]
        Upload[Upload / Create entries]
    end

    subgraph Backend [Firebase]
        Firestore[(Firestore)]
        Storage[Storage]
    end

    Public --> Firestore
    Auth --> Login
    Login --> Upload
    Upload --> Firestore
    Upload --> Storage
```

- **Public read**: Anyone can browse entries, search, view pages
- **Write**: Requires Firebase Auth sign-in; Firestore/Storage rules enforce `request.auth != null`

## Routing

| Path | Component | Access |
|------|-----------|--------|
| `/` | HomePage | Public |
| `/search` | SearchPage | Public |
| `/page/:language/:slug` | WikiPage | Public |
| `/login` | LoginPage | Public |
| `/admin/upload` | UploadPage | Protected (auth required) |

## Entry Creation Flow

```mermaid
sequenceDiagram
    participant User
    participant UploadPage
    participant Firestore
    participant Storage

    User->>UploadPage: Fill form, submit
    UploadPage->>Firestore: createEntry (metadata, mediaUrls: [])
    Firestore-->>UploadPage: entry id
    alt type is audio or video
        UploadPage->>Storage: upload files
        Storage-->>UploadPage: download URLs
        UploadPage->>Firestore: updateEntry(id, { mediaUrls })
    end
    UploadPage->>User: Navigate to /page/:language/:slug
```

## Environment Configuration

Builds are environment-specific:

- `npm run build:staging` → uses `.env.staging` (and `.env.staging.local` if present)
- `npm run build:production` → uses `.env.production` (and `.env.production.local` if present)

Vite loads env based on `--mode`; `VITE_FIREBASE_*` variables are injected at build time.
