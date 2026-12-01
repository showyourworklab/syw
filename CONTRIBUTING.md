# Contributing

This guide covers working on this repository. To use the components in your app, see the [README](./README.md).

## Project structure

This is an npm workspaces monorepo, managed with [Lerna](https://lerna.js.org/).

| Folder | Package | Contents |
|---|---|---|
| `packages/react` | `syw-react` | React component and demo |
| `packages/svelte` | `syw-svelte` | Svelte component and demo |
| `packages/common` | `syw-common` | C2PA reading, translations, styles and trust lists shared by both components |
| `packages/docs` | `syw-docs` | Documentation site, not published to npm |

## Set up

Use the Node version in [.nvmrc](./.nvmrc), then install dependencies from the project root:

```bash
npm install
```

## Develop

Run all commands from the project root.

| Command | Starts |
|---|---|
| `npm run react:dev` | The React demo |
| `npm run svelte:dev` | The Svelte demo |
| `npm run docs:dev` | The documentation site |

Changes to `common` show up in all of them right away, with no build step.

### Guidelines

- **Keep React and Svelte in step.** The two components have the same features, props and events, and matching component names. A change to one usually needs the same change in the other.
- **Put shared code in `common`.** Helpers, constants, types, text, styles and more that aren't tied to a framework belong there.
- **Keep server rendering working.** Modules must be safe to import in Node, so only use browser APIs after mount or behind a check.
- **Update the README** when you change props, events or anything else that apps rely on.

## Check your changes

```bash
npm run typecheck
npm run build
```

`build` builds the libraries, their demos and the documentation site. It needs a network connection, because it also updates the bundled trust lists in `packages/common/trustlists/` from their sources. Build output (`dist/` and `public/`) isn't committed.

Run the affected demos too, and check both an image and a video.

## Releasing

For maintainers with publish access to the npm packages. All packages share one version and are released together.

### 1. Bump the version

```bash
npm run bump <version>
```

Updates the version of every package, and the dependency ranges between them.

### 2. Install, build and check

```bash
npm install
npm run typecheck
npm run build
```

Review `git status` before continuing, including any trust list updates.

### 3. Commit, tag and push

Describe the changes in the commit message. Create the tag after the commit, so that it points to the released code:

```bash
git add -A
git commit
git tag v<version>
git push
git push origin v<version>
```

### 4. Publish to npm

Publish `common` first, because the other two depend on its new version:

```bash
npm login
npm run common:release
npm run react:release
npm run svelte:release
```

Each package rebuilds its `dist` before it's published.

A version can only be published once. If a package fails to publish, fix the cause and continue from that package. If the fix changes code, release everything again under a new version so that the packages and the tag match.

Check that all three packages report the new version:

```bash
npm view syw-common version
npm view syw-react version
npm view syw-svelte version
```

### 5. Deploy the documentation and demos

```bash
npm run docs:deploy
```

Deploys the `public/` folder built in step 2 to GitHub Pages.
