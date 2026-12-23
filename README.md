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
pnpm preview       # serves the build the way GitHub Pages does
```

A push to `main` publishes the site through `.github/workflows/pages.yaml`.

## Where things are

| Path                   | Contents                                                             |
| ---------------------- | -------------------------------------------------------------------- |
| `content/docs/<vN>/`   | Pages of one major version: `guide`, `self-hosting` and `developers` |
| `public/images/<vN>/`  | Screenshots, as `<name>-light.webp` and `<name>-dark.webp`           |
| `openapi/<vN>.yaml`    | Source of the API reference                                          |
| `versions.json`        | The list of versions and which one is the latest                     |
| `src/routes/index.tsx` | Landing page                                                         |

Screenshots come from the approved images in `docs/design/screens/` of the product repository.

## Versions

Each major version of the product has its own folder, and `/docs` leads to the latest one. Add a version when the product gets a new major version, not for minor releases or fixes. Those update the pages of their major version.

```bash
pnpm version:new v1 1.0.0      # copies the latest docs, screenshots and API reference
pnpm openapi:sync v1 v1.0.0    # takes the API reference from a Git tag or branch of the product
```

The version menu, the notice on older versions, the search and the landing page follow `versions.json`. To correct an older version, edit its folder.
