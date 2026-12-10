# Contributing to Ralahami

Thank you for helping the next person avoid a wasted trip. You can contribute if you can run the project, or if you can check a government page and say what it says.

By opening a pull request, you agree that your contribution is licensed under [CC BY-NC-SA 4.0](LICENSE), the same license as the rest of this repository. The legal code is Creative Commons'. This project applies it to its own work. See [License](README.md#license).

Please read the [Code of Conduct](CODE_OF_CONDUCT.md) before you post.

## Contents

- [What helps](#what-helps)
- [What to leave out](#what-to-leave-out)
- [Before you start](#before-you-start)
- [Checked files](#checked-files)
- [How to open a pull request](#how-to-open-a-pull-request)
- [Reviews](#reviews)
- [Issues](#issues)
- [Code of conduct](#code-of-conduct)

## What helps

- A correction to one of the [twelve checked journeys](README.md#twelve-checked-journeys), with the official page you read and the date you read it.
- A bug in the desk, the cards, [Radar](README.md#pages), or the moderator screens.
- A clearer Sinhala, Tamil, or English sentence on a card a citizen will show.
- A test that stops a wrong office, a guessed fee, or a private number from leaking.

[Back to contents](#contents)

## What to leave out

- Identity numbers, passport numbers, personal mobile numbers, home addresses, and card numbers.
- Secrets: API keys, [`backend/.env`](backend/.env.example), and Firebase service-account JSON files. See [Secrets](SECURITY.md#secrets-that-must-stay-out-of-git).
- A fee, phone number, or office step that you cannot point to on an official page.
- Unrelated reformatting of files you did not need to change.
- A claim that Ralahami is a government service.

[Back to contents](#contents)

## Before you start

1. Fork the repository and clone your fork.
2. Follow [Run it locally](README.md#run-it-locally).
3. Create a branch from `main`:

```text
git checkout -b fix/birth-certificate-office
```

Use a short branch name that says what the change does. `fix/`, `file/`, and `desk/` are enough. One change belongs on one branch.

[Back to contents](#contents)

## Checked files

Office facts live in [`backend/app/data/workflows/`](backend/app/data/workflows/). A new service is a new JSON file. Do not special-case one office inside the product code. The matcher is [`backend/app/agents/orchestrator.py`](backend/app/agents/orchestrator.py). The cards are built in [`backend/app/agents/tools.py`](backend/app/agents/tools.py).

- Keep look-alike offices apart. A business name is not a company. EPF is not ETF. A revenue licence is not a driving licence. The split is listed in [Twelve checked journeys](README.md#twelve-checked-journeys).
- A fee that is not verified must not contain a rupee amount.
- A conflict needs two sources, and the card must show both. The gate is [`tests/test_ship_gates.py`](backend/tests/test_ship_gates.py).
- The model must not rewrite a checked file. If a test says the catalog answer called a model, the change is not ready.

[Back to contents](#contents)

## How to open a pull request

1. Run the checks that match your change. The same checks run in [GitHub Actions](.github/workflows/backend-tests.yml). The table of what each file guards is in [Tests](README.md#tests).

```powershell
bun run test:backend
cd frontend
npx tsc --noEmit
```

2. Push the branch to your fork.
3. Open a pull request against `main`.
4. Fill in the [pull request template](.github/PULL_REQUEST_TEMPLATE.md). Say what a citizen can now do, how you checked it, and which official page you used if you changed a file.
5. Wait for the ship checks. A failing fee-conflict or no-1919 gate means the pull request is not ready.

Keep one change in one pull request. A file correction and a visual redesign should be two pull requests.

```mermaid
flowchart LR
  fork[Fork and branch]
  file[Edit one journey or one bug]
  tests[Backend tests and typecheck]
  pr[Pull request with the template]
  ci[Ship checks on GitHub]
  fork --> file --> tests --> pr --> ci
```

[Back to contents](#contents)

## Reviews

A maintainer may ask for a smaller diff, a test, or a source link. Please answer on the pull request. If you cannot continue, say so, and someone else may pick the branch up.

[Back to contents](#contents)

## Issues

Blank issues are turned off so a security report is not opened in public. The switch is in [`.github/ISSUE_TEMPLATE/config.yml`](.github/ISSUE_TEMPLATE/config.yml).

| You are reporting | Use |
| --- | --- |
| A wrong screen, a broken card, or a question that hit the wrong file | [Bug report](.github/ISSUE_TEMPLATE/bug_report.yml) |
| A wrong office, paper, or fee in a checked journey | [Office-file correction](.github/ISSUE_TEMPLATE/office_file.yml) |
| A leak, an auth bypass, or a committed key | [SECURITY.md](SECURITY.md#report-a-vulnerability) |
| Harassment, or an identity number posted in public | [Code of Conduct](CODE_OF_CONDUCT.md#how-to-report) |

Do not include a document photo that shows a person's identity.

[Back to contents](#contents)

## Code of conduct

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).

[Back to contents](#contents)
