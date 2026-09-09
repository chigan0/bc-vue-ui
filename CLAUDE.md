# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`@bibizyanki/bc-vue-ui` is a standalone Vue 3 UI component library, developed independently by the BC-core team and consumed as a **separate git submodule** nested inside `bc-igosha/packages/bc-vue-ui`. It has its own git history and remote, distinct from both the host project and from `bc-igosha` — changes here are committed/pushed from `packages/bc-vue-ui` independently (see README.md "Разработка пакета").

Consumed **as source**: `main`/`types` in `package.json` point straight at `index.ts`, no build output. `vue`, `vue-i18n`, `@heroicons/vue` are peer dependencies supplied by the host app.

Read `README.md` for the consumer-facing catalog (props tables, usage per component, CSS-utility classes). This file covers cross-cutting internals.

## Scripts

- `npm run dev` — Vite dev server for `playground/` (the local demo app, not part of the published package)
- `npm run typecheck` — `vue-tsc --noEmit` (solution tsconfig → app + node projects)
- `npm run test` / `test:run` / `test:cov` — Vitest (watch / one-shot / + coverage)
- CI (`.github/workflows/ci.yml`): on push/PR → `npm ci` → typecheck → `test:run`

`vitest.config.ts` is separate from `vite.config.ts` because the latter sets `root: "playground/"`; both share `vite.base.ts` (plugins + `@bibizyanki/bc-vue-ui` alias).

## Architecture — Atomic Design

```
src/
├── core/        — initBcUi() + BcUiConfig ; core/i18n/ (internal t(), registerBcLocales, ru/kk)
├── lib/         — composables/ · helpers/ · scroll/ (BcScrollObserver — an observer, not UI)
├── atoms/       — one indivisible control, does NOT render other Bc* components
├── molecules/   — composes atoms, OR a self-contained functional unit with its own machinery
├── organisms/   — composite components (the former src/widgets/): data-table, form-create,
│                  confirm-modal, detail-list, label-list, record-list, vertical-tabs, ...
└── assets/css/  — reset.css · bibizyanki_utils.css · theme.css
```

`atoms` / `molecules` / `organisms` each split into **semantic sub-groups**: `form`, `overlay`,
`navigation`, `data-display`, `feedback`, `action`, `behavior`. The same group name **deliberately
repeats across layers** (`atoms/form/` and `molecules/form/` both exist). Folders are **kebab-case**.

Classification is by **composition, not by logic**:
- **atom** — a single control; may have its own composable/sub-component, but its template renders no other `Bc*` component.
- **molecule** — composes atoms, or is a self-contained functional unit (input+validation, modal chrome).
- **organism** — composes molecules/atoms into a feature (schema-driven form, data table).

Dependency direction: `lib/` must not import from `atoms|molecules|organisms`. Organisms may import molecules/atoms; molecules should avoid depending on other molecules.

### Public API — flat

`index.ts` re-exports `core`, `lib`, `atoms`, `molecules`, `organisms`. Everything — components, types,
masks, enums — comes from a single `import { X } from '@bibizyanki/bc-vue-ui'`. **Never deep-import.**

### initBcUi (`src/core/index.ts`)

`await initBcUi({ i18n, locales?, cssUseReset? })` — call once in the host `main.ts` **before**
`app.use(router)` / `app.mount()`. It is **async** (dynamic `import()` of CSS).

- Loads `bibizyanki_utils.css` + `theme.css` **unconditionally**; `reset.css` unless `cssUseReset: false`.
- Captures the host's `vue-i18n` `t` / `mergeLocaleMessage` into a module closure and merges built-in
  `ru`/`kk` under the `bc` namespace (+ any `locales`).
- Internal `t()` (`src/core/i18n/`) warns once to console and returns the raw key if called before init —
  a component rendered pre-init shows i18n keys instead of crashing.

### CSS tokens

Convention: **`--cl-*`** for colors, **`--bg-*`** for backgrounds (not `--color-*`). Component knobs are
`--bc-<component>-*` with literal fallbacks. Defaults live in `src/assets/css/theme.css` — `:root` tokens
only (no element selectors / layout). The host overrides tokens on `:root`/`html`/`body`.

### Shared field validation (`src/lib/composables/useFieldError.ts`)

