# Coy Discover

Swipe-based Discover tab (Next.js 14 App Router, API routes, JSON-file persistence).

## Run
```
npm install
npm run dev     # http://localhost:3000 (use mobile view in devtools)
npm run reset   # wipe swipes/matches
```

## API
- `GET /api/feed` – profiles not yet swiped on
- `POST /api/swipe` `{profileId, direction: "like"|"pass"}` -> `{match, profile?}`
- `GET /api/matches` – mutual matches

## Privacy design (the core promise)
- 30 seeded profiles; 10 have a server-only `likesYou` flag (`lib/db.js`).
- That flag is stripped by `publicProfile()` before any response, so no endpoint can leak who liked you.
- Feed order is shuffled with a fixed seed independent of `likesYou`, so deck position leaks nothing.
- A match is created server-side only when you like AND `likesYou` is true. Passing never reveals anything.
- Swipes are idempotent: a swiped profile never reappears and can't be re-swiped to probe.
- State persists in `data/state.json` (written atomically). Note: needs a writable filesystem, so use SQLite/Postgres if deploying to serverless.
