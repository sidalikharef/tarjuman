# Contributing to Tarjuman

Thanks for helping. Tarjuman is a Fedora/Linux-first fork of Cicada; the Mac app
remains the upstream reference for prompts, the record format and the
localization keys. Keep the upstream attribution intact.

## Before you start

- Open an issue for a bug or a user-visible change so the approach can be
  agreed before a large patch.
- Never commit API keys, share tokens, signing material or personal meeting
  data. AI keys belong in 0600 files at runtime, never in the repository.
- Do not add third-party dependencies. The Mac app also stays free of
  `.xcodeproj` projects and builds with the Command Line Tools.

## Making a change

1. Fork the repository and create a topic branch.
2. Match the existing naming and keep the change to one concern.
3. Add or update tests for the pure parts. Reproduce a reported bug before
   trusting its diagnosis.
4. Run the checks that apply to your change:

   ```bash
   scripts/test.sh
   python3 scripts/lint.py
   cd linux && scripts/test.sh
   ```

5. For user-visible changes, update the English UI and the relevant
   `Resources/*.lproj` strings. Run `python3 scripts/strings.py` after changing
   UI text.
6. Add a Chinese item to `site/changelog.json` and keep the READMEs in step.
7. Open a pull request with a short description, the checks you ran, and any
   platform or hardware you could not test.

## Commits and pull requests

Use English Conventional Commits: `feat:`, `fix:`, `docs:`, `build:`,
`refactor:`, `test:` or `chore:`. `feat:` and `fix:` subjects become release
notes, so say what the user gets in one plain sentence. Add a platform scope
when it helps: `(windows)`, `(android)`, `(linux)`, `(ios)` or `(site)`.

Keep pull requests focused. A change that can be reviewed as two independent
commits should usually be two pull requests. By contributing, you agree that
your contribution is licensed under the project's Apache-2.0 license.

## Reporting security issues

Do not open a public issue for a vulnerability. Follow [SECURITY.md](SECURITY.md).