`useFieldError(getValue, getExternal, getError)`:
- **External wins**: `finalError = getExternal() ?? internal`.
- **Dirty-gated**: `validate()` is a no-op returning `true` until the value has changed once (`isDirty`),
  unless `validate(true)`. Lets components validate on blur/submit without flashing errors on first render.
- **Auto-clear**: internal error clears on value change (if no external), or is suppressed when an
  external error appears.
- The component supplies a pure `getError()` and exposes `validate` / `isValid` / `resetError` via
  `defineExpose`.
- Used by `BcInput`, `BcMultiSelect`, `BcDropdown`, `BcTextarea`. `BcFileUpload` still has ad-hoc handling.

### Shared listbox keyboard nav (`src/lib/composables/`)

Two layers, both re-exported publicly:
- **`useActiveDescendant({ count, watchSource?, wrap?, disabled? })`** — virtual-focus index (`activeIndex`),
  `move(±1)` (wrap + skip `disabled(i)`), `first`/`last`, `clamp`, `scrollActiveIntoView`, and ids
  (`listboxId`, `optionDomId(i)`, `activeDescendantId`). No open/close, no key handling.
- **`createKeyMap(handlers, { enabled?, textInputKeys? })`** — keydown dispatcher: alias-normalizes
  (`' '`→`Space`, `Esc`→`Escape`, `Up`→`ArrowUp`…), gates on `enabled()`, skips `textInputKeys` when focus
  is in an `<input>/<textarea>/[contenteditable]`. Handlers own `preventDefault`.

Consumed by `BcDropdown` and `BcMultiSelect` (each adds a ~9-line keymap). `BcModalList` is the intended
next consumer (`disabled` predicate → skip disabled rows).

### Masks (`src/molecules/form/input/masks.ts`)

`BcInput` supports masks (`phoneKzMask`, `anyDeskMask`, `createMask(template, inputProps?, emitFormatted?)`).
`#` = digit slot; everything before the first `#` is the static `prefix`.

- **emitFormatted + prefix**: when a mask has `emitFormatted: true` and a static `prefix` (IBAN `KZ`),
  length rules (`minLen`/`maxLen`/`equalLength`) are measured **excluding** the prefix — see the comment
  in `useBcInput.ts::getError`.
- **Sharp edge**: `createMask(t, undefined, true)` — `emitFormatted` is silently defeated, because
  `createMask` defaults `inputProps.type: 'number'` and in `onInput` the `type === 'number'` branch runs
  **before** `emitFormatted`. IBAN-style masks must pass `{ type: 'text' }` (or `'digits'`) as the 2nd arg,
  otherwise `modelValue` goes out as a number and the `KZ` prefix is lost.

### Ordering in form-create (`src/organisms/form/form-create/schema.ts`)

`parseSchemaToFields` sorts by `x-order ?? <declaration index>`. `x-order` competes **directly with the
0-based index**, so `x-order: 0` ties with the first field — use `x-order: -1` to force a field truly first.

## Tests

`tests/` mirrors `src/`. Vitest + happy-dom. Unit tests for pure logic (`lib/`, masks, schema); component
tests via `@vue/test-utils` `mount` for `.vue` behavior (`BcCheckbox`, `BcInput`, `BcDropdown` so far).
`tests/_helpers/withSetup.ts` runs a composable inside a real component (for `useId()` / watch scope).
`coverage.exclude` currently drops `**/*.vue` — remove that line once component coverage matters.

## Conventions worth knowing

- Organisms compose molecules/atoms rather than reimplementing form/table/modal chrome — `BcFormCreate`
  drives `BcInput`/`BcDropdown`/… from a schema; `BcFormModal` wraps `BcFormCreate` in `Modal`.
- i18n keys for built-in strings live under the `bc` namespace.
- Deleted in the Atomic refactor: `BcEditableField`, `form-container` (`BcFormContainer`/`BcFormRow`/
  `BcFormB`/`BcFormBGroup`), Skeleton presets (`SkeletonAvatar`/`Text`/`Image`/`Badge`), `SkeletonGroup`,
  `BcScrollArea`.
- **Don't run git commands** unless asked — the user commits/pushes this submodule himself. Use plain
  `mv` (not `git mv`).
