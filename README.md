# Student Assignment Dashboard

A simple, responsive Student Assignment Dashboard built with **React (JavaScript) + Vite**, **Tailwind CSS**, and **React Router**. Designed to be beginner-readable and easy to explain in a technical interview—no backend, no Redux, no UI component libraries, and only `useState`, `useEffect`, and a single `Context`.

## Features

- **Mock Login with Persistent Session:** Switch between 2 professors and 5 students. Your active user and theme preference survive browser refresh.
- **Student Dashboard (`/student`):**
  - Shows only assignments assigned to the logged-in student (title, description, due date, status badge, Google Drive link).
  - Progress bar displaying completion (e.g., `3 of 5 submitted` on first load for Aarav Patel).
  - Two-step submit flow: click **Submit** → confirm inside an accessible dialog.
- **Professor Dashboard (`/professor`):**
  - Lists only assignments created by the logged-in professor with a completion bar per assignment.
  - Create (`/assignments/new`), edit (`/assignments/:id/edit`), and delete (with confirm dialog) only your own assignments.
  - Assign to **all students** or **selected students**.
  - View each assigned student's submission status and timestamp (`/assignments/:id`).
- **Productivity & UX:**
  - Search by title or description, filter by status, and sort by due date.
  - Overdue assignments are highlighted with a clear badge and rose accent border.
  - Class-based dark mode toggle persisted in `localStorage`.
  - Responsive layout with loading, error (with retry), and empty states.
  - Labelled form controls, ARIA attributes, keyboard focus rings, and `Escape` key closing dialogs.

## Setup

### Prerequisites
- Node.js (v20+ recommended)
- npm

### Run locally
```bash
npm install
npm run dev
```

### Other scripts
```bash
npm run build    # Production build into dist/
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

### Deployment (Vercel)
`vercel.json` rewrites all routes to `/index.html` so refreshing nested routes like `/student`, `/professor`, or `/assignments/new` works properly on a single-page application.

### Resetting demo data
All app data is stored in browser `localStorage` under keys prefixed with `assignment_dashboard_`. To start fresh with the original seed data, clear those keys in DevTools (**Application → Local Storage**) and refresh the page.

## Demo Accounts

| Role | Name | Email |
| --- | --- | --- |
| Professor | Dr. Priya Sharma | `priya.sharma@university.edu` |
| Professor | Prof. Arjun Mehta | `arjun.mehta@university.edu` |
| Student | Aarav Patel | `aarav.patel@university.edu` *(starts with 3 of 5 submitted)* |
| Student | Diya Nair | `diya.nair@university.edu` |
| Student | Kabir Verma | `kabir.verma@university.edu` |
| Student | Meera Iyer | `meera.iyer@university.edu` |
| Student | Rohan Kulkarni | `rohan.kulkarni@university.edu` |

Seed due dates are generated relative to today's date so overdue, pending, and submitted states are always visible on first load.

## Folder Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── AssignmentCard.jsx      # Reusable card for student & professor views
│   │   ├── AssignmentForm.jsx      # Shared form for creating and editing assignments
│   │   ├── ConfirmDialog.jsx       # Keyboard-friendly modal (Escape & backdrop close)
│   │   ├── FilterBar.jsx           # Search, status filter, and due date sort controls
│   │   ├── Navbar.jsx              # Sticky header, user info, dark mode toggle, logout
│   │   ├── ProgressBar.jsx         # Accessible progress/completion bar
│   │   ├── ProtectedRoute.jsx      # Guards routes by login state and role
│   │   ├── StateBanner.jsx         # Loading, error (with retry), and empty states
│   │   └── StatusBadge.jsx         # Submitted / Pending / Overdue badge
│   ├── context/
│   │   └── AppContext.jsx          # Single Context for currentUser & darkMode
│   ├── data/
│   │   └── seedData.js             # Initial 2 professors, 5 students, assignments & submissions
│   ├── pages/
│   │   ├── LoginPage.jsx           # Pick a professor or student profile
│   │   ├── StudentDashboard.jsx    # Student view + progress bar + two-step submit
│   │   ├── ProfessorDashboard.jsx  # Professor view + completion bars + delete flow
│   │   ├── AssignmentFormPage.jsx  # Create / edit wrapper with ownership check
│   │   └── AssignmentDetailPage.jsx# Per-student submission status breakdown
│   ├── utils/
│   │   ├── storage.js              # ONLY file that touches localStorage (async + delay)
│   │   └── assignmentHelpers.js    # Pure helpers: overdue check, status, formatting, filter/sort
│   ├── App.jsx                     # Route configuration
│   ├── main.jsx                    # Entry point (BrowserRouter + AppProvider)
│   └── index.css                   # Tailwind import + class-based dark mode config
├── index.html
├── vercel.json                     # SPA rewrite for route refresh
└── vite.config.js
```

