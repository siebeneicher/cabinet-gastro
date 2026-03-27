# Abdellatif Cabinet Gastro — Software Specification v1

> AI-compact specification. Based on `specs/v1-requirements.md`.
> Version: **1.0.0**

---

## 1. Product Identity

| Property | Value |
|----------|-------|
| **Name** | Abdellatif Cabinet Gastro |
| **Version** | 1.0.0 (shown in sidebar footer + Settings + app title bar) |
| **Logo** | `assets/logo.svg` — displayed in sidebar header and login/splash |
| **Window title** | `Abdellatif Cabinet Gastro v1.0.0` |

---

## 2. Purpose & Goals

### Purpose

- Manage patients
- Manage gastro-specific consultations and procedures
- Store documents and attachments
- Export printable medical reports
- Create portable backups
- Assist consultation entry with AI

### Target users

| Role | Access |
|------|--------|
| **Doctor** | Full access: all modules, AI assistance, settings |
| **Assistant / Secretary** | Patient management, scheduling, documents, backups. No AI, no diagnosis editing |

### Product goals

The software must:

- Provide very fast patient search (instant feel)
- Support structured gastro-enterology records
- Remain simple for daily cabinet usage
- Work well on medium and small desktop screens
- Generate printable reports
- Provide portable backup/restore
- Assist but never replace doctor validation in AI workflows

---

## 3. Tech Stack

| Layer | Package | Version | Role |
|-------|---------|---------|------|
| Shell | Electron | ^34 | Desktop runtime, main process |
| Build | @electron-forge/cli | ^7.6 | Package & make (Win + Mac) |
| Frontend | @angular/cli | ^19 | SPA framework in renderer |
| UI | @angular/material | ^19 | Component library, M3 theming |
| UI layout | @angular/cdk | ^19 | Overlay panels, drag-drop, a11y |
| DB | better-sqlite3 | ^11 | Local SQLite, sync API, native |
| PDF | pdfmake | ^0.2 | PDF generation (main process) |
| Backup | archiver / adm-zip | ^7 / ^0.5 | Create/restore .zip backups |
| AI | @anthropic-ai/sdk | ^0.39 | Claude API for consultation assist |
| Test (unit) | vitest | ^3 | Fast unit + service tests |
| Test (component) | @angular/core/testing | ^19 | Angular TestBed |
| Test (E2E) | @playwright/test | ^1.50 | Electron E2E tests |
| Dev | concurrently + wait-on | latest | Parallel dev server |

---

## 4. Architecture

```
┌─────────────────────────────────────────────────┐
│                  Electron Main                   │
│                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │ Database  │ │ PDF Gen  │ │ Backup/Restore   │ │
│  │ (SQLite)  │ │ (pdfmake)│ │ (archiver/zip)   │ │
│  └────┬─────┘ └────┬─────┘ └───────┬──────────┘ │
│       │             │               │            │
│  ┌────┴─────────────┴───────────────┴──────────┐ │
│  │           IPC Handler Registry               │ │
│  └──────────────────┬──────────────────────────┘ │
│                     │ ipcMain.handle()           │
├─────────────────────┼───────────────────────────┤
│              preload.ts                          │
│         contextBridge.exposeInMainWorld          │
│              window.electronAPI                  │
├─────────────────────┼───────────────────────────┤
│                     │ invoke() / on()            │
│            Angular Renderer                      │
│                                                  │
│  ┌──────────┐ ┌────────────┐ ┌────────────────┐ │
│  │ Sidebar  │ │ Router     │ │ Overlay Panels │ │
│  │ (sidenav)│ │ (lazy mod) │ │ (CDK overlay)  │ │
│  └──────────┘ └────────────┘ └────────────────┘ │
└─────────────────────────────────────────────────┘
```

### Layer separation

```
UI layer               → Angular components, Material, routing
Domain / services      → Angular feature services, validation, state (signals)
IPC bridge             → preload.ts: contextBridge (invoke / on)
Persistence layer      → Electron repositories, SQLite, migrations
File / backup layer    → Electron services: archiver, adm-zip, fs
AI integration layer   → Electron ai.service.ts (adapter pattern, provider swappable)
```

### Process responsibilities

| Process | Responsibilities |
|---------|-----------------|
| **Main** | DB read/write, file system, PDF generation, backup/restore, AI API calls, app lifecycle |
| **Preload** | Expose `electronAPI.invoke(channel, data)` and `electronAPI.on(channel, callback)` |
| **Renderer** | All UI: Angular app, routing, forms, Material components, state (signals) |

### Security

- `contextIsolation: true`
- `nodeIntegration: false`
- CSP: `default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:`
- All DB/FS access via IPC only
- Local patient data protected by app workflows
- Audit trail required for sensitive edits

---

## 5. Project Structure

