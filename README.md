# Ralahami (රාළහාමි · ராளஹாமி) — Sri Lanka Civic Companion

> **"No more wasted days at Battaramulla. Ask Ralahami first."**

Built for **DevFest Sri Lanka 2026 — AI Kasthiram** (Track: *Government Digitalisation*).

---

## Why Ralahami Exists
Every Sri Lankan citizen has faced the same broken bureaucracy: conflicting instructions, dead phone numbers printed on receipts (that only connect on one mobile carrier), appointment QR codes hidden inside office walls, and confusing `.gov.lk` websites.

**Ralahami** replaces generic "AI assistant" chatbots with a warm, street-smart, trilingual (**English / සිංහල / தமிழ்**) Sri Lankan civic companion that handles **any** government workload:
1. **Verified `.gov.lk` & Open-World Grounded Workflows**: Pre-audited workflows (e.g., 2001+ Direct-to-MFA online A/L attestation vs. pre-2001/physical stamp Pelawatta → eChannelling → Suhurupaya 16th Floor) plus **Open-World Grounded GenUI** for any Sri Lankan ministry, tax, EPF, ROC, or land workload.
2. **9 Schema-Driven Generative UI (GenUI) Cards**: Interactive Decision Triage pills, Trap Alerts, Bag-Packing Journey Planners (with `.ics` calendar & WhatsApp checklist export), OpenStreetMap Office Route Maps, Trilingual Counter Phrases (`speechSynthesis` read-aloud), Live `.gov.lk` Link Health Badges, Receipt Diagnosis, Offline Pre-Visit Passes, and Follow-Up Chips.
3. **Zero-Leak Privacy by Design**: Unconditional NIC/Passport/Mobile/Email/Card masking (`guardrails.py`), RAM-only receipt scanning (`POST /api/scan-document`), zero server chat logging, and 1-tap client device wipe.
4. **Civic Accountability (`/transparency` & `/admin`)**: Live `.gov.lk` portal health probing, citizen-reported broken numbers/links, and a token-gated Zero-PII Moderator Console (`/admin`).

---

## Running Locally

### 1. Backend (Python FastAPI + Google ADK)
```powershell
cd d:\Projects\devfest2026\backend
copy .env.example .env
# Add your GEMINI_API_KEY in .env (from Google AI Studio)
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Run evaluation & privacy regression tests:
```powershell
cd d:\Projects\devfest2026\backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend (Next.js 15 PWA on Bun)
```powershell
cd d:\Projects\devfest2026\frontend
bun install
bun run dev
```

Or launch **both** Backend (`:8000`) and Frontend (`:3000`) together from the project root with Bun:
```powershell
cd d:\Projects\devfest2026
bun run dev
```
- Citizen Workspace: `http://localhost:3000`
- Broken Gov Radar: `http://localhost:3000/transparency`
- Moderator Console: `http://localhost:3000/admin` (default dev token: `ralahami-civic-admin`)

See [PROJECT_REPORT.md](./PROJECT_REPORT.md) for the complete file inventory and end-to-end testing checklist.
