# Assignment Hub — Student Assignment Dashboard (MERN)

A responsive, full-stack **Student Assignment & Course Management Dashboard** built with the **MERN stack** (MongoDB Atlas, Express, React, Node.js), **Tailwind CSS v4**, and **React Router**.

## Live Demo & Deliverables

- **Frontend (Vercel):** https://assignment-system-topaz.vercel.app
- **Backend API (Render):** https://assignment-system-rzqz.onrender.com/api/health
- **Demo Video (3–5 min):** https://drive.google.com/file/d/1pt5H5JR8PIc0P2LuHAGo9oX6SyOGDJAr/view?usp=sharing

### Screenshots

| Login | Student Dashboard |
| --- | --- |
| ![Login](./screenshots/login.png) | ![Student Dashboard](./screenshots/student-dashboard.png) |

| Student Groups | Professor Tracking Drill-Down |
| --- | --- |
| ![Student Groups](./screenshots/student-groups.png) | ![Professor Tracking](./screenshots/professor-tracking.png) |

---

## Features

### 1. Authentication (JWT + bcrypt)
- **Login & Register forms** with client-side and server-side validation and clear error messages.
- Choose **Student** or **Professor** on registration. Students select their **Semester (1–8)** once via a blocking popup on login, which locks permanently and enrolls them in that semester's default courses.
- Real **JWT session** (`Authorization: Bearer <token>`) stored in `localStorage` (`clientPrefs.js`), restored on refresh via `GET /api/auth/me`, and cleared on logout.

### 2. Professor Flow
- **Courses Dashboard (`/professor`):** Overview stats, course search, **Semester 1–8** filter, color-accented course cards, and a **Create Course** modal.
- **Course Assignments (`/professor/courses/:courseId`):** Create, edit, delete (with confirm dialog), search, filter by status/type, and sort by deadline.
- **Assignment Fields:** Title, description, **deadline (date & time)**, **OneDrive link**, and submission type (**Individual** or **Group**).
- **Submission Tracking (`/professor/courses/:courseId/assignments/:assignmentId`):** Summary counts, progress bar, and **All / Submitted / Not Submitted** drill-down tabs for both individual students and groups (showing group members, leader badges, timestamps, and any ungrouped students).

### 3. Student Flow & Groups
- **Courses Dashboard (`/student`):** Enrolled courses for the student's locked **Semester (1–8)** with course search, completion bars, overdue indicators, and group/leader badges.
- **Course Assignments & Groups (`/student/courses/:courseId`):**
  - Clean **Assignments** and **Groups** tabs.
  - **Individual:** Click **"Yes, I have submitted"** → confirm dialog → saves acknowledgement timestamp.
  - **Group:** Students can create a group (becomes **Leader**), join an existing group (1 group per student per course, case-insensitive unique names), or **leave a group** before any submission (leadership auto-transfers if the leader leaves; empty groups auto-delete).
    - **No group:** Shows *"You are not part of any group. Create or join one to submit this assignment."* with a button linking directly to the Groups tab.
    - **Group member:** Read-only message showing only the leader can acknowledge.
    - **Group leader:** Clicks **"Yes, I have submitted"** → confirm dialog → marks the entire group acknowledged.
    - Once acknowledged, **every group member** sees *"Acknowledged by [Leader] on [date and time]"*.

### 4. Polish & UX
- Overdue highlighting and **`Submitted late`** badges using exact date+time deadlines.
- Slide-in **toast notifications** (`aria-live="polite"`), hover transitions, progress bars, and status/type badges.
- Persistent class-based **dark mode**.
- Responsive across mobile, tablet, and desktop with loading, error (with retry), and empty states.
- Labelled controls, keyboard focus rings, ARIA dialog roles, and `Escape` key closing modals.

---

## Demo Accounts

Run `npm --prefix backend run seed` to populate these accounts and sample data (all 4 seeded courses are in **Semester 5**, and deadlines are generated relative to today so overdue, pending, and submitted states always show up):

