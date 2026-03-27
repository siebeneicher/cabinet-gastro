# v1 — Ad-hoc Features

Features added outside the original specification phases.

---

## 1. Internationalization (i18n) — FR / EN

**Added:** Phase 1 (post-MVP)

### Overview
Runtime language switching between French (default) and English. All user-facing UI strings are translated. Language choice persists across sessions via `localStorage`.

### Architecture

| Layer | File(s) | Role |
|---|---|---|
| Translation maps | `src/app/core/i18n/fr.ts`, `en.ts` | Flat `Record<string, string>` keyed by dot-notation (e.g. `nav.dashboard`, `form.lastName`) |
| Service | `src/app/core/i18n/translate.service.ts` | Singleton — exposes `lang` signal, `t(key, params?)` method, `toggle()`, `setLang()`. Persists via `localStorage('cabinet-lang')`. Default: `fr` |
| Pipe | `src/app/shared/pipes/translate.pipe.ts` | Impure pipe `t` — reads `lang` signal so Angular re-evaluates on switch. Usage: `{{ 'key' | t }}` or `{{ 'key' | t:{ name: value } }}` |

### Key decisions
- **No external library** — lightweight custom solution (~60 LOC service) using Angular signals. Avoids `@ngx-translate` dependency.
- **Impure pipe** — necessary so template bindings re-evaluate when `lang` signal changes.
- **Interpolation** — `{placeholder}` syntax in translation strings, replaced at runtime. E.g. `'dialog.archiveMessage': 'Are you sure you want to archive {name}?'`
- **`localStorage`** — chosen over Electron IPC for persistence because it works in both Electron and browser dev mode.

### UI
- Language toggle button in **sidebar footer** (bottom-left), showing `FR` / `EN` label with `translate` Material icon.
- Single click toggles between `fr` ↔ `en`.
- All text updates instantly (no page reload).

### Coverage
- ~120 translation keys per language
- All navigation labels, page titles, form labels, validation messages, button text, status labels, dialog titles/messages, empty states, stub descriptions, history log descriptions

### Files created/modified
**New:**
- `src/app/core/i18n/fr.ts`
- `src/app/core/i18n/en.ts`
- `src/app/core/i18n/translate.service.ts`
- `src/app/shared/pipes/translate.pipe.ts`

**Modified (added `TranslatePipe` + `TranslateService` usage):**
- `src/app/app.component.ts`
- `src/app/app.routes.ts`
- `src/app/shared/components/sidebar/sidebar.component.ts`
- `src/app/shared/components/stub-page/stub-page.component.ts`
- `src/app/shared/components/search-bar/search-bar.component.ts`
- `src/app/shared/components/confirm-dialog/confirm-dialog.component.ts`
- `src/app/features/dashboard/dashboard.component.ts`
- `src/app/features/patients/patient-list/patient-list.component.ts`
- `src/app/features/patients/patient-form/patient-form.component.ts`
- `src/app/features/patients/patient-detail/patient-detail.component.ts`
- `test/app.test.js` (updated assertions for FR default + added language toggle test)
