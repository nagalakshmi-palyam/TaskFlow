# AI Usage & Verification Log (`AI-LOG.md`)

This log documents key AI interactions during the development of **TaskFlow**, including prompts, changes accepted or rejected, bugs caught, verification checks, and lessons learned.

---

## Interaction 1 — Reference Task Card Layout & Priority Badges

- **Stage:** UI / Task Card Alignment
- **Prompt Summary:** Analyzed the capstone brief and existing code; redesigned the task card to match the dark reference card layout while adding description, category, formatted due date, and distinct priority labels (`High`, `Medium`, `Low`).
- **Changes Accepted:**
  - Updated `#task-card-template` in `index.html` to a compact layout with an optional `.task-description`, metadata row (`.task-priority`, `.task-category`, `.task-due`), semantic status `<select>`, and pencil/trash `.icon-btn` controls.
  - Added dark/light pill badge CSS tokens (`--priority-high*`, `--priority-medium*`, `--priority-low*`) in `css/style.css`.
  - Added `formatDueDate()`, `isTaskOverdue()`, and `getPriorityClass()` in `js/app.js`.
- **Bugs Found & Fixed:** Parsing `YYYY-MM-DD` with `new Date(iso)` can shift dates by one day across timezones; fixed by splitting year/month/day and constructing `new Date(year, month - 1, day)` in local time.
- **Verification & Notes:** Ran `node --check js/app.js` (passed). Visual inspection in browser queued for final QA.

---

## Interaction 2 — Stage 3 JavaScript CRUD, Validation & Delete Modal

- **Stage:** JavaScript CRUD & Inline Validation
- **Prompt Summary:** Reviewed the initial Step 1 code in `js/app.js` before applying fixes, then implemented task creation, in-place editing, deletion with modal confirmation, inline status changes, and trimmed form validation.
- **Changes Accepted:**
  - Added `novalidate` on `#task-form` in `index.html` so JS controls validation feedback consistently via `#title-error`, `#description-error`, `#due-date-error`, and `aria-invalid="true"`.
  - Implemented `validateTaskForm()`, `startEditTask()`, `resetFormMode()`, `openDeleteDialog()`, and delegated `click` / `change` listeners on `#task-list`.
  - Added theme-aware styles for `#delete-dialog` and `.dialog-actions` in `css/style.css`.
- **Bugs Found & Fixed:**
  - Removed the inline HTML `pattern` attribute that triggered generic browser tooltips instead of custom inline error messages.
  - Added a guard in `handleDeleteTask()` so deleting a task currently open in Edit mode exits Edit mode cleanly instead of leaving stale `#task-id` state.
- **Verification & Notes:** Ran `node --check js/app.js` (passed).

---

## Interaction 3 — Dark / Light Theme Switching (`ThemeManager`)

- **Stage:** Theme Toggle Implementation
- **Prompt Summary:** Diagnosed why the header theme toggle button did not switch themes and extracted theme handling into a dedicated class.
- **Changes Accepted:**
  - Added `.theme-icon-sun` and `.theme-icon-moon` inside `#theme-toggle-btn` in `index.html`.
  - Created `js/themeManager.js` (`class ThemeManager`) to toggle `document.documentElement.dataset.theme`, update `aria-pressed` / `aria-label` / button text, and persist `"taskflow-theme"` in `localStorage`.
- **What I Learned:** CSS theme variables (`[data-theme="dark"]` and `[data-theme="light"]`) only take effect when JavaScript updates `dataset.theme` on `<html>` and restores the saved preference on startup.
- **Verification & Notes:** Ran `node --check js/themeManager.js` and `node --check js/app.js` (both passed).

---

## Interaction 4 — Stage 4 Search, Combined Filters, Non-Mutating Sort & Architecture Refactor

- **Stage:** Search, Filtering, Sorting & Code Organization
- **Prompt Summary:** Implemented case-insensitive search (`title` + `description`), Status/Category/Priority filters, and non-mutating sorting (`dueDate` / `priority`), and organized logic into classes outside `js/app.js`.
- **Changes Accepted / Rejected:**
  - **Rejected:** An intermediate split into two separate task classes (`js/taskCrud.js` + `js/taskManager.js`) created unnecessary indirection, so `TaskCrud` was merged back into `TaskManager` inside `js/taskManager.js` and `js/taskCrud.js` was removed.
  - **Accepted:** `TaskManager` owns `this.tasks`, CRUD methods, `getVisibleTasks()`, non-mutating `sortTasks()` (`[...taskList].sort(...)`), and `getSummaryCounts()`. Loaded scripts using classic `<script defer>` tags in `index.html` to avoid CORS issues when opening via `file://`.
- **Verification & Notes:** Verified with `node --check` and a Node assertion script covering CRUD, whitespace-padded mixed-case description search, combined filters, priority/date sorting, tie-breakers, and original array order preservation (passed).

---

## Interaction 5 — Stage 5 `localStorage` Persistence, Error Recovery & QA/README

- **Stage:** Persistence, Error Handling & QA Preparation
- **Prompt Summary:** Reviewed persistence requirements, implemented `saveTasks()` and `loadTasks()` with malformed-data recovery and storage failure reporting, ran static/unit QA checks, and prepared `README.md`.
- **Changes Accepted:**
  - Added `saveTasks()`, `loadTasks()`, and `isValidTaskRecord()` to `TaskManager` in `js/taskManager.js` to handle `null` (first visit), `JSON.parse` syntax errors, non-array payloads, partially invalid records, and `setItem`/`getItem` exceptions.
  - Updated `js/app.js` to load saved tasks on startup and inspect `saveResult.ok` after every mutation so storage errors surface in `#feedback-banner` without falsely claiming a successful save.
  - Drafted `README.md` with setup instructions, known limitations, and the acceptance test table.
- **Verification & Notes:**
  - **Observed:** Passed `node --check` on all JS files and Node unit tests with mocked `global.localStorage` (covering missing data, reload round-trip, `{broken` JSON, `{"notArray":true}`, partial invalid entries, and `QuotaExceededError`).
  - **Manual Check Required:** Execute the 15 browser acceptance tests locally and on the deployed GitHub Pages URL, capture 3 screenshots into `assets/`, and update `README.md` before final submission.