## Component Architecture

```text
main.jsx
└── BrowserRouter
    └── AppProvider (AppContext: currentUser, darkMode, login, logout, toggleDarkMode)
        └── App (Routes)
            ├── /login ──────────────────► LoginPage
            ├── /student ────────────────► ProtectedRoute("student") ─► StudentDashboard
            ├── /professor ──────────────► ProtectedRoute("professor") ► ProfessorDashboard
            ├── /assignments/new ────────► ProtectedRoute("professor") ► AssignmentFormPage
            ├── /assignments/:id/edit ───► ProtectedRoute("professor") ► AssignmentFormPage
            └── /assignments/:id ────────► ProtectedRoute("professor") ► AssignmentDetailPage
```

- **Global state (`AppContext`):** Only stores values needed across every page—who is logged in and whether dark mode is on.
- **Local page state (`useState` + `useEffect`):** Assignments, submissions, search/filter inputs, and open dialogs live close to the page that uses them.
- **Shared UI components:** `AssignmentCard`, `AssignmentForm`, `ConfirmDialog`, `FilterBar`, `ProgressBar`, `StatusBadge`, and `StateBanner` prevent duplicate markup while keeping props simple and explicit.

## Data Model

- **`users`**: `{ id, name, email, role }` (`"professor"` | `"student"`)
- **`assignments`**: `{ id, title, description, dueDate, driveLink, createdBy, assignedTo }`
- **`submissions`**: `{ assignmentId, studentId, submittedAt }`

## Design Decisions

1. **All `localStorage` logic in one file (`src/utils/storage.js`):** Every read/write—including session and dark mode—goes through `async` functions with a short delay (`~250ms`). This simulates a real REST API, keeps components decoupled from storage details, and makes swapping in a real backend later straightforward.
2. **Only `useState`, `useEffect`, and one `Context`:** Avoids premature optimization hooks (`useMemo`, `useCallback`, `useReducer`) and external state libraries so every component reads cleanly top-to-bottom.
3. **Defense in depth for professor ownership:** Both the UI (`AssignmentFormPage`, `AssignmentDetailPage`) and the data layer (`updateAssignment`, `deleteAssignment` in `storage.js`) verify `assignment.createdBy === actorId`.
4. **End-of-day overdue rule:** `isOverdue()` compares against `YYYY-MM-DDT23:59:59` local time so an assignment due *today* stays pending until the day actually ends.
5. **Effect cleanup with `cancelled` flag:** Data-loading `useEffect` hooks guard state updates with a `let cancelled = false` flag to avoid updating state after unmount and to keep React 19 ESLint checks clean.
6. **Zero UI/icon libraries:** Built solely with Tailwind utility classes and two tiny inline SVGs so bundle size stays minimal and there are no opaque third-party abstractions to explain.
7. **SPA refresh safety (`vercel.json`):** Rewrites incoming paths to `/index.html` so direct navigation or page refreshes on nested routes never return a 404 from static hosting.
