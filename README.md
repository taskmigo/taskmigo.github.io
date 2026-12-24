# Taskmigo website

The landing page and documentation of [Taskmigo](https://github.com/taskmigo/taskmigo), published at <https://taskmigo.github.io>. It is built with [Fumadocs](https://www.fumadocs.dev/docs/tanstack-start) on TanStack Start and exported as static files for GitHub Pages.

## Work on it

Install [mise](https://mise.jdx.dev/getting-started.html), then:

```bash
mise trust
mise install
pnpm install --frozen-lockfile
pnpm dev
```

Before you open a pull request:

```bash
pnpm build
pnpm types:check
pnpm links:check   # links, images and headings of the built pages
pnpm labels:check  # buttons and menus that the guide names exist in the interface
pnpm preview       # serves the build the way GitHub Pages does
```

A push to `main` publishes the site through `.github/workflows/pages.yaml`.

## Where things are

| Path                   | Contents                                                             |
| ---------------------- | -------------------------------------------------------------------- |
| `content/docs/<vN>/`   | Pages of one major version: `guide`, `self-hosting` and `developers` |
| `public/images/<vN>/`  | Screenshots, as `<name>-light.webp` and `<name>-dark.webp`           |
| `versions.json`        | The versions, the latest one and the product revision of each        |
| `src/routes/index.tsx` | Landing page                                                         |

Screenshots are the approved images in `docs/design/screens/` of the product repository. `/images/<vN>/<screen>` shows the image of the screen with that name. Do not edit or add images by hand.

## Keep up with the product

`documented` in `versions.json` is the product commit that the pages of a version describe. With a checkout of the product beside this one, or at `TASKMIGO_DIR`:

```bash
pnpm sync:status    # what changed in the product since that commit
pnpm sync:screens   # copies the approved screenshots that the pages use
```

The [sync-docs skill](.claude/skills/sync-docs/SKILL.md) describes the whole procedure. In Claude Code, run `/sync-docs`.

## Versions

Each major version of the product has its own folder, and `/docs` leads to the latest one. Add a version when the product gets a new major version, not for minor releases or fixes. Those update the pages of their major version.

```bash
pnpm version:new v1 1.0.0 v1.0.0   # docs version, product version, Git tag or branch of the product
```

This copies the latest docs and screenshots.

The API reference is not stored here. Every build reads the OpenAPI file of the product repository at the `ref` of each version in `versions.json`. A branch, such as `next`, follows development; a tag stays fixed. When a new version starts, change the `ref` of the previous one to its last tag. The site is rebuilt every day to pick up API changes, and you can start the Pages workflow by hand to publish them sooner.

The version menu, the notice on older versions, the search and the landing page follow `versions.json`. To correct an older version, edit its folder.
