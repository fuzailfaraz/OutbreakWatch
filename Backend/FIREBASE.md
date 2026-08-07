# Switching the backend to Firestore

The server auto-detects its database. With **no** Firebase credentials it runs on local
SQLite (`outbreak.db`). As soon as valid credentials are present it uses **Firestore** —
no code changes, the API contract is identical.

## One-time setup

1. Go to the [Firebase Console](https://console.firebase.google.com/) → **Add project**
   (or reuse the one your Flutter app already uses).
2. In the project, open **Build → Firestore Database → Create database**
   (start in *test mode* for the hackathon — it's the fastest).
3. **Project settings → Service accounts → Generate new private key.** This downloads a
   JSON file.
4. Save that file as **`serviceAccountKey.json`** in the project root
   (`gdgHack-backend/serviceAccountKey.json`). It's already in `.gitignore` — never commit it.

That's it. Restart the server and it will report `Database: firestore`.

## Verify

```bash
npm run seed     # writes the demo data into Firestore
npm start        # console prints "Database: firestore"
curl http://localhost:4000/api/health   # -> {"ok":true,"db":"firestore",...}
```

## Alternatives to the key file

Instead of the JSON file you can set env vars in `.env`:

- `GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json` — path to the key file, or
- `FIREBASE_SERVICE_ACCOUNT={...}` — the entire JSON pasted as one line (handy for cloud hosts
  like Render/Railway where you can't upload a file), plus `FIREBASE_PROJECT_ID=your-id`.

## Forcing a backend

- `DB_BACKEND=firestore` — fail loudly if creds are missing (don't silently fall back).
- `DB_BACKEND=sqlite` — stay on SQLite even if a key file is present (useful for local dev).

## Notes for the hackathon

- The demo dataset is tiny, so the Firestore code fetches collections and filters in memory —
  this deliberately avoids needing any composite indexes. Fine at demo scale; revisit for volume.
- Test-mode Firestore rules are open. That's acceptable for a demo but **not** for anything real.
- Because the Flutter app talks only to this REST API (not Firestore directly), your frontend
  teammate does **not** need Firebase set up on their side for this architecture.
