# Contributing to anLanguage

This guide is for developers working on the anLanguage wiki, including handoff and future maintenance.

## Getting Started

1. **Clone and install**

   ```bash
   npm install
   ```

2. **Environment setup**

   - Copy `.env.staging` to `.env.staging.local` (or `.env.production` to `.env.production.local`)
   - Fill in Firebase config values (see [README.md](README.md#environment-variables))
   - Never commit `.env.*.local` files

3. **Run locally**

   ```bash
   npm run dev
   ```

4. **Lint**

   ```bash
   npm run lint
   ```

## Branching & Git Workflow

- **main**: Production-ready code; deploy to production from here
- **develop** or **staging**: Integration branch for staging deploys; merge feature branches here first

Create feature branches: `feature/description` or `fix/description`

### Commit Messages (Conventional Commits)

Use clear, consistent prefixes:

- `feat: add X` – new feature
- `fix: resolve X` – bug fix
- `docs: update README` – documentation
- `refactor: simplify X` – refactor without behavior change
- `chore: update deps` – tooling, dependencies, config

## Code Style

- Follow the project’s Cursor rules in `.cursor/rules/`
- Run ESLint; fix reported issues before committing
- Use TypeScript strictly; avoid `any`
- Keep components and modules focused on a single responsibility

## Where to Put Things

| What | Location |
|------|----------|
| New page/screen | `src/pages/` |
| Reusable UI | `src/components/` |
| Shared data-fetching or auth logic | `src/hooks/` |
| Firebase/API calls | `src/services/` |
| New types | `src/types/` (export from `types/index.ts`) |
| Pure helpers | `src/utils/` |
| App config | `src/config/` |

## Firebase & Security

- **Never commit** Firebase service account keys, API keys, or secrets
- Use `.env.*.local` for local config; these are gitignored
- When changing Firestore or Storage usage, update `firestore.rules` and `storage.rules` as needed

## Deploying

### Staging

```bash
firebase use staging
npm run build:staging
firebase deploy
```

### Production

```bash
firebase use production
npm run build:production
firebase deploy
```

Always deploy to staging first and verify before production.

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for structure, data flows, and routing.