```
cabinet_abdellatif/
├── assets/
│   └── logo.svg                     # App logo
├── electron/
│   ├── main.ts                      # App lifecycle, window creation
│   ├── preload.ts                   # contextBridge API
│   ├── database/
│   │   ├── connection.ts            # SQLite init, migrations
│   │   ├── migrations/
│   │   │   └── 001-initial.sql      # DDL
│   │   └── repositories/
│   │       ├── patient.repo.ts
│   │       ├── visit.repo.ts
│   │       ├── procedure.repo.ts
│   │       ├── lab-result.repo.ts
│   │       ├── medication.repo.ts
│   │       ├── document.repo.ts
│   │       ├── backup.repo.ts
│   │       └── ai-draft.repo.ts
│   ├── ipc/
│   │   ├── index.ts                 # Register all handlers
│   │   ├── patient.ipc.ts
│   │   ├── visit.ipc.ts
│   │   ├── procedure.ipc.ts
│   │   ├── lab-result.ipc.ts
│   │   ├── medication.ipc.ts
│   │   ├── document.ipc.ts
│   │   ├── export.ipc.ts
│   │   ├── backup.ipc.ts
│   │   └── ai.ipc.ts
│   ├── services/
│   │   ├── pdf.service.ts           # pdfmake report generation
│   │   ├── backup.service.ts        # archiver + adm-zip
│   │   ├── file.service.ts          # file storage management
│   │   └── ai.service.ts            # Claude API (adapter pattern)
│   └── shared/
│       └── types.ts                 # Shared TS interfaces (IPC contracts)
├── src/                              # Angular app
│   ├── app/
│   │   ├── app.component.ts         # Shell: toolbar + sidenav + router-outlet
│   │   ├── app.config.ts            # Providers, routes
│   │   ├── app.routes.ts            # Top-level lazy routes
│   │   ├── core/
│   │   │   ├── services/
│   │   │   │   └── ipc.service.ts   # Angular wrapper for window.electronAPI
│   │   │   └── guards/
│   │   │       └── data-loaded.guard.ts
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── sidebar/
│   │   │   │   │   └── sidebar.component.ts
│   │   │   │   ├── overlay-panel/
│   │   │   │   │   └── overlay-panel.component.ts
│   │   │   │   ├── confirm-dialog/
│   │   │   │   │   └── confirm-dialog.component.ts
│   │   │   │   ├── search-bar/
│   │   │   │   │   └── search-bar.component.ts
│   │   │   │   └── stub-page/
│   │   │   │       └── stub-page.component.ts   # "Coming soon" placeholder
│   │   │   ├── pipes/
│   │   │   │   ├── date-format.pipe.ts
│   │   │   │   └── patient-name.pipe.ts
│   │   │   └── models/
│   │   │       └── index.ts         # Frontend model interfaces
│   │   ├── features/
│   │   │   ├── dashboard/
│   │   │   │   ├── dashboard.component.ts
│   │   │   │   └── dashboard.routes.ts
│   │   │   ├── patients/
│   │   │   │   ├── patient-list/
│   │   │   │   │   └── patient-list.component.ts
│   │   │   │   ├── patient-detail/
│   │   │   │   │   └── patient-detail.component.ts
│   │   │   │   ├── patient-form/
│   │   │   │   │   └── patient-form.component.ts
│   │   │   │   ├── patients.service.ts
│   │   │   │   └── patients.routes.ts
│   │   │   ├── consultations/
│   │   │   │   ├── consultation-list/
│   │   │   │   │   └── consultation-list.component.ts
│   │   │   │   ├── consultation-form/
│   │   │   │   │   └── consultation-form.component.ts
│   │   │   │   ├── consultations.service.ts
│   │   │   │   └── consultations.routes.ts
│   │   │   ├── procedures/
│   │   │   │   ├── procedure-list/
│   │   │   │   │   └── procedure-list.component.ts
│   │   │   │   ├── procedure-form/
│   │   │   │   │   └── procedure-form.component.ts
│   │   │   │   ├── procedures.service.ts
│   │   │   │   └── procedures.routes.ts
│   │   │   ├── lab-results/
│   │   │   │   ├── lab-result-list/
│   │   │   │   │   └── lab-result-list.component.ts
│   │   │   │   ├── lab-result-form/
│   │   │   │   │   └── lab-result-form.component.ts
│   │   │   │   ├── lab-results.service.ts
│   │   │   │   └── lab-results.routes.ts
│   │   │   ├── medications/
│   │   │   │   ├── medication-list/
│   │   │   │   │   └── medication-list.component.ts
│   │   │   │   ├── medication-form/
│   │   │   │   │   └── medication-form.component.ts
│   │   │   │   ├── medications.service.ts
│   │   │   │   └── medications.routes.ts
│   │   │   ├── documents/
│   │   │   │   ├── document-list/
│   │   │   │   │   └── document-list.component.ts
│   │   │   │   ├── documents.service.ts
│   │   │   │   └── documents.routes.ts
│   │   │   ├── export/
│   │   │   │   ├── export.component.ts
│   │   │   │   ├── export.service.ts
│   │   │   │   └── export.routes.ts
│   │   │   ├── backup/
│   │   │   │   ├── backup.component.ts
│   │   │   │   ├── backup.service.ts
│   │   │   │   └── backup.routes.ts
│   │   │   └── settings/
│   │   │       ├── settings.component.ts
│   │   │       └── settings.routes.ts
│   │   └── theme/
│   │       ├── theme.scss             # M3 custom theme definition
│   │       └── _variables.scss
│   ├── index.html
│   ├── main.ts                        # Angular bootstrap
│   └── styles.scss                    # Global styles
├── specs/
│   ├── v1-requirements.md
│   ├── v1-specification.md            # THIS DOCUMENT
│   └── v1-execution.md               # Execution plan
├── test/
│   └── app.test.js                    # Playwright E2E
├── forge.config.js
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.electron.json
├── package.json
└── .gitignore
```