| Role | Name | Email | Password | Highlights |
| --- | --- | --- | --- | --- |
| Professor | Dr. Priya Sharma | `priya.sharma@university.edu` | `prof123` | Teaches **CS301** & **CS305** |
| Professor | Prof. Arjun Mehta | `arjun.mehta@university.edu` | `prof123` | Teaches **CS302** & **CS308** |
| Student | Aarav Patel | `aarav.patel@university.edu` | `student123` | Leads **Team Alpha** in CS301 (pending group submit!) |
| Student | Diya Nair | `diya.nair@university.edu` | `student123` | Member in CS301; leads **Query Squad** in CS302 |
| Student | Kabir Verma | `kabir.verma@university.edu` | `student123` | Leads **Team Beta** in CS301 (already submitted) |
| Student | Meera Iyer | `meera.iyer@university.edu` | `student123` | Member in CS301; leads **Schema Builders** in CS302 |
| Student | Rohan Kulkarni | `rohan.kulkarni@university.edu` | `student123` | **No group in CS301** (shows create/join prompt) |

---

## Local Setup

### Prerequisites
- Node.js (v20+ recommended)
- A free **MongoDB Atlas** cluster (or local MongoDB)

### 1. Clone the repository
```bash
git clone https://github.com/Yug23IT013/assignment-system.git
cd assignment-system
```

