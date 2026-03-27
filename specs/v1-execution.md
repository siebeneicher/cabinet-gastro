# Abdellatif Cabinet Gastro — Execution Plan v1

> Optimized for Claude Code execution. Parallel steps marked with `||`.
> Reference: `specs/v1-specification.md`

---

## Phase 1 — Foundation (MVP)

### Step 1.1: Project scaffold

**Goal**: Angular app inside Electron with build pipeline working.

```
Sequential: These depend on each other.
```

| # | Task | Files | Depends on |
|---|------|-------|------------|
| 1.1.1 | Initialize Angular project in `src/` with `ng new` (standalone, SCSS, skip git) | `angular.json`, `tsconfig.json`, `tsconfig.app.json`, `src/**` | — |
| 1.1.2 | Install Angular Material + CDK (`ng add @angular/material`) | `angular.json`, `src/styles.scss` | 1.1.1 |
| 1.1.3 | Create `tsconfig.electron.json` for Electron TypeScript compilation | `tsconfig.electron.json` | 1.1.1 |
| 1.1.4 | Rewrite `electron/main.ts` (replace old `main.js`) | `electron/main.ts` | 1.1.3 |
| 1.1.5 | Rewrite `electron/preload.ts` (replace old `preload.js`) | `electron/preload.ts` | 1.1.3 |
| 1.1.6 | Update `package.json` with all deps + scripts | `package.json` | 1.1.1 |
| 1.1.7 | Update `forge.config.js` with ignore rules | `forge.config.js` | 1.1.6 |
| 1.1.8 | Update `.gitignore` for Angular + Electron output | `.gitignore` | — |
| 1.1.9 | `npm install` + verify `npm run build` works | — | 1.1.6 |
| 1.1.10 | Verify `npm run electron:dev` launches Angular in Electron window | — | 1.1.9 |

**Cleanup**: Delete old `main.js`, `preload.js`, `renderer/` directory.

---

### Step 1.2: App shell + theming + shared components

**Goal**: Sidebar, toolbar, routing, theme, overlay panel — the visual skeleton.

```
Parallel: These 4 groups can be built independently after 1.1 is done.
```

#### Group A — Theme + global styles `||`

| # | Task | Files |
|---|------|-------|
| 1.2.A1 | Create M3 theme file | `src/app/theme/theme.scss`, `src/app/theme/_variables.scss` |
| 1.2.A2 | Setup global styles importing theme | `src/styles.scss` |
| 1.2.A3 | Add Inter font (or use system font stack) | `src/index.html` |

#### Group B — Shared components `||`

| # | Task | Files |
|---|------|-------|
| 1.2.B1 | `SidebarComponent` — mat-sidenav, menu items, logo, version, responsive collapse | `src/app/shared/components/sidebar/` |
| 1.2.B2 | `OverlayPanelComponent` — CDK overlay, slide-in-right animation, configurable width | `src/app/shared/components/overlay-panel/` |
| 1.2.B3 | `ConfirmDialogComponent` — mat-dialog for destructive actions | `src/app/shared/components/confirm-dialog/` |
| 1.2.B4 | `SearchBarComponent` — debounced input, emits search string | `src/app/shared/components/search-bar/` |
| 1.2.B5 | `StubPageComponent` — "Coming soon" placeholder with feature name + description | `src/app/shared/components/stub-page/` |

#### Group C — Core services `||`

| # | Task | Files |
|---|------|-------|
| 1.2.C1 | `IpcService` — wraps `window.electronAPI.invoke()` | `src/app/core/services/ipc.service.ts` |
| 1.2.C2 | Frontend model interfaces (Patient, Visit, Procedure, etc.) | `src/app/shared/models/index.ts` |
| 1.2.C3 | Pipes: `DateFormatPipe`, `PatientNamePipe` | `src/app/shared/pipes/` |

#### Group D — Routing + app shell `||`