---

## 6. Data Layer

### Database: SQLite via better-sqlite3

- **Location**: `app.getPath('userData')/cabinet.db`
- **Attachments**: `app.getPath('userData')/files/<patient_id>/`
- **Migrations**: sequential SQL files in `electron/database/migrations/`
- **Access pattern**: repository classes called from IPC handlers (synchronous)

### Schema DDL

```sql
-- 001-initial.sql

CREATE TABLE IF NOT EXISTS patient (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  birth_date      TEXT,              -- ISO 8601
  sex             TEXT CHECK(sex IN ('M','F','O')),
  phone           TEXT,
  email           TEXT,
  address         TEXT,
  insurance_info  TEXT,
  emergency_contact TEXT,
  referring_doctor TEXT,
  notes           TEXT,
  status          TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','archived')),
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at      TEXT
);

CREATE INDEX idx_patient_name ON patient(last_name, first_name);
CREATE INDEX idx_patient_phone ON patient(phone);
CREATE INDEX idx_patient_status ON patient(status);

CREATE TABLE IF NOT EXISTS visit (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id      INTEGER NOT NULL REFERENCES patient(id),
  visit_date      TEXT NOT NULL,     -- ISO 8601
  doctor          TEXT,
  reason          TEXT,
  symptoms        TEXT,              -- JSON array or free text
  diagnosis       TEXT,
  treatment_plan  TEXT,
  notes           TEXT,
  follow_up_date  TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_visit_patient ON visit(patient_id);
CREATE INDEX idx_visit_date ON visit(visit_date);
CREATE INDEX idx_visit_diagnosis ON visit(diagnosis);

CREATE TABLE IF NOT EXISTS procedure_record (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id      INTEGER NOT NULL REFERENCES patient(id),
  visit_id        INTEGER REFERENCES visit(id),
  procedure_type  TEXT NOT NULL CHECK(procedure_type IN (
                    'gastroscopy','colonoscopy','rectoscopy','other'
                  )),
  procedure_date  TEXT NOT NULL,
  indication      TEXT,
  preparation_quality TEXT,
  sedation        TEXT,
  findings        TEXT,
  biopsy_taken    INTEGER NOT NULL DEFAULT 0,
  complications   TEXT,
  conclusion      TEXT,
  report_file     TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_procedure_patient ON procedure_record(patient_id);
CREATE INDEX idx_procedure_date ON procedure_record(procedure_date);
CREATE INDEX idx_procedure_type ON procedure_record(procedure_type);

CREATE TABLE IF NOT EXISTS lab_result (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id      INTEGER NOT NULL REFERENCES patient(id),
  visit_id        INTEGER REFERENCES visit(id),
  test_type       TEXT NOT NULL,
  result_summary  TEXT,
  attachment_file TEXT,
  result_date     TEXT NOT NULL,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_lab_patient ON lab_result(patient_id);
CREATE INDEX idx_lab_date ON lab_result(result_date);

CREATE TABLE IF NOT EXISTS medication (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id      INTEGER NOT NULL REFERENCES patient(id),
  drug_name       TEXT NOT NULL,
  dosage          TEXT,
  frequency       TEXT,
  start_date      TEXT,
  end_date        TEXT,
  adherence       TEXT,
  side_effects    TEXT,
  notes           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_med_patient ON medication(patient_id);

CREATE TABLE IF NOT EXISTS document (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id      INTEGER NOT NULL REFERENCES patient(id),
  visit_id        INTEGER REFERENCES visit(id),
  procedure_id    INTEGER REFERENCES procedure_record(id),
  file_name       TEXT NOT NULL,
  file_path       TEXT NOT NULL,     -- relative to userData/files/
  file_type       TEXT,              -- 'report','scan','image','lab','procedure_image','other'
  file_size       INTEGER,
  mime_type       TEXT,
  description     TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_doc_patient ON document(patient_id);
CREATE INDEX idx_doc_visit ON document(visit_id);

CREATE TABLE IF NOT EXISTS backup_record (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  backup_date     TEXT NOT NULL DEFAULT (datetime('now')),
  backup_type     TEXT NOT NULL CHECK(backup_type IN ('full','patient','documents')),
  file_name       TEXT NOT NULL,
  file_size       INTEGER,
  created_by      TEXT,
  restore_test_status TEXT,
  notes           TEXT
);

CREATE TABLE IF NOT EXISTS ai_consultation_draft (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id      INTEGER NOT NULL REFERENCES patient(id),
  visit_id        INTEGER REFERENCES visit(id),
  input_text      TEXT NOT NULL,
  structured_output TEXT,            -- JSON
  suggestions     TEXT,              -- JSON
  validated_by_doctor INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_ai_patient ON ai_consultation_draft(patient_id);

CREATE TABLE IF NOT EXISTS audit_log (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name      TEXT NOT NULL,
  record_id       INTEGER NOT NULL,
  action          TEXT NOT NULL CHECK(action IN ('create','update','delete','restore')),
  old_values      TEXT,
  new_values      TEXT,
  timestamp       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_audit_table ON audit_log(table_name, record_id);
```

