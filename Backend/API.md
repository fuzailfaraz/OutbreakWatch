# Outbreak Watch — API Contract

Base URL (Android emulator → host machine): `http://10.0.2.2:4000`
Base URL (real phone on same Wi-Fi): `http://<your-machine-LAN-IP>:4000`
All bodies are JSON. Auth endpoints return a `token`; send it on every other call as:

```
Authorization: Bearer <token>
```

Risk levels: `green` | `yellow` | `red` (labelled `Low` | `Medium` | `High`). Report status: `new` | `diagnosed`.
Roles: `patient` (reporter — submits reports) and `doctor` (overseer — sees clusters, dashboard, analysis; diagnoses; escalates and emails alerts).

---

## Meta / health (no auth)

### `GET /api/health`
```json
{ "ok": true, "app": "Nigehban — Outbreak Watch", "db": "sqlite", "ai": "mock" }
// "db" is "sqlite" or "firestore"; "ai" is "mock" or "gemini" (when a key is set)
```

### `GET /api/meta`
Use this to populate dropdowns.
```json
{
  "sectors": ["Soan Gardens", "Bahria Town", "DHA Phase 2", "G-11", "F-10", "I-8", "Bani Gala"],
  "symptoms": ["Diarrhea", "Vomiting", "Fever", "Cough", "Body aches", "Skin rash", "Headache", "Abdominal pain"],
  "roles": ["patient", "doctor"],
  "risk_levels": ["green", "yellow", "red"],
  "risk_labels": ["Low", "Medium", "High"]
}
```

---

## Auth

### `POST /api/auth/register`
```json
// request  (role: "patient" | "doctor")
{ "name": "Rukhsana Bibi", "email": "rukhsana@demo.pk", "role": "patient" }
// response 201
{ "token": "…", "user": { "id": "…", "name": "…", "email": "…", "role": "patient" } }
```

### `POST /api/auth/login`
```json
// request
{ "email": "rukhsana@demo.pk" }
// response 200  (same shape as register)
```
Seeded logins: `doctor@demo.pk` (doctor), `rukhsana@demo.pk` / `imran@demo.pk` / `sana@demo.pk` / `bilal@demo.pk` (patients).

---

## Reports

### `POST /api/reports`  (patient) — **Capture**
```json
// request
{
  "symptoms": ["Diarrhea", "Vomiting"],   // must come from meta.symptoms
  "sector": "Soan Gardens",                // must come from meta.sectors
  "description": "Watery stools since yesterday",
  "language": "ur",                        // optional "ur"|"en"; if "ur" the note is auto-translated
  "reported_date": "2026-08-08T09:00:00Z"  // optional, defaults to now
}
// response 201 -> full report object (see shape below)
```
When `language` is `ur`, the server keeps the original in `description` and stores the English
translation in `description_en` (needs a live Gemini key; without one, `description_en` = original).

### `GET /api/reports?status=new&sector=Soan%20Gardens`
Doctor: all reports. Patient: only their own. Filters optional. Returns an array of report objects.

### `GET /api/reports/:id`
Single report object.

**Report object shape:**
```json
{
  "id": "…",
  "patient_id": "…",
  "patient_name": "Rukhsana Bibi",
  "sector": "Soan Gardens",
  "symptoms": ["Diarrhea", "Vomiting"],
  "description": "…",
  "description_en": "…",         // English translation (or copy of description)
  "language": "en",              // "en" | "ur"
  "reported_date": "2026-08-08T09:00:00Z",
  "status": "new",
  "disease": null,
  "advice": null,
  "ai_questions": null,          // array of strings once generated
  "ai_answers": null,            // whatever the patient submits
  "created_at": "…",
  "updated_at": "…"
}
```

### `POST /api/reports/:id/ai-questions`  (doctor) — **AI-assisted Q&A**
No body. Generates follow-up questions for the patient and stores them on the report.
```json
{ "source": "mock", "questions": ["How many days…", "Has anyone else…", "…"] }
```

### `POST /api/reports/:id/ai-answers`  (patient)
```json
// request — answers can be an array or an object keyed by question
{ "answers": ["3 days", "Yes, my neighbor too", "…"] }
// response -> updated report object
```

### `PATCH /api/reports/:id`  (doctor) — **Diagnose**
```json
// request
{ "disease": "Gastroenteritis", "advice": "ORS and hydration; return if fever spikes" }
// response -> updated report object with status "diagnosed"
```

---

## Clusters — **Detect Patterns + Judge Severity**

