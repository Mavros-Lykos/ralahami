# Ralahami (රාළහාමි · ராளஹாமி)

Sri Lanka civic companion for DevFest Sri Lanka 2026, AI Kasthiram, Government Digitalisation.

Ask Ralahami before you pay the bus fare. A hand-audited government journey is stamped **Hand-audited**. A live search is stamped **Search-grounded**. A workload with no file and no search is stamped **Unknown**, and the app refuses to invent a fee.

## What a judge should see

Open the home page and **Continue** to the desk. Ask for any of the six checked offices — passport, NIC, driving licence, police clearance, birth certificate, or A/L attestation.

1. The reply is the checked file for that office, not a guess about a mobile network or a one-off trap from another errand.
2. Journey, map, counter phrase, and readiness pass cards follow, each stamped with the audited file and the date it was last checked. Warnings appear only when that file contains them.
3. The counter card is meant to be shown to the clerk. Sinhala and Tamil are on the screen. Spoken audio is only a helper.
4. Share the checklist to WhatsApp, or save the pass on the device.

Six workflows are hand-audited: A/L attestation, passport, NIC, driving licence, police clearance, birth certificate. Anything else goes through the Google ADK coordinator (`service_navigator` + `transparency_auditor`) when `GEMINI_API_KEY` is set, then through Gemini Search. If neither runs, the card says the fee is unknown.

Audited steps are drawn from those files. The model is not allowed to rewrite them.

## Run locally

Backend:

```powershell
cd backend
copy .env.example .env
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Put a Gemini API key in `backend/.env` for live search, receipt reading, and the ADK coordinator. The six audited journeys still run without it.

Frontend:

```powershell
cd frontend
bun install
bun run dev
```

Or both from the repo root: `bun run dev`.

- Public site: http://localhost:3000
- Civic desk: http://localhost:3000/desk
- Broken Gov Radar: http://localhost:3000/transparency
- Moderator desk: http://localhost:3000/admin (sign in with the first owner from `ADMIN_BOOTSTRAP_USERNAME` / `ADMIN_BOOTSTRAP_PASSWORD` in the server environment)

Tests:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

## Privacy

NIC, passport, mobile, email, and card numbers are masked before a model sees them. Receipt photos are processed in memory and not stored. The moderator console does not show chat transcripts.

Do not commit `backend/.env` or a Firebase admin SDK JSON. Both are gitignored.