---

## 7. IPC API Contract

### Preload bridge

```typescript
// electron/preload.ts
contextBridge.exposeInMainWorld('electronAPI', {
  invoke: (channel: string, data?: any) => ipcRenderer.invoke(channel, data),
  on: (channel: string, callback: (...args: any[]) => void) => {
    const sub = (_event: any, ...args: any[]) => callback(...args);
    ipcRenderer.on(channel, sub);
    return () => ipcRenderer.removeListener(channel, sub);
  }
});
```

### Channel registry

| Channel | Request | Response | Description |
|---------|---------|----------|-------------|
| **Patient** | | | |
| `patient:list` | `{ search?, status?, page?, limit? }` | `{ data: Patient[], total: number }` | Paginated list |
| `patient:get` | `{ id }` | `Patient` | Single patient |
| `patient:create` | `CreatePatient` | `Patient` | Create |
| `patient:update` | `{ id } & Partial<Patient>` | `Patient` | Update |
| `patient:archive` | `{ id }` | `{ success }` | Soft-delete |
| `patient:restore` | `{ id }` | `{ success }` | Restore |
| `patient:history` | `{ id }` | `AuditLog[]` | Edit history |
| **Visit** | | | |
| `visit:list` | `{ patientId, page?, limit? }` | `{ data: Visit[], total }` | Visits for patient |
| `visit:get` | `{ id }` | `Visit` | Single visit |
| `visit:create` | `CreateVisit` | `Visit` | Create |
| `visit:update` | `{ id } & Partial<Visit>` | `Visit` | Update |
| `visit:delete` | `{ id }` | `{ success }` | Soft-delete |
| **Procedure** | | | |
| `procedure:list` | `{ patientId?, type?, page?, limit? }` | `{ data: Procedure[], total }` | List |
| `procedure:get` | `{ id }` | `Procedure` | Single |
| `procedure:create` | `CreateProcedure` | `Procedure` | Create |
| `procedure:update` | `{ id } & Partial<Procedure>` | `Procedure` | Update |
| `procedure:delete` | `{ id }` | `{ success }` | Delete |
| **Lab Result** | | | |
| `lab:list` | `{ patientId, page?, limit? }` | `{ data: LabResult[], total }` | List |
| `lab:get` | `{ id }` | `LabResult` | Single |
| `lab:create` | `CreateLabResult` | `LabResult` | Create |
| `lab:update` | `{ id } & Partial<LabResult>` | `LabResult` | Update |
| `lab:delete` | `{ id }` | `{ success }` | Delete |
| **Medication** | | | |
| `medication:list` | `{ patientId }` | `Medication[]` | All for patient |
| `medication:create` | `CreateMedication` | `Medication` | Create |
| `medication:update` | `{ id } & Partial<Medication>` | `Medication` | Update |
| `medication:delete` | `{ id }` | `{ success }` | Delete |
| **Document** | | | |
| `document:list` | `{ patientId?, visitId?, procedureId? }` | `Document[]` | List |
| `document:upload` | `{ patientId, visitId?, procedureId?, filePath, description? }` | `Document` | Upload & store |
| `document:download` | `{ id }` | `{ filePath }` | Get file path |
| `document:delete` | `{ id }` | `{ success }` | Delete file + record |
| **Search** | | | |
| `search:global` | `{ query, filters?: SearchFilters }` | `SearchResults` | Cross-entity search |
| **Export** | | | |
| `export:patient-pdf` | `{ patientId }` | `{ filePath }` | Full patient PDF |
| `export:visit-pdf` | `{ visitId }` | `{ filePath }` | Consultation PDF |
| `export:procedure-pdf` | `{ procedureId }` | `{ filePath }` | Procedure report PDF |
| `export:search-results` | `{ filters }` | `{ filePath }` | Filtered export |
| `export:summary-pdf` | `{ patientId, dateRange? }` | `{ filePath }` | Printable summary |
| **Backup** | | | |
| `backup:create` | `{ type: 'full'\|'patient', patientId? }` | `BackupRecord` | Create backup |
| `backup:restore` | `{ filePath }` | `{ success }` | Restore from file |
| `backup:list` | `{}` | `BackupRecord[]` | History |
| `backup:download` | `{ id }` | `{ filePath }` | Get file path |
| **AI** | | | |
| `ai:assist` | `{ patientId, inputText, context? }` | `AIConsultationDraft` | Generate suggestions |
| `ai:validate` | `{ draftId }` | `{ success }` | Mark validated |
| **File** | | | |
| `file:select` | `{ filters? }` | `{ filePath } \| null` | Open file dialog |
| `file:save-dialog` | `{ defaultName }` | `{ filePath } \| null` | Save dialog |
| **App** | | | |
| `app:get-version` | `{}` | `{ version, electron, node }` | App info |