| # | Task | Files |
|---|------|-------|
| 1.2.D1 | `AppComponent` — toolbar (logo + name + version) + mat-sidenav-container + router-outlet | `src/app/app.component.ts` |
| 1.2.D2 | `app.routes.ts` — all routes, lazy-loaded, stubs for non-MVP | `src/app/app.routes.ts` |
| 1.2.D3 | `app.config.ts` — providers (router, animations, Material) | `src/app/app.config.ts` |

**Integration**: After all groups complete, verify: sidebar renders, all menu items clickable, stub pages show for non-MVP items, overlay opens/closes.

---

### Step 1.3: Database + IPC layer

**Goal**: SQLite database, migrations, patient repository, IPC handlers.

```
Parallel: Electron-side (A) and Angular-side (B) can be built simultaneously.
```

#### Group A — Electron persistence `||`

| # | Task | Files |
|---|------|-------|
| 1.3.A1 | `connection.ts` — init SQLite, run migrations, get DB instance | `electron/database/connection.ts` |
| 1.3.A2 | `001-initial.sql` — full DDL from spec section 6 | `electron/database/migrations/001-initial.sql` |
| 1.3.A3 | `patient.repo.ts` — list, get, create, update, archive, restore, search | `electron/database/repositories/patient.repo.ts` |
| 1.3.A4 | `audit.repo.ts` — log create/update/delete actions | `electron/database/repositories/audit.repo.ts` |
| 1.3.A5 | `electron/shared/types.ts` — IPC request/response interfaces | `electron/shared/types.ts` |

#### Group B — IPC handlers `||`

| # | Task | Files | Depends on |
|---|------|-------|------------|
| 1.3.B1 | `patient.ipc.ts` — register all patient:* handlers | `electron/ipc/patient.ipc.ts` | 1.3.A3 |
| 1.3.B2 | `ipc/index.ts` — register all IPC modules | `electron/ipc/index.ts` | 1.3.B1 |
| 1.3.B3 | Update `electron/main.ts` to init DB + register IPC on app.whenReady | `electron/main.ts` | 1.3.A1, 1.3.B2 |

#### Group C — App version IPC `||`

| # | Task | Files |
|---|------|-------|
| 1.3.C1 | `app:get-version` handler returning package.json version + electron + node | `electron/ipc/app.ipc.ts` |

---

### Step 1.4: Patient feature (MVP core)

**Goal**: Full patient CRUD with list, search, detail, form overlay.

```
Parallel: These 3 components can be built independently.
```

#### Group A — Patient list `||`

| # | Task | Files |
|---|------|-------|
| 1.4.A1 | `PatientsService` — Angular service using IpcService, signals-based state | `src/app/features/patients/patients.service.ts` |
| 1.4.A2 | `PatientListComponent` — table, search, filters, pagination, FAB → overlay | `src/app/features/patients/patient-list/` |
| 1.4.A3 | `patients.routes.ts` — lazy routes | `src/app/features/patients/patients.routes.ts` |

#### Group B — Patient form (overlay) `||`

| # | Task | Files |
|---|------|-------|
| 1.4.B1 | `PatientFormComponent` — reactive form, all patient fields, create/edit mode | `src/app/features/patients/patient-form/` |

#### Group C — Patient detail `||`

| # | Task | Files |
|---|------|-------|
| 1.4.C1 | `PatientDetailComponent` — mat-tab-group, profile tab functional, other tabs stubbed | `src/app/features/patients/patient-detail/` |

**Integration**: After all groups, verify: create patient → appears in list → search finds it → edit via overlay → archive → show archived → restore.

---

### Step 1.5: Dashboard

**Goal**: Dashboard with recent patients, quick search, stats.

| # | Task | Files |
|---|------|-------|
| 1.5.1 | `DashboardComponent` — recent patients list, quick search, patient count stat cards | `src/app/features/dashboard/` |
| 1.5.2 | `dashboard.routes.ts` | `src/app/features/dashboard/dashboard.routes.ts` |

---

### Step 1.6: Logo + assets

```
Parallel with any other step.
```

