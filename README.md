# Ralahami (රාළහාමි · ராளஹாமி)

[![Ship checks](https://img.shields.io/github/actions/workflow/status/Mavros-Lykos/ralahami/backend-tests.yml?label=ship%20checks&branch=main)](https://github.com/Mavros-Lykos/ralahami/actions/workflows/backend-tests.yml)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/license-CC%20BY--NC--SA%204.0-lightgrey)](#license)
[![Python 3.11](https://img.shields.io/badge/python-3.11-3776AB)](backend/requirements.txt)
[![Languages](https://img.shields.io/badge/desk-Sinhala%20%C2%B7%20Tamil%20%C2%B7%20English-0e4a3c)](frontend/src/lib/i18n.tsx)

A civic desk for government errands in Sri Lanka. Ask in Sinhala, Tamil, or English. The reply names the office, the papers, and whether the fee is in a checked file, before anyone pays the bus fare.

Ralahami is an independent helper. It is not the Government of Sri Lanka, not 1919, and not a ministry website. It does not submit a form, take a payment, or read the status of an application.

<p align="center">
  <img src="frontend/public/ralahami/ralahami-greeting.jpg" alt="Ralahami greeting at the desk" width="240" />
  <img src="frontend/public/ralahami/ralahami-explaining.jpg" alt="Ralahami explaining a checked file" width="240" />
  <img src="frontend/public/ralahami/ralahami-reading.jpg" alt="Ralahami reading a paper" width="240" />
</p>

The site runs in a phone or computer browser and can be installed from that browser. Saved passes stay on the device. A new question still needs a connection.

## Contents

**Use the desk**

- [What a reply is](#what-a-reply-is)
- [Checked journeys](#checked-journeys)
- [Pages](#pages)

**How it is built**

- [Architecture](#architecture)
- [Where the code lives](#where-the-code-lives)
- [Run it locally](#run-it-locally)
- [Configuration](#configuration)
- [Tests](#tests)

**Working on it**

- [Privacy](#privacy)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)

## What a reply is

Every card carries one stamp. The stamp is the difference between a checked file and a guess.

| Stamp | When you see it | What the desk will not do |
| --- | --- | --- |
| **Hand-audited** | The question matches a [checked journey](#checked-journeys). | Call Gemini, or let a model rewrite the steps. |
| **Search-grounded** | There is no checked file, and a Gemini key is set. | Keep a fee or a phone number the cited page did not support. |
| **Unknown** | There is no file, no key, or the search failed. | Invent a fee, a floor, or a phone number. |
| **Source conflict** | Two official pages disagree. | Collapse them into one amount. |

A full reply can also include the journey steps, a sentence to show the clerk, a bag list, and a pass saved on the phone. [Radar](#pages) lists dead numbers and links. The [moderator desk](#pages) can close a report when a file is fixed.

[Back to contents](#contents)

## Checked journeys

The facts live in [`backend/app/data/workflows/`](backend/app/data/workflows/). Each link opens that journey's JSON. A new office is a new file. Product code does not special-case one office.

### Identity and travel

| File | What it covers |
| --- | --- |
| [`passport-application`](backend/app/data/workflows/passport-application.json) | First passport and renewal |
| [`nic-application`](backend/app/data/workflows/nic-application.json) | National identity card |
| [`police-clearance`](backend/app/data/workflows/police-clearance.json) | Police clearance certificate |
| [`birth-certificate`](backend/app/data/workflows/birth-certificate.json) | Birth, marriage, and death certificate copies |
| [`al-certificate-attestation`](backend/app/data/workflows/al-certificate-attestation.json) | A/L and O/L certificate attestation |

### Roads and vehicles

| File | What it covers |
| --- | --- |
| [`driving-license`](backend/app/data/workflows/driving-license.json) | Driving licence and the NTMI medical |
| [`revenue-licence`](backend/app/data/workflows/revenue-licence.json) | Vehicle revenue licence |

A revenue licence is not a driving licence. The files stay separate so a question about one does not answer with the other.

### Work and business

| File | What it covers |
| --- | --- |
| [`business-name`](backend/app/data/workflows/business-name.json) | Sole-trader business name at the Divisional Secretariat |
| [`company-registration`](backend/app/data/workflows/company-registration.json) | Company registration |
| [`start-a-business`](backend/app/data/workflows/start-a-business.json) | Which of those counters applies |
| [`epf-balance`](backend/app/data/workflows/epf-balance.json) | Employees' Provident Fund |
| [`etf-balance`](backend/app/data/workflows/etf-balance.json) | Employees' Trust Fund |

A business name is not a company. EPF is not ETF. [`start-a-business`](backend/app/data/workflows/start-a-business.json) only chooses the counter. It does not merge the two files.

To correct one of these, use the [office-file issue template](.github/ISSUE_TEMPLATE/office_file.yml) and read [Checked files](CONTRIBUTING.md#checked-files).

[Back to contents](#contents)

## Pages

| Page | Local URL | Source |
| --- | --- | --- |
| Home | http://localhost:3000 | [`frontend/src/app/page.tsx`](frontend/src/app/page.tsx) |
| Desk | http://localhost:3000/desk | [`frontend/src/app/desk/page.tsx`](frontend/src/app/desk/page.tsx) |
| How it works | http://localhost:3000/how-it-works | [`frontend/src/app/how-it-works/page.tsx`](frontend/src/app/how-it-works/page.tsx) |
| Radar | http://localhost:3000/transparency | [`frontend/src/app/transparency/page.tsx`](frontend/src/app/transparency/page.tsx) |
| Guides and reports | http://localhost:3000/feedback | [`frontend/src/app/feedback/page.tsx`](frontend/src/app/feedback/page.tsx) |
| About | http://localhost:3000/about | [`frontend/src/app/about/page.tsx`](frontend/src/app/about/page.tsx) |
| Privacy | http://localhost:3000/privacy | [`frontend/src/app/privacy/page.tsx`](frontend/src/app/privacy/page.tsx) |
| Terms | http://localhost:3000/terms | [`frontend/src/app/terms/page.tsx`](frontend/src/app/terms/page.tsx) |
| Accessibility | http://localhost:3000/accessibility | [`frontend/src/app/accessibility/page.tsx`](frontend/src/app/accessibility/page.tsx) |
| Moderator desk | http://localhost:3000/admin | [`frontend/src/app/admin/page.tsx`](frontend/src/app/admin/page.tsx) |

The moderator desk is not linked from the public footer. After sign-in it has Inbox, Files, People, Models, and Misses. Sign-in is described under [Configuration](#configuration).

[Back to contents](#contents)

## Architecture

```mermaid
flowchart LR
  person[Person in the browser]
  desk[Next.js desk]
  api[FastAPI]
  files[Checked JSON files]
  guard[Mask identity numbers]
  gemini[Gemini API and official pages]
  radar[Radar and moderator desk]

  person --> desk
  desk --> api
  api --> guard
  guard --> files
  guard --> gemini
  api --> radar
```

A checked file is answered from JSON. Gemini is used only when that file does not exist, when a receipt is read, or when a moderator compares a file with a live page.

```mermaid
sequenceDiagram
  participant Person
  participant Desk
  participant API
  participant File
  participant Model
  Person->>Desk: Question in si, ta, or en
  Desk->>API: Message, last office, last branch
  API->>API: Mask NIC, passport, mobile, email, card
  alt Checked file
    API->>File: Read the journey
    File-->>Person: Hand-audited cards
  else No file, and a key is set
    API->>Model: One official search, then one structured card
    Model-->>Person: Search-grounded cards and the source links
  else No file, or the search fails
    API-->>Person: Unknown card, no guessed fee
  end
```

The follow-up stays on the same office. The desk sends the last `service_id` and `branch_id` with the next message. It does not send the transcript, and the server does not store the chat.

[Back to contents](#contents)

## Where the code lives

| Path | What you open it for |
| --- | --- |
| [`frontend/src/app/desk/page.tsx`](frontend/src/app/desk/page.tsx) | The chat screen, the photo upload, and the remembered office |
| [`frontend/src/components/GenUIRegistry.tsx`](frontend/src/components/GenUIRegistry.tsx) | Which card is shown for each widget |
| [`frontend/src/lib/i18n.tsx`](frontend/src/lib/i18n.tsx) | Sinhala, Tamil, and English copy for the site |
| [`backend/app/agents/orchestrator.py`](backend/app/agents/orchestrator.py) | Checked file, then one search, then the unknown card |
| [`backend/app/agents/tools.py`](backend/app/agents/tools.py) | Builds the cards from a workflow file |
| [`backend/app/data/workflows/`](backend/app/data/workflows/) | The [checked journeys](#checked-journeys) |
| [`backend/app/services/guardrails.py`](backend/app/services/guardrails.py) | Masks NIC, passport, mobile, email, and card numbers |
| [`backend/app/services/open_world_service.py`](backend/app/services/open_world_service.py) | The single official search and the structured card |
| [`backend/app/services/model_state.py`](backend/app/services/model_state.py) | Shared cache and model cooldowns |
| [`backend/app/routers/admin.py`](backend/app/routers/admin.py) | Moderator sign-in, files, inbox, and people |
| [`.github/workflows/backend-tests.yml`](.github/workflows/backend-tests.yml) | The [ship checks](#tests) |

[Back to contents](#contents)

## Run it locally

You need Python 3.11 and [Bun](https://bun.sh). A Gemini API key is required only for [search-grounded](#what-a-reply-is) answers and receipt reading. The checked journeys run without a key.

**1. Environment file**

```powershell
copy backend\.env.example backend\.env
```

Put the key in `backend/.env` as `GEMINI_API_KEY`. The fields are listed under [Configuration](#configuration). Leave Firebase empty unless you have a Firestore project. Flags and reports then stay in local JSON.

**2. Backend**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

**3. Frontend and both servers**

```powershell
cd ..
bun install
bun run dev
```

`bun run dev` starts the API on port 8000 and the site on port 3000. The [pages](#pages) table has every URL.

On macOS or Linux, create the virtualenv the same way and call `python -m pip` and `python -m uvicorn` from `.venv/bin` instead of `.venv\Scripts`.

Do not commit `backend/.env` or a Firebase service-account JSON. Both are gitignored. If one was pushed, revoke it and follow [SECURITY.md](SECURITY.md#secrets-that-must-stay-out-of-git).

[Back to contents](#contents)

## Configuration

Everything the server reads is in [`backend/.env.example`](backend/.env.example). Copy that file. Do not commit the copy.

| Variable | What it does |
| --- | --- |
| `GEMINI_API_KEY` | Live search and receipt reading. Checked journeys ignore it. |
| `APP_ENV` | `development` or `production`. Production refuses the defaults below. |
| `ALLOWED_ORIGINS` | Browser origins allowed to call the API. Production must be an explicit `https://` list. |
| `ADMIN_BOOTSTRAP_USERNAME` | First owner, created only when the operator list is empty. |
| `ADMIN_BOOTSTRAP_PASSWORD` | Password for that first owner. Change it before any shared run. |
| `ADMIN_TOKEN` | Extra production gate. It is not the login password. |
| `FIREBASE_CREDENTIALS_PATH` | Optional local path to a Firebase service-account JSON file. |
| `FIREBASE_CREDENTIALS_JSON` | Optional. Same service-account JSON as an env string, or that JSON base64-encoded. Prefer this on Render instead of uploading a secret file. Empty means flags and reports stay in local JSON. |

Production boot refuses the sample admin token, the sample owner password, and any `http://` origin. The rule is in [`backend/app/config.py`](backend/app/config.py).

The moderator desk is at http://localhost:3000/admin. Citizens do not get an account. An owner can add operators from People. A moderator can use the desk and change their own password.

[Back to contents](#contents)

## Tests

GitHub Actions runs the ship checks on every push and pull request. The workflow is [`.github/workflows/backend-tests.yml`](.github/workflows/backend-tests.yml).

| Check | File | What it guards |
| --- | --- | --- |
| Ralahami evals | [`tests/test_ralahami_evals.py`](backend/tests/test_ralahami_evals.py) | Privacy masking, catalog answers, admin sign-in, model failover |
| Citizen questions | [`tests/test_citizen_question_battery.py`](backend/tests/test_citizen_question_battery.py) | A citizen question lands on the right file |
| Ship gates | [`tests/test_ship_gates.py`](backend/tests/test_ship_gates.py) | A disagreed fee stays a conflict, and 1919 is not invented as the booking desk |
| The rest of the backend | [`backend/tests`](backend/tests) | The remaining API behaviour |
| Frontend typecheck | [`frontend/tsconfig.json`](frontend/tsconfig.json) | The desk still typechecks |

```powershell
bun run test:backend
cd frontend
npx tsc --noEmit
```

A pull request that fails the fee-conflict gate or the no-1919 gate is not ready. See [How to open a pull request](CONTRIBUTING.md#how-to-open-a-pull-request).

[Back to contents](#contents)

## Privacy

Do not put an identity number, a passport number, or a personal mobile in an issue, a pull request, or a public report.

- The desk masks those values before a model call. The rules are in [`backend/app/services/guardrails.py`](backend/app/services/guardrails.py).
- A receipt photo is read in memory. Camera data is stripped. The photo is not written to disk.
- Chat transcripts are not stored. The next message sends the office and the branch, not the earlier text.
- Public notes on Radar are kept for the next person. Private numbers are stripped before they are saved.

The same rules are on the site at [Privacy](#pages). A leak is a [security report](SECURITY.md#report-a-vulnerability), not a public issue.

[Back to contents](#contents)

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request.

| You want to | Start here |
| --- | --- |
| Fix a wrong office, paper, or fee | [Checked files](CONTRIBUTING.md#checked-files) and the [office-file template](.github/ISSUE_TEMPLATE/office_file.yml) |
| Report a broken screen | [Bug template](.github/ISSUE_TEMPLATE/bug_report.yml) |
| Open a pull request | [Pull request template](.github/PULL_REQUEST_TEMPLATE.md) |
| Report harassment or a posted identity number | [Code of Conduct](CODE_OF_CONDUCT.md#how-to-report) |
| Report a vulnerability or a leaked key | [SECURITY.md](SECURITY.md#report-a-vulnerability) |

[Back to contents](#contents)

## Security

Report a vulnerability in private. The path, what to include, and what must never be committed are in [SECURITY.md](SECURITY.md).

[Back to contents](#contents)

## License

This project is licensed under the [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License](https://creativecommons.org/licenses/by-nc-sa/4.0/).

The legal code in [LICENSE](LICENSE) is Creative Commons' official text. It is not rewritten here. This repository applies that license to Ralahami.

You may share and adapt the work for non-commercial purposes. You must give credit, say if you changed it, and share adaptations under the same license. Commercial use is not granted.

A pull request is covered by the same license. The [pull request template](.github/PULL_REQUEST_TEMPLATE.md) asks you to confirm that.

[Back to contents](#contents)