---

## 8. Angular Module Tree

```
AppComponent (shell: toolbar + sidenav + router-outlet)
├── CoreModule (singleton)
│   └── IpcService (injectable, wraps window.electronAPI)
├── SharedModule
│   ├── SidebarComponent
│   ├── OverlayPanelComponent
│   ├── ConfirmDialogComponent
│   ├── SearchBarComponent
│   ├── StubPageComponent          # "Coming soon" for future features
│   ├── DateFormatPipe
│   └── PatientNamePipe
└── Feature Routes (lazy-loaded)
    ├── /dashboard      → DashboardComponent
    ├── /patients       → PatientListComponent
    ├── /patients/:id   → PatientDetailComponent (tabs)
    ├── /consultations  → ConsultationListComponent
    ├── /procedures     → ProcedureListComponent
    ├── /lab-results    → LabResultListComponent
    ├── /documents      → DocumentListComponent
    ├── /export         → ExportComponent
    ├── /backup         → BackupComponent
    └── /settings       → SettingsComponent
```

All feature modules use **standalone components** (Angular 19 default). No NgModules.

---

## 9. UI / UX Specification

### 9.1 Layout

```
┌─────────────────────────────────────────────────┐
│ [≡]  Abdellatif Cabinet Gastro        v1.0.0    │  ← top app bar
├────────┬────────────────────────────────────────┤
│ LOGO   │                                        │
│        │                                        │
│ □ Dash │    <router-outlet>                     │
│ □ Pat  │                                        │
│ □ Cons │    Central content area                │
│ □ Proc │                                        │
│ □ Lab  │                                        │
│ □ Docs │                                        │
│ □ Exp  │──────────────────────┬─────────────────│
│ □ Back │                      │ OVERLAY PANEL   │
│ □ Sett │                      │ (slide-in right)│
│        │                      │                 │
│ ────── │                      │                 │
│ v1.0.0 │                      │                 │
└────────┴──────────────────────┴─────────────────┘
```

### 9.2 Sidebar main menu

| Icon | Label | Route | MVP Status | Badge |
|------|-------|-------|------------|-------|
| `dashboard` | Dashboard | `/dashboard` | **MVP** | — |
| `people` | Patients | `/patients` | **MVP** | patient count |
| `medical_services` | Consultations | `/consultations` | Stub | — |
| `biotech` | Procedures | `/procedures` | Stub | — |
| `science` | Lab Results | `/lab-results` | Stub | — |
| `folder` | Documents | `/documents` | Stub | — |
| `download` | Reports / Export | `/export` | Stub | — |
| `backup` | Backups | `/backup` | Stub | — |
| `settings` | Settings | `/settings` | Stub | — |

**Stub behavior**: Menu items for non-MVP features are visible but navigate to `StubPageComponent` showing feature name, brief description, and "Coming in a future update" message. This signals the full feature roadmap to users.

**Sidebar footer**: Logo (small) + version number `v1.0.0`

### 9.3 Right overlay panel

**Use overlay for**:

- AI assistance panel (opened alongside consultation form)
- Patient quick summary without leaving current screen
- Document details / metadata preview
- Export options secondary to current workflow
- History / audit trail inspection
- Quick edit forms (patient, medication, lab result)

**Do NOT use overlay for**:

- Large multi-step full forms
- Critical destructive actions (use confirm dialog instead)
- Full backup restore workflow (full page)

### 9.4 Overlay panel specs