### 2. Configure & run the Backend (`/backend`)
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB Atlas URI and a long random `JWT_SECRET`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/assignment-dashboard?retryWrites=true&w=majority
JWT_SECRET=your-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
Seed the database and start the API:
```bash
npm run seed
npm run dev
```
The API runs at `http://localhost:5000` (`GET /api/health` confirms it's up).

### 3. Configure & run the Frontend (`/frontend`)
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

### Scripts
- **Backend:** `npm run dev` · `npm start` · `npm run seed`
- **Frontend:** `npm run dev` · `npm run build` · `npm run preview` · `npm run lint`

---

## Folder Structure

```text
assignment-system/
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                         # Express app, CORS, JSON parser, routes, error handler
│       ├── server.js                      # Loads env, connects MongoDB, starts HTTP server
│       ├── config/db.js                   # Mongoose connection helper
│       ├── models/                        # User, Course, Assignment, Group, Submission schemas
│       ├── middleware/                    # verifyToken, requireRole, notFound, errorHandler
│       ├── controllers/                   # auth, course, assignment, group, submission logic
│       ├── routes/                        # REST API route definitions
│       └── seed/seed.js                   # Standalone seed script with relative dates
└── frontend/
    ├── .env.example
    ├── vercel.json                        # SPA rewrite rule for route refreshes
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx                        # Role-protected React Router routes + ToastContainer
        ├── main.jsx                       # BrowserRouter + AppProvider
        ├── index.css                      # Tailwind v4 + class-based dark mode + toast animation
        ├── context/AppContext.jsx         # Single Context: JWT session, darkMode, toasts
        ├── utils/
        │   ├── api.js                     # Single fetch client attaching Bearer JWT
        │   ├── clientPrefs.js             # ONLY file touching localStorage (token + dark mode)
        │   └── assignmentHelpers.js       # Date+time formatting, URL validation, filter/sort
        ├── components/
        │   ├── AssignmentCard.jsx         # Shared card with OneDrive link & overdue accent
        │   ├── AssignmentForm.jsx         # Shared create/edit form (datetime-local, type cards)
        │   ├── Breadcrumbs.jsx            # Course / assignment breadcrumb navigation
        │   ├── ConfirmDialog.jsx          # Accessible modal (Escape & backdrop close)
        │   ├── CourseCard.jsx             # Accent-coded course card with progress bar
        │   ├── CourseFormModal.jsx        # Create course modal (professor)
        │   ├── FilterBar.jsx              # Search, status, type & deadline sort controls
        │   ├── GroupPanel.jsx             # Create/join group & leader/member display
        │   ├── Navbar.jsx                 # Sticky header, initials avatar, dark mode, logout
        │   ├── ProgressBar.jsx            # Accessible completion bar
        │   ├── ProtectedRoute.jsx         # Guards routes by login state & role
        │   ├── StateBanner.jsx            # Loading, error (with retry), and empty states
        │   ├── StatusBadge.jsx            # StatusBadge + TypeBadge (Individual / Group)
        │   └── ToastContainer.jsx         # Auto-dismissing toast alerts
        └── pages/
            ├── LoginPage.jsx              # Email/password login form
            ├── RegisterPage.jsx           # Register with Student/Professor role picker
            ├── ProfessorDashboard.jsx     # Teaching overview + course cards + New Course
            ├── ProfessorCoursePage.jsx    # Course assignments list, filters & CRUD actions
            ├── AssignmentFormPage.jsx     # Create / edit assignment page
            ├── AssignmentDetailPage.jsx   # Student or group tracking drill-down
            ├── StudentDashboard.jsx       # Semester summary + enrolled course cards
            └── StudentCoursePage.jsx      # Assignments & Groups tabs + acknowledgements
```

---

## Component Structure Diagram

```text
main.jsx
└── BrowserRouter
    └── AppProvider (AppContext: currentUser, darkMode, toasts)
        ├── ToastContainer
        └── Routes
            ├── /login ──────────────────────────────────────────► LoginPage
            ├── /register ───────────────────────────────────────► RegisterPage
            ├── /student ────────────────────────────────────────► ProtectedRoute("student")
            │   ├── StudentDashboard (CourseCard[])
            │   └── /student/courses/:courseId ──────────────────► StudentCoursePage
            │       ├── FilterBar + AssignmentCard[] + ConfirmDialog
            │       └── GroupPanel
            └── /professor ──────────────────────────────────────► ProtectedRoute("professor")
                ├── ProfessorDashboard (CourseCard[] + CourseFormModal)
                ├── /professor/courses/:courseId ────────────────► ProfessorCoursePage
                ├── .../assignments/new | :assignmentId/edit ────► AssignmentFormPage (AssignmentForm)
                └── .../assignments/:assignmentId ───────────────► AssignmentDetailPage
```

---

## REST API Overview

| Method & Endpoint | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | Health check |
| `POST /api/auth/register` | Public | Register (`student` or `professor`), hash password, return JWT |
| `POST /api/auth/login` | Public | Verify credentials, return JWT + user |
| `GET /api/auth/me` | Auth | Restore logged-in user from JWT |
| `GET /api/courses` | Auth | Role-scoped course cards with progress summaries |
| `POST /api/courses` | Professor | Create course |
| `GET /api/courses/:courseId` | Course member | Course metadata |
| `GET /api/courses/:courseId/assignments` | Course member | Assignments enriched with acknowledgement/tracking status |
| `POST /api/courses/:courseId/assignments` | Prof owner | Create assignment |
| `GET /api/assignments/:id` | Course member | Fetch single assignment |
| `PUT /api/assignments/:id` | Prof owner | Edit assignment |
| `DELETE /api/assignments/:id` | Prof owner | Delete assignment & cascade submissions |
| `GET /api/assignments/:id/tracking` | Prof owner | Submitted vs. not-submitted drill-down (students or groups) |
| `GET /api/courses/:courseId/groups` | Course member | List groups with leader & member info |
| `POST /api/courses/:courseId/groups` | Student | Create group (creator becomes leader) |
| `POST /api/groups/:groupId/join` | Student | Join existing group (max 1 group per course) |
| `POST /api/assignments/:id/acknowledge` | Student | Individual self-ack OR leader-only group acknowledgement |

---

## Key Design Choices

1. **Simple React architecture:** Uses only `useState`, `useEffect`, and one `AppContext` (no Redux, no UI component libraries). Auth, dark mode, and toasts live globally; page data lives close to each page.
2. **Strict data & auth boundaries:** Every role check, professor ownership check, 1-group-per-course rule, and **leader-only group acknowledgement** rule is enforced on the Express backend—not just hidden in React.
3. **Partial unique MongoDB indexes on `Submission`:** Prevents duplicate acknowledgements for the same `(assignmentId, studentId)` or `(assignmentId, groupId)` at the database level.
4. **Cascade safety:** Deleting an assignment deletes its submissions; changing an assignment between `individual` and `group` clears mismatched submissions so tracking totals stay accurate.
5. **Single API wrapper (`api.js`) & minimal `localStorage` (`clientPrefs.js`):** Keeps network error handling and `Bearer` headers in one place, while storing only the JWT token and dark mode flag in the browser.
6. **Password protection:** Passwords are hashed with `bcryptjs` and hidden by default via `select: false` (and stripped in `toJSON`).

---

## Deployment Guide (Atlas + Render + Vercel)

1. **MongoDB Atlas:** Create a free M0 cluster, add a database user, allow network access (`0.0.0.0/0` for Render), and copy the connection string.
2. **Backend on Render:**
   - Create a **Web Service** pointing to this GitHub repo.
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:** `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-vercel-domain>.vercel.app`
   - Run `npm run seed` once locally against the Atlas URI so demo accounts & courses are ready.
3. **Frontend on Vercel:**
   - Import this GitHub repo.
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variable:** `VITE_API_URL=https://<your-render-service>.onrender.com/api`
   - `frontend/vercel.json` handles SPA route refreshes automatically.
