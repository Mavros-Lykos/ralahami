# Contributing to Ralahami

Thank you for helping the next person avoid a wasted trip. Contributions are welcome from people who can run the project and from people who can check a government page.

By opening a pull request, you agree that your contribution is licensed under [CC BY-NC-SA 4.0](LICENSE), the same license as the rest of this repository.

## What helps

- A correction to a checked file, with the official page you read and the date you read it.
- A bug in the desk, the cards, Radar, or the moderator screens.
- A clearer Sinhala, Tamil, or English sentence.
- A test that stops a wrong office, a guessed fee, or a private number from leaking.

## What to leave out

- Identity numbers, passport numbers, personal mobile numbers, home addresses, and card numbers.
- Secrets: API keys, `.env`, and Firebase service-account files.
- A fee, phone number, or office step that you cannot point to on an official page.
- Unrelated reformatting of files you did not need to change.

## Before you start

1. Fork the repository and clone your fork.
2. Follow the local run steps in [README.md](README.md).
3. Create a branch from `main`:

```text
git checkout -b fix/birth-certificate-office
```

Use a short branch name that says what the change does.

## Checked files

Office facts live in `backend/app/data/workflows/`. A new service is a new JSON file. Keep look-alike offices apart with `not_this_if`. A fee that is not verified must not contain a rupee amount. A conflict needs two sources.

Do not ask the model to rewrite a checked file. If a test says the catalog answer called a model, the change is not ready.

## How to open a pull request

1. Run the checks that match your change.

```powershell
bun run test:backend
cd frontend
npx tsc --noEmit
```

2. Push the branch to your fork.
3. Open a pull request against `main`.
4. Fill in the pull request template. Say what a citizen can now do, how you checked it, and which official page you used if you changed a file.
5. Wait for the GitHub Actions checks. A failing fee-conflict or no-1919 gate means the pull request is not ready.

Keep one change in one pull request. A file correction and a visual redesign should be two pull requests.

## Reviews

A maintainer may ask for a smaller diff, a test, or a source link. Please answer on the pull request. If you cannot continue, say so, and someone else may pick the branch up.

## Issues

Use the bug report or the office-file templates. If you are not sure the behaviour is wrong, open a bug report and include the question you asked and the card you saw. Do not include a document photo that shows a person's identity.

## Code of conduct

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).