| Trigger | Panel content | Width |
|---------|--------------|-------|
| "Add Patient" / Edit | Patient form | 480px |
| Consultation row / "Add" | Consultation form + AI assist | 560px |
| Procedure row / "Add" | Procedure form | 560px |
| Lab result row / "Add" | Lab result form | 480px |
| Medication row / "Add" | Medication form | 400px |
| Quick search result click | Patient summary card | 400px |
| AI assist button | AI suggestions panel | 400px |
| Document click | Document metadata + preview link | 400px |
| History icon | Audit trail timeline | 400px |

### 9.5 Responsive behavior

Must support standard desktop and smaller laptop widths.

| Breakpoint | Sidebar | Tables | Overlay |
|------------|---------|--------|---------|
| `>=1280px` (lg) | Expanded with labels | Full mat-table | Side panel 480-560px |
| `960-1279px` (md) | Icon-only (56px) | Full mat-table | Side panel 420px |
| `<960px` (sm) | Hidden (hamburger toggle) | Card layout | Full-screen bottom sheet |

Responsive rules:
- Sidebar may collapse to icons
- Tables switch to denser or card-like layouts where needed
- Overlay width adapts to viewport
- Forms stack vertically on narrower screens

---

## 10. Screen Specifications

### 10.1 Dashboard (`/dashboard`) — MVP

**Components**: `DashboardComponent`

| Section | Data source | Display |
|---------|------------|---------|
| Recent patients | `patient:list` (limit 10, sort: updated_at desc) | mat-list with avatar initials |
| Pending follow-ups | `visit:list` (follow_up_date <= today + 7d) | mat-card list |
| Quick search | `search:global` | SearchBarComponent |
| Backup status | `backup:list` (limit 1) | mat-card with last backup date |
| Stats | aggregate queries | mat-card grid: total patients, visits this month, procedures this month |

### 10.2 Patient List (`/patients`) — MVP

**Components**: `PatientListComponent`

| Element | Spec |
|---------|------|
| Search bar | Debounced input (instant feel) → `patient:list` with search param |
| Filters | Status toggle (active/archived), date range |
| Table columns | Name, DOB, Phone, Status, Last visit, Actions |
| Actions | View (navigate), Edit (overlay), Archive (confirm dialog) |
| FAB | "+ Add Patient" → opens PatientFormComponent in overlay |
| Export button | `export:search-results` with current filters |
| Pagination | mat-paginator, 25/50/100 per page |

Search must support: patient name, phone, patient ID, diagnosis, date, procedure type.

### 10.3 Patient Detail (`/patients/:id`) — MVP (Profile tab only, rest stubbed)

**Components**: `PatientDetailComponent` with mat-tab-group

| Tab | Content | Actions | MVP Status |
|-----|---------|---------|------------|
| Profile | Patient info card, edit → overlay | Edit, Archive | **MVP** |
| Consultations | Visit list for patient | Add/View/Edit (overlay) | Stub |
| Procedures | Procedure list for patient | Add/View/Edit (overlay) | Stub |
| Lab/Imaging | Lab result list | Add/View/Download | Stub |
| Medications | Medication list (current + past) | Add/Edit/Stop (overlay) | Stub |
| Documents | File list with upload | Upload/Download/Delete | Stub |
| History | Audit log timeline | Read-only | Stub |

### 10.4 Consultation Form (overlay panel) — Phase 2

**Components**: `ConsultationFormComponent`

| Field | Control | Validation |
|-------|---------|------------|
| Visit date | mat-datepicker | Required |
| Doctor | mat-input | — |
| Reason | mat-input | Required |
| Symptoms | mat-chip-list (predefined gastro symptoms) | — |
| Diagnosis | mat-autocomplete (gastro diseases list) | — |
| Treatment plan | mat-textarea | — |
| Follow-up date | mat-datepicker | — |
| Notes | mat-textarea | — |
| **AI Assist** | Button → opens AI panel in right overlay | Doctor validates before save |

### 10.5 Procedure Form (overlay panel) — Phase 2

**Components**: `ProcedureFormComponent`

| Field | Control |
|-------|---------|
| Type | mat-select: gastroscopy, colonoscopy, rectoscopy, other |
| Date | mat-datepicker |
| Indication | mat-textarea |
| Preparation quality | mat-select: excellent, good, fair, poor |
| Sedation | mat-input |
| Findings | mat-textarea |
| Biopsy taken | mat-slide-toggle |
| Complications | mat-textarea |
| Conclusion | mat-textarea |
| Report/Images | File upload (multiple) |

### 10.6 Documents (`/documents`) — Phase 2

**Functions**:
- Upload file (associate with patient / consultation / procedure)
- Preview metadata (name, type, size, date, associations)
- Download / open file
- Delete file

**Supported content**: reports, scans, images, lab results, procedure images

### 10.7 Reports / Export (`/export`) — Phase 3

