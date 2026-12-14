# TaskFlow — Smart Task Management Dashboard

TaskFlow is a responsive, interactive task management dashboard built with **HTML5, CSS3, and vanilla JavaScript** for a small operations team to track assignments, priorities, deadlines, and completion using browser `localStorage`.

> **Live Demo:** _Add your GitHub Pages URL here after deployment (e.g., `https://<your-username>.github.io/taskflow/`)_

---

## Features

- **Live Summary Cards:** Displays real-time **Total**, **Pending**, **In Progress**, and **Completed** counts derived from all stored tasks (independent of active search or filters).
- **Task Form & Inline Validation:** Create and edit tasks with trimmed validation (`title` 3–80 chars, optional `description` up to 300 chars, `category`, `priority`, required `dueDate`, and `status`), accessible `aria-invalid` states, and inline error messages.
- **Full CRUD & Confirmation Modal:** Edit tasks in place without creating duplicates, cancel edits safely, update status directly from each task card, and confirm deletions through an accessible `<dialog>` modal.
- **Visual Task Cards:** Priority pill badges (`High`, `Medium`, `Low`), optional description collapse, formatted local due dates, semantic status styling, and automatic **Overdue** badges for incomplete tasks past the local calendar date.
- **Search, Combined Filters & Non-Mutating Sort:** Case-insensitive search across titles and descriptions combined with Status, Category, and Priority filters, non-mutating sorting (Earliest Due Date or Priority `High → Medium → Low`), reset controls, and context-aware empty states.
- **Persistence & Recovery (`localStorage`):** Saves task mutations (`taskflow-tasks`) and theme preference (`taskflow-theme`) automatically, restores on reload, recovers gracefully from missing or malformed JSON, and reports storage write failures in the feedback banner.
- **Dark / Light Theme & Accessibility:** Toggle between dark (default) and light themes, skip-to-content link, visible `:focus-visible` outlines, and responsive layouts tested for `360px`, `768px`, and `1280px` viewports.

---

## Project Structure

```text
TaskFlow/
├── index.html            # Semantic HTML5 layout, form, controls, card template & modal
├── css/
│   └── style.css         # Theme variables, responsive Grid/Flexbox, cards & dialog styles
├── js/
│   ├── taskManager.js    # TaskManager class: state, CRUD, filter/sort, counts & localStorage
│   ├── themeManager.js   # ThemeManager class: dark/light switching & theme persistence
│   └── app.js            # UI controller: DOM rendering, validation & event listeners
├── assets/               # Screenshots for documentation
├── README.md             # Project overview, setup, limitations & test evidence
└── AI-LOG.md             # AI interactions and verification log
```

---

## Setup & Local Run

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/taskflow.git
   cd taskflow
   ```
2. Open `index.html` directly in your browser, **or** serve the folder locally:
   ```bash
   npx serve .
   ```
   *(No build step, package installation, or backend server is required.)*

---

## Screenshots

Save your screenshots inside `assets/` and verify the filenames below match:

- **Desktop Dashboard (`1280px`):** `assets/desktop-dashboard.png`
- **Mobile Layout (`360px`):** `assets/mobile-layout.png`
- **Validation / Empty State:** `assets/validation-empty-state.png`

<!-- Uncomment once image files are saved in assets/:
![Desktop Dashboard](assets/desktop-dashboard.png)
![Mobile Layout](assets/mobile-layout.png)
![Validation and Empty State](assets/validation-empty-state.png)
-->

---

## Acceptance Test Evidence

### Automated Checks (Observed)

- `node --check js/taskManager.js`, `node --check js/themeManager.js`, `node --check js/app.js` — **Passed** (no syntax errors).
- Node unit assertions against `TaskManager` (using mocked `global.localStorage`) — **Passed**: verified CRUD, case-insensitive title/description search, combined filters, non-mutating sorting, summary counts, save/load round-trip, corrupt JSON recovery, and simulated `QuotaExceededError`.

### Browser & Deployed URL Acceptance Tests

Run these manually in your browser locally and on the deployed GitHub Pages URL, then record the **Actual Result** and **Status**:

| # | Test | Expected Result | Actual Result (Local / Deployed) | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Add valid task | One new task; total increases by one. | _Pending browser run_ | Pending |
| 2 | Blank or short title | Inline validation shown; no task added. | _Pending browser run_ | Pending |
| 3 | Edit task | Same ID and count; updated fields visible. | _Pending browser run_ | Pending |
| 4 | Cancel edit/delete | Original task remains unchanged. | _Pending browser run_ | Pending |
| 5 | Confirm delete | Task removed; counts updated. | _Pending browser run_ | Pending |
| 6 | Change status | Correct status and summary counts. | _Pending browser run_ | Pending |
| 7 | Search mixed case | Matching title or description appears. | _Pending browser run_ | Pending |
| 8 | Combine filters | Only tasks matching all conditions appear. | _Pending browser run_ | Pending |
| 9 | Reset filters | All tasks visible again. | _Pending browser run_ | Pending |
| 10 | Sort by date/priority | Correct ordering; no task lost. | _Pending browser run_ | Pending |
| 11 | Reload browser | Saved tasks, statuses, and theme restored. | _Pending browser run_ | Pending |
| 12 | Invalid stored JSON | App opens safely with recovery feedback. | _Pending browser run_ | Pending |
| 13 | Past due date | Overdue shown only for incomplete tasks. | _Pending browser run_ | Pending |
| 14 | Mobile & keyboard | No horizontal overflow (`360px`/`768px`/`1280px`); controls usable. | _Pending browser run_ | Pending |
| 15 | No matching tasks | Helpful empty state + Reset button displayed. | _Pending browser run_ | Pending |

---

## Known Limitations

- **Local-only persistence:** Tasks and theme preferences are stored in browser `localStorage` for a single device and origin; data is not synced across browsers, devices, or team members.
- **Storage quota:** Browser `localStorage` has limited capacity (typically ~5 MB per origin); write failures are surfaced in the UI banner without overwriting in-memory tasks.
- **Client-side only:** Uses fictional sample data with no user authentication, backend database, or multi-user conflict resolution.
