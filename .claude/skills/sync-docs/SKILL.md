---
name: sync-docs
description: Bring the landing page, user guide, self-hosting and developer docs up to date with what has merged into taskmigo/taskmigo. Use when asked to sync, update or review the documentation after product changes.
---

# Sync the docs with the product

The pages must match the product at one commit: `documented` in `versions.json`. A sync moves that commit forward and corrects every page the changes touch.

## 1. Find what changed

Check out `taskmigo/taskmigo` beside this repository, or set `TASKMIGO_DIR`. Then run `pnpm sync:status`. It lists merged pull requests, changed specifications and settings, interface texts, API operations and screenshots. It only compares commits, so read the sources behind each entry:

| Question | Source in the product |
| --- | --- |
| What does it do, and for whom? | `docs/product/` |
| What exactly does the button say? | `client/hosts/web/messages/en.json`; the sign-in pages are in `client/hosts/authorization/src` |
| Who may do it? | `server/apps/migration/src/main/resources/migration/reconciliation/identity-access/` |
| How does it look? | `docs/design/screens/<screen>/desktop-light.webp`. Open the image |
| What must an operator configure? | `helm/taskmigo/`, `server/apps/*/src/main/resources/application.yaml` |
| What does the API accept and answer? | `openapi.yaml`, and the integration tests for error codes |

Document only what is merged into the `ref` of the version. Open pull requests, plans and issues are not features. When the specification and the code disagree, the code is what readers get: describe that and report the difference.

## 2. Decide what each change means for a reader

Write down, for each merged pull request, the pages it affects or why it affects none. Refactoring, tests and CI usually affect none. For the others, look for three kinds of work:

- **Correct** what is no longer true. Search all of `content/docs/<vN>` and `src/routes/index.tsx` for the old behavior, including "cannot", "not yet", "only through the API" and linked issues. This is the step that is easiest to miss.
- **Extend** the page where a reader would look for the change.
- **Add** a page only for a new task that fits no existing page. Add it to `meta.json`.

Change the landing page only for something that helps a newcomer decide whether to use Taskmigo.

## 3. Write

- Put user tasks in `guide/`, operation in `self-hosting/`, and the API and source code in `developers/`. Explain a thing once and link to it.
- Name a page after what the reader wants, not after the feature. Start with what it is for and who may do it.
- Use short sentences and plain words. The interface calls an access rule a "Statement"; explain such a word once.
- Write interface texts in bold and exactly as in `en.json`. Use bold for nothing else in the guide.
- Give the steps in the order of the screen, and say what happens afterwards, including what cannot be undone.
- State limits plainly. Do not promise, praise or announce. Do not write "new" or "now": a page describes one state.
- Use invented names and `taskmigo.example`. Never use real people, addresses or secrets.
- Add a screenshot where the reader has to recognize something, with `<Screenshot src="/images/<vN>/<screen>" alt="…" />`. Add `lightOnly` if the screen has no dark image. Then run `pnpm sync:screens`.

## 4. Check

1. Set `documented` to the full commit that `sync:status` compared with.
2. Run `pnpm build`, `pnpm types:check`, `pnpm links:check` and `pnpm labels:check`. Correct a reported label in the page. Add to `scripts/labels-allowed.json` only names that are not interface texts, such as installed roles.
3. Read every changed page as someone who has never seen Taskmigo, and compare each claim with its source again.
4. Run `pnpm preview` and look at the changed pages and the landing page at 1440 and 390 pixels wide, in light and dark.

## 5. Hand over

List the merged pull requests with the pages they changed, the ones that needed no change, and what you could not verify, such as commands you did not run. Show screenshots of the changed pages before you publish.