| Export type | Description |
|-------------|-------------|
| Patient file | Full patient record → PDF |
| Consultation report | Single consultation → PDF |
| Endoscopy report | Single procedure → PDF |
| Printable summary | Configurable date range summary → PDF |
| Filtered list | Search results → PDF/CSV |

### 10.8 Backup (`/backup`) — Phase 3

| Element | Description |
|---------|-------------|
| Create full backup | Button → `backup:create { type: 'full' }` |
| Create patient backup | Select patient → `backup:create { type: 'patient' }` |
| Restore | File select → `backup:restore` (full page, NOT overlay) |
| History | mat-table of backup records with download links |
| Manual creation | Always available |
| Scheduled backup | Future (nice-to-have) |

Backup must include: patient records, consultations, procedures, lab/imaging, medications, attached files, audit history. Must be restorable on another machine.

### 10.9 Settings (`/settings`) — Phase 4

| Setting | Control |
|---------|---------|
| Theme | Light / Dark toggle |
| Language | mat-select (future: FR, EN, AR) |
| AI API key | mat-input (password masked) |
| Default doctor name | mat-input |
| Backup directory | Directory picker |

---

## 11. AI Assistance Specification

AI is used **only as an assistant**. Doctor must always validate.

### AI features

| Feature | Description |
|---------|-------------|
| Structured text | Convert short notes into structured consultation text |
| Symptom completion | Suggest symptom/history field completion |
| Consultation summary | Generate draft consultation summary |
| Missing questions | Suggest questions the doctor should still ask |
| Draft referral/report | Generate draft letter/referral text |
| History summary | Summarize previous patient history before visit |

### AI rules

- AI content must be clearly labeled as "AI-generated"
- AI output cannot auto-save as final diagnosis
- Doctor must validate before save
- All AI-generated fields remain editable
- Diagnosis cannot be finalized by AI alone

### AI UI pattern

```
┌──────────────────────┬──────────────────┐
│  Consultation Form   │  AI Assistant    │
│  (main content)      │  (right overlay) │
│                      │                  │
│  [Visit date]        │  Structured      │
│  [Doctor]            │  complaint:      │
│  [Reason]            │  "Epigastric     │
│  [Symptoms...]       │   pain..."       │
│  [Diagnosis]         │                  │
│  [Treatment]         │  Duration: 3mo   │
│  [Notes]             │                  │
│                      │  Missing Qs:     │
│  [AI Assist ▶]       │  - Family hx?    │
│                      │  - NSAIDs use?   │
│                      │                  │
│                      │  [Accept] [Edit] │
│                      │  [Discard]       │
└──────────────────────┴──────────────────┘
```

### AI example flow

**Input**: `"epigastric pain, bloating after meals, reflux 3 months"`

**AI panel returns**:
- Structured complaint
- Symptom duration: 3 months
- Possible associated conditions
- Missing questions to ask
- Summary draft

Doctor can: accept (fills form fields), edit, or discard.

---

## 12. State Management

**Approach**: Angular signals (built-in). No NgRx.

```typescript
@Injectable({ providedIn: 'root' })
export class PatientsService {
  private patients = signal<Patient[]>([]);
  private loading = signal(false);
  private selectedPatient = signal<Patient | null>(null);

  readonly patients$ = this.patients.asReadonly();
  readonly loading$ = this.loading.asReadonly();
  readonly selected$ = this.selectedPatient.asReadonly();

  constructor(private ipc: IpcService) {}

  async loadPatients(params: PatientListParams): Promise<void> {
    this.loading.set(true);
    const result = await this.ipc.invoke('patient:list', params);
    this.patients.set(result.data);
    this.loading.set(false);
  }
}
```

---

## 13. Theming

### Angular Material M3 custom theme

```scss
@use '@angular/material' as mat;

$cabinet-theme: mat.define-theme((
  color: (
    theme-type: light,
    primary: mat.$azure-palette,
    tertiary: mat.$blue-palette,
  ),
  typography: (
    brand-family: 'Inter, sans-serif',
    plain-family: 'Inter, sans-serif',
  ),
  density: (scale: 0),
));

$cabinet-dark-theme: mat.define-theme((
  color: (
    theme-type: dark,
    primary: mat.$azure-palette,
    tertiary: mat.$blue-palette,
  ),
));

:root { @include mat.all-component-themes($cabinet-theme); }
.dark-theme { @include mat.all-component-colors($cabinet-dark-theme); }
```

- Dark mode stored in `localStorage`, toggled via `.dark-theme` class on `<body>`

---

## 14. Build & Packaging

### Dual build pipeline

```
ng build → dist/cabinet-abdellatif/
tsc -p tsconfig.electron.json → dist-electron/
electron-forge package/make → out/
```

### Scripts