### `GET /api/clusters`  (doctor)
```json
{
  "clusters": [
    {
      "id": "soan-gardens||diarrhea",
      "sector": "Soan Gardens",
      "symptom": "Diarrhea",
      "case_count": 4,
      "window_hours": 72,
      "risk_level": "red",
      "risk_label": "High",
      "reason": "4 reports of Diarrhea in Soan Gardens within the last 72 hours indicate a likely localized outbreak. This is a clinically serious symptom. Recommend immediate investigation of the local water supply and sanitation.",
      "latest_report": "2026-08-08T…"
    }
  ],
  "generated_at": "…"
}
```

---

## AI analysis — **the AI epidemiologist** (reasoning over the buffer)

### `GET /api/analysis`  (doctor)
Feeds the recent reports buffer (last 48h, capped) to Gemini, which detects spatial-temporal
clusters and explains them. Falls back to a deterministic mock (no key needed) that mirrors the
cluster engine — detection never depends on a live key.
```json
{
  "buffer_size": 13,
  "source": "mock",                 // "gemini" when a key is set
  "generated_at": "…",
  "overall_risk": "High",           // Low | Medium | High
  "summary": "1 active cluster detected across 1 sector. Highest risk: High in Soan Gardens (Diarrhea).",
  "clusters": [
    {
      "sector": "Soan Gardens",
      "symptom": "Diarrhea",
      "case_count": 6,
      "risk": "High",
      "reasoning": "6 reports of Diarrhea in Soan Gardens within the last 72 hours…",
      "action": "Immediate water-quality testing of the supply serving Soan Gardens; inspect sanitation and nearby food vendors."
    }
  ]
}
```

## AI translate — **Urdu → English** (bilingual support)

### `POST /api/ai/translate`  (any authenticated user)
```json
// request
{ "text": "بخار اور کھانسی", "source_lang": "ur" }
// response
{ "source": "gemini", "original": "بخار اور کھانسی", "english": "Fever and cough", "translated": true }
```
Without a Gemini key: `translated:false` and `english` echoes the original (no offline translation).

---

## Dashboard — **Visualize** (the map)

### `GET /api/dashboard`  (doctor)
```json
{
  "sectors": [
    { "sector": "Soan Gardens", "risk_level": "red", "risk_label": "High", "total_cases": 6, "top_symptom": "Diarrhea", "clusters": [ … ] },
    { "sector": "Bahria Town", "risk_level": "yellow", "risk_label": "Medium", "total_cases": 4, "top_symptom": "Fever", "clusters": [ … ] },
    { "sector": "G-11", "risk_level": "green", "risk_label": "Low", "total_cases": 1, "top_symptom": null, "clusters": [ … ] }
  ],
  "flagged_clusters": [ /* only yellow + red clusters */ ],
  "generated_at": "…"
}
```
Color each sector on the map by `risk_level`. `flagged_clusters` drives the "flagged" list. Before/after an alert: call this before raising an escalation and again after.

---

## Escalations — **Decide & Act**

### `POST /api/escalations`  (doctor)
```json
// request
{ "cluster_id": "soan-gardens||diarrhea" }   // id from GET /api/clusters
// response 201
{
  "source": "mock",
  "escalation": {
    "id": "…",
    "sector": "Soan Gardens",
    "symptom": "Diarrhea",
    "case_count": 4,
    "risk_level": "red",
    "risk_label": "High",
    "reason": "…",
    "action": "Immediate water-quality testing of the supply serving Soan Gardens…",
    "report_body": "OUTBREAK ALERT — District Health Office…",  // full text to show/send
    "created_by": "…",
    "status": "sent",
    "created_at": "…"
  }
}
```

### `POST /api/escalations/:id/send-email`  (doctor) — **email the alert to an official**
```json
// request
{ "to": "dho.islamabad@health.gov.pk" }
// response
{
  "delivery": { "sent": false, "simulated": true, "to": "dho.islamabad@health.gov.pk", "from": "nigehban-alerts@demo.pk" },
  "escalation": { "…": "…", "recipient_email": "…", "email_status": "simulated", "emailed_at": "…" }
}
```
`email_status` is `sent` when SMTP is configured, otherwise `simulated` (logged, still succeeds).
Configure SMTP via `SMTP_HOST/PORT/USER/PASS` in `.env` to send for real.

### `GET /api/escalations`  (doctor)
Array of escalation objects, newest first — the history of alerts sent to officials.

---

## Errors
Standard shape: `{ "error": "message", ...extra }`. Status codes: 400 bad input, 401 missing/invalid token, 403 wrong role, 404 not found, 502 AI failure.
