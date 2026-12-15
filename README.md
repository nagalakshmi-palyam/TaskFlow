# TaskFlow — Smart Task Management Dashboard

TaskFlow is a responsive, interactive task management dashboard built with **HTML5, CSS3, and vanilla JavaScript** for a small operations team to track assignments, priorities, deadlines, and completion using browser `localStorage`.

> **Live Demo:** [https://nagalakshmi-palyam.github.io/TaskFlow/](https://nagalakshmi-palyam.github.io/TaskFlow/)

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
   git clone https://github.com/nagalakshmi-palyam/TaskFlow.git
   cd TaskFlow
   ```
2. Open `index.html` directly in your browser, **or** serve the folder locally:
   ```bash
   npx serve .
   ```
   *(No build step, package installation, or backend server is required.)*

---

## Screenshots

- **Desktop Dashboard (`1280px`):** `assets/desktop_dashboard.png`
- **Mobile Layout (`360px`):** `assets/mobile_layout.png`
- **Validation State:** `assets/validation-empty-state.png`
- **Empty Tasks State:** `assets/empty_tasks_layout.png`

![Desktop Dashboard](assets/desktop_dashboard.png)
![Mobile Layout](assets/mobile_layout.png)
![Validation and Empty State](assets/validation-empty-state.png)
![No tasks State](assets/empty_tasks_layout.png)


---

## Acceptance Test Evidence

### Automated Checks (Observed)

- `node --check js/taskManager.js`, `node --check js/themeManager.js`, `node --check js/app.js` — **Passed** (no syntax errors).
- Node unit assertions against `TaskManager` (using mocked `global.localStorage`) — **Passed**: verified CRUD, case-insensitive title/description search, combined filters, non-mutating sorting, summary counts, save/load round-trip, corrupt JSON recovery, and simulated `QuotaExceededError`.

### Deployed URL Acceptance Tests (`https://nagalakshmi-palyam.github.io/TaskFlow/`)

Tested directly in Chrome against the live GitHub Pages deployment (`https://nagalakshmi-palyam.github.io/TaskFlow/`):

| # | Test | Expected Result | Actual Result (Deployed URL — Chrome) | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Add valid task | One new task; total increases by one. | Card `"Prepare presentation"` rendered with all fields; form collapsed; `Total: 1`, `Pending: 1`; feedback banner confirmed creation. | Pass |
| 2 | Blank or short title | Inline validation shown; no task added. | `"   "` showed `"Title is required and cannot be blank spaces."`; `"ab"` showed `"Title must be between 3 and 80 characters."` plus `"Please choose a due date."`; `Total` remained `1`. | Pass |
| 3 | Edit task | Same ID and count; updated fields visible. | Edited title to `"Prepare final presentation"` and priority to `Medium`; updated in place (`Total: 1`, no duplicate); banner confirmed update. | Pass |
| 4 | Cancel edit/delete | Original task remains unchanged. | **Cancel Edit** preserved `"Prepare final presentation"` with banner `"Edit cancelled. No changes were saved."`; **Cancel** in delete modal preserved card (`Total: 1`). | Pass |
| 5 | Confirm delete | Task removed; counts updated. | Added `"Temp delete task"` (`Total: 2`), confirmed delete in `#delete-dialog`; card removed, `Total` returned to `1`, banner confirmed deletion. | Pass |
| 6 | Change status | Correct status and summary counts. | Changed status from `Pending` → `In Progress` (`In Progress: 1`) → `Completed` (`Completed: 1`); feedback banner updated on each change. | Pass |
| 7 | Search mixed case | Matching title or description appears. | Searched `"  sEmAnTiC  "` across 3 tasks; only `"Review HTML notes"` (description `"Semantic tags"`) rendered while `Total` remained `3`. | Pass |
| 8 | Combine filters | Only tasks matching all conditions appear. | Applied `Pending` + `Study` + `High`; only `"Review HTML notes"` rendered while summary cards remained `Total: 3`. | Pass |
| 9 | Reset filters | All tasks visible again. | Clicked **Reset Filters**; search cleared, dropdowns reset to `All` / `Earliest Due Date`, and all 3 tasks reappeared. | Pass |
| 10 | Sort by date/priority | Correct ordering; no task lost. | `Priority` sort ordered `High → Medium → Low`; `Earliest Due Date` sort ordered `16 Dec → 18 Dec → 20 Dec`; all 3 tasks intact. | Pass |
| 11 | Reload browser | Saved tasks, statuses, and theme restored. | Switched to Light Mode (`data-theme="light"`) and reloaded; Light Mode and all 3 tasks with their statuses persisted. | Pass |
| 12 | Invalid stored JSON | App opens safely with recovery feedback. | Set `taskflow-tasks` to `"{broken"` and reloaded; app opened cleanly with `0` console errors, `Total: 0`, and `.feedback-error` banner `"Saved task data was corrupted and could not be parsed. Started with an empty task list."`. | Pass |
| 13 | Past due date | Overdue shown only for incomplete tasks. | Added `"Past due task"` (`2026-12-01`, `Pending`) showing `"Overdue"` badge; changing status to `Completed` removed `"Overdue"` badge. | Pass |
| 14 | Mobile & keyboard | No horizontal overflow (`360px`/`768px`/`1280px`); controls usable. | Verified `scrollWidth <= innerWidth` at `360px` (`360/360`), `768px` (`753/768`), and `1280px` (`1265/1280`); `Tab` moved across skip link, theme toggle, `+ Add Task`, and search; `Escape` closed `#delete-dialog` without deleting. | Pass |
| 15 | No matching tasks | Helpful empty state + Reset button displayed. | Searching `"zzzznotfound"` showed `"No tasks match your current search or filters."` and **Reset Filters**; clicking it cleared search and restored all 4 tasks. | Pass |

---

## Known Limitations

- **Local-only persistence:** Tasks and theme preferences are stored in browser `localStorage` for a single device and origin; data is not synced across browsers, devices, or team members.
- **Storage quota:** Browser `localStorage` has limited capacity (typically ~5 MB per origin); write failures are surfaced in the UI banner without overwriting in-memory tasks.
- **Client-side only:** Uses fictional sample data with no user authentication, backend database, or multi-user conflict resolution.
