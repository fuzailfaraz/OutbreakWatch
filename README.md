# 🩺 Sehat Rabta · Outbreak Watch

An app that helps doctors spot possible disease outbreaks early. Patients report symptoms, and reports are grouped by area to flag unusual clusters.

## Features

**Patients** can report symptoms, answer follow-up questions and receive the doctor’s advice. Urdu text can be translated to English.

**Doctors** can review cases, see sector risk levels, record diagnoses and escalate alerts by email.

## How outbreak detection works

Reports of the same symptom in the same sector are counted over 72 hours.

| Similar reports | Risk |
|---|---|
| 1 | 🟢 Low |
| 2 or more | 🟡 Medium |
| 4 or more | 🔴 High |

Serious symptoms (diarrhea, vomiting, fever, skin rash) are raised to High one report earlier.

## Tech stack

- **App:** React, Vite, Tailwind CSS, Capacitor (Android)
- **API:** Node.js, Express
- **Database:** SQLite locally, or Firestore
- **AI:** Gemini, with built-in mock responses when no key is set

## Run locally

Backend:

```bash
cd Backend
npm install
cp .env.example .env
npm run seed
npm start
```

App, in a second terminal:

```bash
cd sehat_rabta_app
npm install
npm run dev
```

The seed creates demo accounts such as `doctor@demo.pk` and `rukhsana@demo.pk`.

See [`Backend/API.md`](Backend/API.md) for endpoints and [`Backend/FIREBASE.md`](Backend/FIREBASE.md) for Firestore setup.

## Disclaimer

This is a prototype with demo data. It is not a medical device and does not replace a doctor or public health authority.
