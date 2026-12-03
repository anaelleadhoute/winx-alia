# Working on winx-alia

How we change the code without stepping on each other. Short on purpose: read it once, then use the checklist at the end.

## The rule: nobody pushes to `main`

Every change goes through a branch and a pull request, and Anaelle approves it before it is merged. This applies to everyone, including changes made with Claude.

GitHub does not enforce this on our plan, so it is an agreement: please don't push to `main` directly.

## One ticket = one branch

1. Pick a ticket in [Issues](https://github.com/anaelleadhoute/winx-alia/issues) and assign it to yourself, so the other person knows.
2. Start from the latest `main`:

   ```bash
   git checkout main
   git pull
   git checkout -b ruben/34-translate-tools
   ```

   Name the branch `<your name>/<ticket number>-<a few words>`.
3. Work, commit often with clear messages.
4. Before opening the pull request, bring in what changed on `main` meanwhile:

   ```bash
   git pull origin main
   ```

5. Push and open a pull request. Put `Closes #34` in its description: the ticket closes when the pull request is merged.

Keep pull requests small: one ticket, merged within a few days. A branch that lives for weeks almost always ends in conflicts.

## Avoiding conflicts

A conflict happens when two people change the same lines of the same file. To keep them rare:

- Don't work on the same files at the same time. If your ticket touches one of these, say so in the ticket before you start:

  | File | What it is |
  |---|---|
  | `functions/src/mcp/prompts.ts` | Alia's main instructions |
  | `functions/src/skills/catalog.ts` | All the skills |
  | `functions/src/chat/turn.ts` | Where every feature plugs in |
  | `functions/package.json` | Scripts and libraries |

- `WORKLOG.md` is edited by everyone (newest entry at the top). A conflict there is easy: keep both entries.
- If GitHub says "This branch has conflicts", the owner of the branch runs `git pull origin main`, fixes the marked lines, and pushes again. Ask for help if unsure.

## Tests

Every push and pull request runs the checks automatically (the "Checks" tab on GitHub). A red ✗ means something is broken: fix it before asking for approval.

To run them yourself, from `functions/`:

```bash
npm install
npx tsc --noEmit -p .
npm run test:unit
```

The unit tests need no keys and never call OpenAI, Firestore or WhatsApp. If you add a feature, add tests in `functions/scripts/unit/`.

## Trying Alia

From `functions/`, `npm run chat` opens the terminal chat (see the top of `scripts/chat.ts` for its commands). It needs your own `functions/.env` with `OPENAI_API_KEY=`; see `functions/.env.example`. Each message costs a few cents.

## Never

- **Commit a key or a token.** `.env` files are ignored by Git on purpose. Send keys privately, never in a ticket, a commit or a chat.
- **Deploy without `--project`.** The default Firebase project is the live bot. Only deploy the test bot, and only this way:

  ```bash
  npx firebase-tools@14 deploy --only functions:leanbot,functions:leanReminders --project alia-test-7e33c
  ```

  Do not use `npm run deploy`: it has no `--project`.
- **Touch the live project `what-the-gpt`.** We don't have access, and `cert.json` is not to be used for it.

## Checklist for a pull request

- [ ] Branch from the latest `main`, named after the ticket
- [ ] `Closes #<ticket>` in the description
- [ ] Checks are green
- [ ] Tests added for new behaviour
- [ ] A short entry at the top of `WORKLOG.md`: what changed, what was checked, what is not done
- [ ] No keys, phone numbers or personal data in the code
