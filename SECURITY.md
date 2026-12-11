# Security

Ralahami handles questions about government errands. Please report a vulnerability in private.

## Contents

- [Report a vulnerability](#report-a-vulnerability)
- [What we want to hear about](#what-we-want-to-hear-about)
- [What we will do](#what-we-will-do)
- [Secrets that must stay out of Git](#secrets-that-must-stay-out-of-git)
- [Supported versions](#supported-versions)

## Report a vulnerability

Use GitHub private vulnerability reporting: [Security > Report a vulnerability](https://github.com/Mavros-Lykos/ralahami/security/advisories/new).

If that page is not available yet, contact the repository owner through their GitHub profile. Do not open a public issue, and do not post the report on social media before a fix exists.

Include:

- What you did, what you expected, and what happened.
- The page or API path. The public pages are listed in [Pages](README.md#pages).
- The commit, if you know it.
- A fake number such as `200000000000` only if the bug cannot be described without the shape of a number.

Do not include a real identity number, passport number, personal mobile, or a photo of a document.

[Back to contents](#contents)

## What we want to hear about

- A private number, email, or card number reaching a model, a log, or a public Radar note when it should have been masked. Masking lives in [`backend/app/services/guardrails.py`](backend/app/services/guardrails.py).
- A receipt photo being written to disk, or camera data being kept after the request.
- A way to skip the moderator sign-in, or to use the default owner password on a production boot. The production refusal is in [`backend/app/config.py`](backend/app/config.py).
- A prompt that makes a [checked file](README.md#checked-journeys) invent a fee or a phone number.
- A dependency or configuration problem that exposes the admin token, a Gemini key, or a Firebase service-account file.

A wrong fee on an official page, with no security impact, belongs on the [office-file template](.github/ISSUE_TEMPLATE/office_file.yml).

[Back to contents](#contents)

## What we will do

We will confirm that we received the report, look at the path you describe, and fix it in the repository when the report is valid. We will not ask you to exploit a live citizen, and we do not run a paid bug-bounty programme.

[Back to contents](#contents)

## Secrets that must stay out of Git

Never commit these:

| Do not commit | Why |
| --- | --- |
| `backend/.env` | Holds `GEMINI_API_KEY` and the owner password. Copy from [`backend/.env.example`](backend/.env.example) only. |
| A Firebase service-account JSON | A private key for the cloud project. The filename pattern is gitignored. On a host, put it in `FIREBASE_CREDENTIALS_JSON` (or base64 of that JSON), not in the image. |
| A filled-in admin token from a shared server | Production must not keep the sample value. |

If a secret was pushed, revoke it at the provider and open a [private report](#report-a-vulnerability). Deleting the file in a later commit does not remove it from history.

[Back to contents](#contents)

## Supported versions

Security fixes land on `main`. There are no older supported release branches.

[Back to contents](#contents)
