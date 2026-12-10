# Security

Ralahami handles questions about government errands. Please report a vulnerability in private.

## Report a vulnerability

Use GitHub private vulnerability reporting on this repository: **Security > Report a vulnerability**.

If that is not available, contact the repository owner through their GitHub profile. Do not open a public issue for a security problem.

Include what you did, what you expected, and what happened. Do not include a real identity number, passport number, or personal mobile. Use a fake example such as `200000000000` only if the bug cannot be described without a shape of number.

## What we want to hear about

- A private number, email, or card number reaching a model, a log, or a public Radar note when it should have been masked.
- A receipt photo being written to disk.
- A way to skip the moderator sign-in.
- A prompt that makes a checked file invent a fee or a phone number.
- A dependency or configuration problem that exposes the admin token or a Firebase key.

## What happens next

We will confirm that we received the report, look at the path you describe, and fix it in the repository when the report is valid. We will not ask you to exploit a live citizen.

## Secrets

Never commit `backend/.env`, a Gemini API key, or a Firebase service-account JSON. Those files are gitignored. If a secret was pushed, revoke it at the provider and open a private report.