```json
{
  "main": "dist-electron/main.js",
  "scripts": {
    "ng:serve": "ng serve",
    "ng:build": "ng build --base-href ./",
    "electron:compile": "tsc -p tsconfig.electron.json",
    "electron:dev": "concurrently \"ng serve\" \"wait-on http://localhost:4200 && electron .\"",
    "build": "npm run ng:build && npm run electron:compile",
    "start": "npm run build && electron-forge start",
    "package": "npm run build && electron-forge package",
    "make": "npm run build && electron-forge make",
    "test": "vitest run",
    "test:e2e": "npx playwright test",
    "test:watch": "vitest"
  }
}
```

### Forge config

```javascript
module.exports = {
  packagerConfig: {
    asar: true,
    icon: './assets/logo',
    ignore: [/^\/src$/, /^\/electron$/, /^\/specs$/, /^\/test$/, /tsconfig.*\.json$/, /angular\.json$/],
  },
  makers: [
    { name: '@electron-forge/maker-squirrel', config: {} },
    { name: '@electron-forge/maker-zip', platforms: ['darwin', 'win32'] },
    { name: '@electron-forge/maker-dmg', config: {} },
  ],
};
```

### Window loading

```typescript
if (process.env.NODE_ENV === 'development') {
  win.loadURL('http://localhost:4200');
} else {
  win.loadFile(path.join(__dirname, '..', 'dist', 'cabinet-abdellatif', 'browser', 'index.html'));
}
```

---

## 15. Business Rules

- Soft delete only for medical records (archive, never hard delete)
- Archived records remain searchable with filter
- Important medical edits must be logged (audit_log table)
- Documents must remain linked after backup restore
- Backups must be restorable on another machine
- Diagnosis cannot be finalized by AI alone
- Search must support: patient name, phone, ID, diagnosis, date, procedure type
- AI output requires doctor validation — clearly labeled as "AI-generated"

---

## 16. Non-functional Requirements

### Performance
- Patient search must feel instant (<100ms perceived)
- List screens must load quickly
- File attachments must not block UI (async upload/download)

### Reliability
- Restore process must be validated
- App should recover gracefully from local DB/file errors

### Privacy
- Local patient data protected by app workflows
- Access to files controlled by app
- Audit trail for sensitive edits

### Usability
- Minimal clicks for common workflows
- Clear medical form layout
- Printable reports with consistent formatting

### Portability
- Same behavior on Windows and macOS
- Export and backup must be machine-portable

---

## 17. Testing Strategy

| Layer | Tool | Scope | Location |
|-------|------|-------|----------|
| Unit | Vitest | Services, repos, pipes, utils | `**/*.spec.ts` |
| Component | Angular TestBed + Vitest | Components, form logic | `**/*.spec.ts` |
| IPC | Vitest | Handler ↔ repo wiring | `electron/**/*.spec.ts` |
| E2E | Playwright | Full app flows | `test/*.test.ts` |

### Key E2E scenarios
1. Launch → sidebar visible → dashboard loads → version displayed
2. Create patient → appears in list → search finds it instantly
3. Edit patient via overlay → changes saved → audit logged
4. Archive patient → filtered out → show archived → visible again
5. Stub menu items → show "coming soon" page
6. Toggle dark mode (Phase 3)

---

## 18. MVP Feature Roadmap

### Phase 1 — Foundation (MVP)

**Goal**: Working app shell with patient CRUD and search.

- Angular + Electron scaffold with build pipeline
- App shell: toolbar with logo + name + version, sidebar with all menu items
- SQLite database + migrations (full schema)
- IPC bridge (preload)
- **Patient CRUD**: create, edit, archive, restore, list, search
- Patient form in overlay panel
- Patient detail page (profile tab functional, other tabs stubbed)
- Dashboard (recent patients, quick search, stats)
- Stub pages for all non-MVP menu items ("Coming soon")
- Light theme
- Playwright E2E tests for core flows

### Phase 2 — Clinical

- Consultation form + list (overlay)
- Procedure form + list (overlay)
- Lab results form + list (overlay)
- Medications form + list (overlay)
- Patient detail tabs fully functional
- Documents: upload, preview metadata, download, delete
- Associate documents with patients / consultations / procedures

### Phase 3 — Output

- PDF export: patient file, consultation, procedure, printable summary
- Filtered list export
- Backup: create full, create per-patient, restore, history
- Dark theme toggle

### Phase 4 — Intelligence

- AI consultation assistance (Claude API adapter)
- AI suggestions panel in right overlay
- Doctor validation workflow
- Settings page (API key, doctor name, backup dir, language, theme)
- Audit log viewer in patient detail

---

## 19. Nice-to-have (Future)

- Calendar / appointments
- Multi-user roles (doctor vs secretary permissions)
- Sync / cloud mode
- Barcode / label printing
- Richer analytics dashboards
- Multilingual medical templates
- Scheduled automatic backup
- OCR / import from scanned reports
