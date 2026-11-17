# Falta 1 — Mobile

[![CI](https://github.com/JoseBaptistaSjr/lfg-volley-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/JoseBaptistaSjr/lfg-volley-mobile/actions/workflows/ci.yml)
![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

🇧🇷 [Leia em português](README.pt-BR.md)

**Falta 1** ("one player short" in Brazilian slang) is a mobile app that helps amateur volleyball players find nearby pickup games, fill empty spots and rate each other after playing.

**Find → Join → Play → Rate → Repeat.**

> ⚙️ Backend API: [lfg-volley-backend](https://github.com/JoseBaptistaSjr/lfg-volley-backend)

<p align="center">
  <img src="docs/screenshots/home.jpg" width="160" alt="Home: nearby matches with level and radius filters" />
  <img src="docs/screenshots/match.jpg" width="160" alt="Match details with Pix key, WhatsApp group and players" />
  <img src="docs/screenshots/create.jpg" width="160" alt="Create match form" />
  <img src="docs/screenshots/my-matches.jpg" width="160" alt="My matches: organized and participating" />
  <img src="docs/screenshots/profile.jpg" width="160" alt="Player profile with stats" />
</p>

<p align="center"><sub>Running in demo mode on Android (Expo Go)</sub></p>

---

## Features

|                        |                                                                                                                                                                               |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nearby games**       | List of upcoming matches around your location, with radius and skill-level filters, pull-to-refresh and infinite scroll                                                       |
| **Join or wait**       | One-tap join with a confirmation step. When a match is full, you join the waitlist and are promoted automatically when a spot opens                                           |
| **Organize**           | Create a match (2x2 to 6x6, min/max players, cost per player, Pix key, WhatsApp group). Then manage it: payment checklist, remove players, promote from the waitlist, cancel  |
| **Fair play**          | Leaving close to game time counts as a no-show, and the app warns you _before_ you confirm. Post-match blind ratings cover skill (relative to the declared level) and conduct |
| **Profile**            | Positions and level from onboarding, plus public stats: games played, skill and conduct votes, and a "usually cancels" badge                                                  |
| **"Notify me" alerts** | Get a push notification when a match is created within a radius you choose                                                                                                    |
| **Push notifications** | Match confirmed, spot opened, removed or cancelled. Tapping a notification opens the match, even from a cold start                                                            |
| **Privacy**            | The Pix key and WhatsApp link only show up for confirmed players                                                                                                              |

## Engineering highlights

- **Predictable async state.** The match store keeps a separate indicator for each context: first load, pull-to-refresh, pagination, details and mutations. A join therefore never triggers the list spinner, and late responses are discarded, so quickly switching filters or jumping between matches through a notification never shows stale data.
- **Business rules as pure functions.** Join/leave eligibility, no-show warnings, rating eligibility and match-form validation (including Brazilian money input like `15,50`) live in `src/utils` and are unit-tested.
- **Secure session storage.** The Supabase session is stored in the device keychain/keystore through a chunking adapter, because the session JSON is larger than SecureStore's 2 KB per-value limit. No AsyncStorage is involved.
- **Explicit UI states.** Location permission denied, permanently blocked, GPS unavailable, network error and empty results each get their own screen with a way out (retry, open settings, create a match).
- **One design system.** Every color comes from a single palette, and form fields, empty and error states are shared components.

## Architecture

```mermaid
flowchart LR
    Screens["Screens<br/>(Expo Router, app/)"]
    Stores["Zustand stores<br/>auth · match · my-matches<br/>organizer · rating · alert"]
    Services["Services<br/>(one per domain)"]
    Axios["Axios instance<br/>JWT + 401 interceptors"]
    Supabase["Supabase Auth SDK<br/>session in SecureStore"]
    API["NestJS API"]

    Screens --> Stores --> Services --> Axios --> API
    Axios -. "access token" .-> Supabase
    Screens -- "login / OTP / password" --> Supabase
```

- **Screens** render state and call store actions. They never call HTTP directly.
- **Stores** own state and loading/error flags.
- **Services** are thin, typed wrappers around the REST API and never hold state.
- **Navigation guard** (`useAuthRedirect`): signed out → login; signed in with an incomplete profile → onboarding; otherwise → tabs.

```mermaid
flowchart LR
    Login --> Home
    Register --> Verify["Verify e-mail<br/>(6-digit code)"] --> Password["Create password"] --> Onboarding["Onboarding<br/>city · level · positions"] --> Home
    Home["Home<br/>nearby matches"] --> Match["Match details"]
    Home --> Create["Create match"] --> Match
    Tabs["My matches · Profile · Alerts"] --> Match
```

## Tech stack

Expo SDK 58 · React Native 0.88 (New Architecture) · TypeScript · Expo Router · Zustand · Axios · Supabase Auth · Expo Notifications · Expo Location · Jest (`jest-expo`) + React Native Testing Library · ESLint + Prettier

---

## Getting started

The app runs locally with no accounts. All you need is Node 20, the [backend](https://github.com/JoseBaptistaSjr/lfg-volley-backend), and Expo Go or an emulator.

```bash
# 1. In the backend repo: API + database + demo data
docker compose up --build

# 2. In this repo
npm install
cp .env.example .env     # demo mode is on by default
npx expo start
```

The login screen lists the demo players: pick one and you're in. Open the app as different players to see both sides, such as organizer and participant.

Set `EXPO_PUBLIC_API_URL` in `.env` according to where the app runs:

| Running on                | `EXPO_PUBLIC_API_URL`                        |
| ------------------------- | -------------------------------------------- |
| iOS simulator             | `http://localhost:3000/api/v1` (default)     |
| Android emulator          | `http://10.0.2.2:3000/api/v1`                |
| Physical device (Expo Go) | `http://<your machine's LAN IP>:3000/api/v1` |

Demo mode pins your location to São Paulo, where the seeded matches are. Push notifications need an EAS build, because remote push was removed from Expo Go in SDK 53.

### With real authentication

Set `EXPO_PUBLIC_DEMO_MODE=false`, fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and run the API without `AUTH_MODE=demo`.

## Quality

```bash
npm run lint           # ESLint (eslint-config-expo)
npm run format:check   # Prettier
npm run typecheck      # tsc --noEmit
npm test               # 65 tests: business rules, stores, secure storage, components
npm run doctor         # dependencies aligned with the Expo SDK
```

CI runs all of the above on every push and pull request, plus a production Android bundle (Metro + Hermes) to catch build breaks early.

## Building the APK

Builds run on EAS. The `preview` profile produces an installable APK, and `production` produces an AAB for the Play Store. The full guide covers environment variables, Firebase Cloud Messaging for Android push and how to test push end to end. It's in Portuguese: [`docs/build-and-push.md`](docs/build-and-push.md).

```bash
npx eas-cli build --profile preview --platform android
```

---

## Project structure

```
app/                     # Expo Router routes
├── (auth)/              # login, register, verify, create-password, forgot-password
├── (tabs)/              # home, my-matches, profile
├── match/               # create, [id]
├── alerts/              # "notify me" alerts
├── profile/edit.tsx
└── onboarding.tsx
src/
├── components/          # ui/ (shared), match/, alert/, providers/ (push)
├── config/              # Supabase client, chunked SecureStore adapter
├── constants/           # palette, enums mirrored from the API, labels
├── hooks/               # useAuthRedirect, useCurrentLocation
├── services/            # one typed service per API domain
├── stores/              # Zustand stores
├── types/
└── utils/               # pure, tested business rules
```

## AI-assisted, spec-driven workflow

This app was built with [Claude Code](https://claude.com/claude-code), working from a written spec and under human direction:

- **[`CLAUDE.md`](CLAUDE.md)** is the operational spec: conventions, folder structure, state and service rules, the API contract, a roadmap with acceptance criteria and explicit guardrails (no `any`, no HTTP calls outside services, no components over 200 lines).
- **[`PROMPTS.md`](PROMPTS.md)** keeps the structured prompts used for each stage. Each one has the same sections: context, goal, constraints (git, line limits, platform-specific behaviour, things _not_ to remove), expected output and acceptance criteria. The prompts were drafted and then self-reviewed for ambiguity before execution.
- **Decisions are recorded first**, in [`docs/technical-decisions.md`](docs/technical-decisions.md) (Portuguese).
- **One stage per branch and pull request**, reviewed and merged by a human.

## License

[MIT](LICENSE) © José Baptista
