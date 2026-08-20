# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`@bibizyanki/bc-vue-ui` is a standalone Vue 3 UI component library, developed independently by the BC-core team and consumed as a **separate git submodule** nested inside `bc-igosha/packages/bc-vue-ui`. It has its own git history and remote, distinct from both the host project and from `bc-igosha` — changes here are committed/pushed from `packages/bc-vue-ui` independently (see README.md "Разработка пакета").

No build/lint/test scripts of its own (`main`/`types` in `package.json` point straight at `index.ts` — it's consumed as source, not a compiled package). `vue`, `vue-i18n`, `@heroicons/vue` are peer dependencies supplied by the host app.

Read `README.md` first — it has a full component catalog with props tables and usage examples for every component/widget, plus the CSS-utility class reference. This file covers cross-cutting internals the README doesn't spell out.

## Architecture

```
src/
├── core/       — initBcUi(), internal t() translation helper
├── utils/      — base components (button, input, dropdown, multi_select, modal, tabs,
│                  pagination, skeleton, alert, file_upload, text, tooltip, copy_wrapper, ...)
│   └── composables/  — cross-component composables (useFieldError, ...)
├── widgets/    — composite components (data_table, detail_list, confirm_modal,
│                  form_create, label_list, record_list)
├── i18n/       — built-in ru/kk translations, namespaced under `bc`
└── assets/css/ — reset.css + bibizyanki_utils.css (utility classes)
```

Everything is re-exported flat from the package root (`index.ts` → `export * from './src/utils'` / `'./src/widgets'`) — components, types, masks and enums all come from a single `@bibizyanki/bc-vue-ui` import, never from deep paths.

Note: `src/widgets/data_table copy/` is a stray unused duplicate of `data_table/` — not exported from `widgets/index.ts`. Don't edit it; if touching the table widget, the real one is `src/widgets/data_table/`.

### initBcUi (`src/core/i18n.ts`)

Must be called once in the host app (`initBcUi({ i18n, locales? })`) before any component renders. It captures the host's `vue-i18n` `t`/`mergeLocaleMessage` into a module-level closure and merges the library's built-in `ru`/`kk` messages under the `bc` namespace (plus any custom `locales` passed in). Internal `t()` warns to console and falls back to returning the raw key if called before `initBcUi()` — a component rendered before init just shows i18n keys instead of crashing.

### Shared field-validation pattern (`utils/composables/useFieldError.ts`)

Form-input-like components share one error/validation model via `useFieldError(getValue, getExternal, getError)`:
- **External vs internal errors**: `externalErrorMessage` prop always wins visually over internally-computed validation errors (`finalError = external ?? internal`).
- **Dirty-gated validation**: `validate()` is a no-op returning `true` until the field has been touched (`isDirty`, set by a `watch` on the value) unless called with `force: true` — this is what lets components validate on blur/submit without flashing errors on initial render.
- **Auto-clear**: internal error clears itself when the value changes (if no external error is set) or when an external error newly appears (suppresses the internal one).
- Component wraps this with its own pure `getError()` (sync validity check against its own `rules` prop) and exposes `validate`/`isValid`/`resetError` via `defineExpose` for the parent to call imperatively (e.g. `BcFormCreate` calling `validate()` on every field before submit).
- Currently used by `BcInput` (`useBcInput.ts`), `BcMultiSelect` (`useMultiSelect.ts`), `BcDropdown` (`useDropdown.ts`). `BcTextarea` and `BcFileUpload` still have their own separate ad-hoc error handling — not yet migrated to `useFieldError`.

### Masks (`utils/input/masks.ts`)

`BcInput` supports input masks (`phoneKzMask`, `anyDeskMask`, `createMask(...)`). When a mask has `emitFormatted: true` and a static `prefix` (e.g. IBAN's `KZ`), length-based validation rules (`minLen`/`maxLen`/`equalLength`) are measured **excluding** the prefix, since `modelValue` includes it but the rule is authored against the number of user-fillable slots — see the comment in `useBcInput.ts::getError`.

## Conventions worth knowing

- Widgets in `src/widgets/` compose `utils/` components rather than reimplementing form/table/modal chrome — e.g. `BcFormCreate` drives `BcInput`/`BcDropdown`/etc. from a schema, `BcFormModal` wraps `BcFormCreate` in `Modal`.
- i18n keys for built-in strings live under the `bc` namespace to avoid collisions with the host app's own translation keys.