| # | Task | Files |
|---|------|-------|
| 1.6.1 | Create SVG logo placeholder for "Abdellatif Cabinet Gastro" | `assets/logo.svg` |
| 1.6.2 | Add logo to sidebar header | Update `SidebarComponent` |
| 1.6.3 | Set Electron window title to include app name + version | Update `electron/main.ts` |

---

### Step 1.7: E2E tests

| # | Task | Files |
|---|------|-------|
| 1.7.1 | Update Playwright test: app launches, sidebar visible, version displayed | `test/app.test.ts` |
| 1.7.2 | Add test: create patient → list → search → find | `test/patient.test.ts` |
| 1.7.3 | Add test: stub menu items → "coming soon" page | `test/stubs.test.ts` |

---

### Step 1.8: Final verification

```
Sequential.
```

| # | Task |
|---|------|
| 1.8.1 | `npm run build` succeeds |
| 1.8.2 | `npm run electron:dev` — app launches, all UI works |
| 1.8.3 | `npm run test:e2e` — all E2E tests pass |
| 1.8.4 | `npm run make` — produces installer for current platform |

---

## Execution dependency graph (Phase 1)

```
1.1 Scaffold
 │
 ├──→ 1.2.A Theme        ─┐
 ├──→ 1.2.B Shared comps  ├──→ 1.2 Integration
 ├──→ 1.2.C Core services ├──→   (verify shell)
 └──→ 1.2.D Routing + shell┘        │
                                      │
 1.1 ──→ 1.3.A DB + repos  ──┐       │
          1.3.C App version ──┤       │
                              ├──→ 1.3.B IPC handlers ──→ 1.3.B3 main.ts update
                              │                                    │
                              │                                    ▼
                              │                          ┌── 1.4.A Patient list
                              └──────────────────────────┤── 1.4.B Patient form    ─→ 1.4 Integration
                                                         └── 1.4.C Patient detail
                                                                                          │
                                   1.6 Logo (anytime) ────────────────────────────────────┤
                                                                                          │
                                                                    1.5 Dashboard ────────┤
                                                                                          │
                                                                    1.7 E2E tests ────────┤
                                                                                          │
                                                                    1.8 Final verify ─────┘
```

---

## Phase 2 — Clinical (summary)

After Phase 1 ships, execute in parallel:

```
|| Group A: Visit repo + IPC + ConsultationList + ConsultationForm
|| Group B: Procedure repo + IPC + ProcedureList + ProcedureForm
|| Group C: LabResult repo + IPC + LabResultList + LabResultForm
|| Group D: Medication repo + IPC + MedicationList + MedicationForm
|| Group E: Document repo + IPC + file.service + DocumentList
```

Then: integrate all tabs into PatientDetailComponent.

---

## Phase 3 — Output (summary)

```
|| Group A: pdf.service + export IPC handlers + ExportComponent
|| Group B: backup.service + backup IPC handlers + BackupComponent
|| Group C: Dark theme toggle in settings
```

---

## Phase 4 — Intelligence (summary)

```
Sequential (AI depends on consultation form from Phase 2):
1. ai.service.ts (Claude adapter)
2. ai.ipc.ts handlers
3. AI overlay panel component
4. Integration into ConsultationFormComponent
5. SettingsComponent (API key, preferences)
6. Audit log viewer in PatientDetailComponent
```

---

## Parallel execution cheat sheet

When asking Claude Code to execute a step, use this pattern:

```
"Execute Step 1.2 — build Groups A, B, C, D in parallel"
```

Claude will:
1. Create all files in Group A simultaneously with Group B, C, D
2. After all groups complete, run integration verification

For sequential steps:
```
"Execute Step 1.1 — scaffold (sequential)"
```

### Estimated step count

| Phase | Steps | Parallel groups | Est. files created/modified |
|-------|-------|-----------------|---------------------------|
| Phase 1 | 8 steps | 15 parallel groups | ~45 files |
| Phase 2 | 1 mega-step | 5 parallel groups | ~25 files |
| Phase 3 | 1 mega-step | 3 parallel groups | ~10 files |
| Phase 4 | 1 mega-step | sequential | ~8 files |
| **Total** | | | **~88 files** |
