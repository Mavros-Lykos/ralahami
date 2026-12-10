# Ralahami (රාළහාමි · ராளஹாமி)

Ralahami is a civic desk for government errands in Sri Lanka. A person asks in Sinhala, Tamil, or English, and gets the office, the documents, and the fee warning before they pay the bus fare.

It is an independent helper. It is not the Government of Sri Lanka, and it does not submit a form, take a payment, or read an application status.

The desk is a web app. It runs in a phone or computer browser and can be installed from that browser. Saved passes stay on the device and can be opened offline. A new question still needs a connection.

## What you get

- A checked file for a known office, answered without calling a model.
- A search-grounded card when the question is outside those files, using the Gemini API and official pages.
- An unknown card, with no guessed fee, when the evidence is not there.
- A source-conflict card when official pages disagree, instead of one invented amount.
- Journey steps, a counter sentence to show the clerk, a day-of bag list, and a pass saved on the device.
- Broken Gov Radar for dead numbers and links, and a moderator desk that can close a report when the file is fixed.

Every card is stamped **Hand-audited**, **Search-grounded**, or **Unknown**, with the date the file was last checked when that date exists.

## Checked journeys

| File | What it covers |
| --- | --- |
| `passport-application` | First passport and renewal |
| `nic-application` | National identity card |
| `driving-license` | Driving licence |
| `revenue-licence` | Vehicle revenue licence, kept apart from the driving licence |
| `police-clearance` | Police clearance certificate |
| `birth-certificate` | Birth, marriage, and death certificate copies |
| `al-certificate-attestation` | A/L certificate attestation |
| `business-name` | Sole-trader business name at the Divisional Secretariat |
| `company-registration` | Company registration |
| `start-a-business` | The choice between those business counters |
| `epf-balance` | Employees' Provident Fund |
| `etf-balance` | Employees' Trust Fund |

Look-alike offices stay apart. A business name is not a company. EPF is not ETF.

## How an answer is made

1. The desk masks identity numbers, passport numbers, personal mobiles, emails, and card numbers, and it blocks prompt injection.
2. If the question matches a checked file, that file is the answer. Gemini is not called, and it cannot rewrite the steps.
3. If there is no checked file, the Gemini API searches official pages through the Google GenAI SDK. A fee or a phone number is kept only when the cited page supports it.
4. A receipt or letter is read in memory and is not stored.
5. Voice input and read-aloud use the browser on the device. The written card is what you show the clerk.

## Run it locally

You need Python 3.11, [Bun](https://bun.sh), and a Gemini API key only if you want live search or receipt reading. The checked journeys run without a key.

```powershell
copy backend\.env.example backend\.env
```

Put your key in `backend/.env` as `GEMINI_API_KEY`. Leave the Firebase fields empty unless you have a Firestore project. The desk then stores flags and reports in local JSON.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

```powershell
bun install
bun run dev
```

- Site: http://localhost:3000
- Desk: http://localhost:3000/desk
- Radar: http://localhost:3000/transparency
- Guides and reports: http://localhost:3000/feedback
- Moderator desk: http://localhost:3000/admin

The first local owner is created from `ADMIN_BOOTSTRAP_USERNAME` and `ADMIN_BOOTSTRAP_PASSWORD` in `backend/.env`. Change both before any shared or production run. Production boot refuses the default password, the default admin token, and any `http://` origin.

## Tests

GitHub Actions runs the eval suite, the citizen question battery, the fee-conflict and no-1919 gates, the rest of the backend tests, and a frontend typecheck on every push and pull request.

```powershell
bun run test:backend
cd frontend
npx tsc --noEmit
```

## Project layout

```text
frontend/     Next.js desk, cards, Radar, moderator screens, installable shell
backend/      FastAPI, checked workflow files, Gemini calls, guardrails
.github/      Tests, issue templates, pull request template
```

Checked office facts live in `backend/app/data/workflows/`. Add a journey by adding a JSON file there. Do not special-case one office in product code.

## Privacy

Do not put an identity number, a passport number, or a personal mobile in an issue, a pull request, or a public report. The desk masks those before a model call. Photos are read in memory and are not written to disk. Chat transcripts are not stored.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request. The short version: fork the repository, make a focused branch, run the tests, and fill in the pull request template.

Please also read the [Code of Conduct](CODE_OF_CONDUCT.md). Report a security problem through [SECURITY.md](SECURITY.md), not through a public issue.

## License

This project is licensed under the [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License](https://creativecommons.org/licenses/by-nc-sa/4.0/) (CC BY-NC-SA 4.0). See [LICENSE](LICENSE).

You may share and adapt the material for non-commercial purposes. You must give attribution, say if you changed it, and share adaptations under the same license. Commercial use is not granted.
