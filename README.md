# SkillConnect — Skill-Based Student Collaboration Platform

SkillConnect is a full-stack web application that helps college students discover teammates with complementary technical skills for academic projects, hackathons, coding competitions, and startup MVPs.

## Key Features

- **Landing Page & Public Stats**: Live platform metrics, featured projects, popular skills, workflow overview, and clearly labeled sample/demo testimonials.
- **JWT Authentication & Security**: Registration (with academic details), login, password reset flow, bcrypt password hashing, JWT protected routes, Helmet security headers, rate limiting, and role-based access control (Student / Admin).
- **Student Profiles**: Profile picture upload (Cloudinary with automatic local `/uploads` fallback), bio, academic info, technical skills with proficiency levels (`Beginner`, `Intermediate`, `Advanced`), interests, social/portfolio links, previous projects showcase, and live profile completion score.
- **Skill Matching Algorithm**: Computes `Match Percentage = (Matching Required Skills / Total Required Skills) × 100`, displaying matching skills, missing skills, recommended projects, and complementary teammate recommendations.
- **Project Discovery & CRUD**: Searchable, filterable, paginated project directory (by title, skill, category, status, available positions, newest/relevance), project creation/editing with cover image upload, applicant management, milestones, progress tracking, announcements, and content reporting.
- **Student Discovery**: Search and filter students by name, technical skills, college, proficiency, and interests, and send collaboration invitations.
- **Collaboration Requests**: Send join requests or student invitations, accept/reject/cancel requests, with server-side prevention of duplicate pending requests and self-requests.
- **Team Management & Real-Time Chat**: Automatic team creation on project launch and request acceptance, role & responsibility assignments, leader transfer, member management, progress tracking, and live Socket.IO team chat.
- **Notifications**: Real-time and persistent notifications for collaboration requests, acceptances/rejections, team updates, and project announcements.
- **Admin Dashboard**: Role-protected console to inspect platform statistics, search and suspend/activate student accounts, moderate/delete projects, and resolve reported content.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM, Redux Toolkit, Axios, Lucide React, Socket.IO Client
- **Backend**: Node.js, Express.js, Mongoose ODM, JWT, bcryptjs, express-validator, Multer, Cloudinary, Socket.IO
- **Database**: MongoDB (with optional `mongodb-memory-server` mode for zero-config local demos)

## Project Structure

```text
SkillConnect/
├── backend/
│   ├── config/          # Database & Cloudinary configuration
│   ├── controllers/     # Auth, Users, Projects, Requests, Teams, Notifications, Admin, Stats
│   ├── middleware/      # JWT auth, RBAC, validation, error handling, Multer uploads
│   ├── models/          # Mongoose schemas (User, Project, CollaborationRequest, Team, Notification)
│   ├── routes/          # Express REST API routers
│   ├── services/        # Skill matching algorithm, uploads, notifications
│   ├── utils/           # Database seed script
│   └── server.js        # Express + Socket.IO entry point
├── frontend/
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── features/    # Redux Toolkit slices (auth, notifications, ui)
│       ├── hooks/       # Custom React hooks
│       ├── layouts/     # Sidebar DashboardLayout
│       ├── pages/       # Landing, Auth, Dashboard, Profile, Projects, Students, Requests, Teams, Notifications, Admin
│       ├── services/    # Axios API client & Socket.IO client
│       ├── store/       # Redux store
│       └── utils/       # Constants & helpers
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js v18+ (tested on Node v24)
- npm v9+
- MongoDB (local MongoDB Community Server or MongoDB Atlas URI) — *or set `USE_IN_MEMORY_DB=true` in `backend/.env` for an instant ephemeral in-memory database.*

### 1. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables

Copy the example files and fill in your credentials:

**`backend/.env`** (see `backend/.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/skillconnect
JWT_SECRET=your_strong_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional: Cloudinary (if left blank, images are stored locally in backend/uploads/)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional: Set to true if MongoDB is not installed locally (auto-seeds demo data in memory)
USE_IN_MEMORY_DB=false
```

**`frontend/.env`** (see `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

> **Note on External Services**: Cloudinary credentials are optional. If omitted, profile pictures and project cover images are uploaded to `backend/uploads/` and served at `/uploads/<filename>`. For password reset emails in production, connect an SMTP provider (e.g., Nodemailer/SendGrid) in `backend/controllers/authController.js`.

### 3. Seed Sample Data (Optional)

When connected to a persistent MongoDB instance:
```bash
npm --prefix backend run seed
```

Seeded demo accounts (password: `Password123!`):
- **Student**: `aarav@student.edu`
- **Student**: `maya@student.edu`
- **Admin**: `admin@skillconnect.edu`

### 4. Run Locally

Start the backend server:
```bash
npm --prefix backend run dev
```

Start the frontend development server in a second terminal:
```bash
npm --prefix frontend run dev
```

Open `http://localhost:5173` in your browser.

## REST API Reference

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a new student account |
| POST | `/api/auth/login` | Public | Authenticate and receive JWT |
| GET | `/api/auth/me` | Private | Get current authenticated user |
| POST | `/api/auth/forgot-password` | Public | Generate password reset token |
| POST | `/api/auth/reset-password/:token` | Public | Reset password using token |

### Users
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/users` | Optional Auth | Search/filter students (`search`, `skill`, `college`, `proficiency`, `interest`, `page`, `limit`) |
| GET | `/api/users/dashboard` | Private | Student dashboard KPIs, recommendations, notifications |
| GET | `/api/users/recommendations` | Private | Complementary teammate recommendations |
| GET | `/api/users/:id` | Optional Auth | View student profile & projects |
| PUT | `/api/users/profile` | Private | Update authenticated student profile |
| POST | `/api/users/profile/image` | Private | Upload profile picture |

### Projects
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/projects` | Optional Auth | List/search/filter/sort projects with skill match scores |
| GET | `/api/projects/recommended` | Private | Top skill-matched open projects |
| GET | `/api/projects/my` | Private | Projects created or joined by user |
| POST | `/api/projects` | Private | Create project (auto-initializes team) |
| GET | `/api/projects/:id` | Optional Auth | Get project details, match breakdown, milestones, team |
| PUT | `/api/projects/:id` | Creator/Admin | Update project details |
| DELETE | `/api/projects/:id` | Creator/Admin | Delete project and linked team/requests |
| POST | `/api/projects/:id/image` | Creator/Admin | Upload project cover image |
| PUT | `/api/projects/:id/progress` | Member | Update project progress & status |
| POST | `/api/projects/:id/milestones` | Member | Add project milestone |
| PATCH | `/api/projects/:id/milestones/:milestoneId` | Member | Toggle milestone completion |
| POST | `/api/projects/:id/announcements` | Member | Post announcement & notify team |
| POST | `/api/projects/:id/report` | Private | Report inappropriate project |

### Collaboration Requests
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/requests` | Private | Send join request or student invitation |
| GET | `/api/requests/received` | Private | View incoming requests |
| GET | `/api/requests/sent` | Private | View outgoing requests |
| PATCH | `/api/requests/:id/accept` | Recipient | Accept request & add member to project/team |
| PATCH | `/api/requests/:id/reject` | Recipient | Reject request |
| PATCH | `/api/requests/:id/cancel` | Sender | Cancel pending request |

### Teams & Notifications
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/teams` | Private | List user's active teams |
| POST | `/api/teams` | Creator | Create team for a project |
| GET | `/api/teams/:id` | Member | Get team details, roles, and chat history |
| PUT | `/api/teams/:id` | Leader/Admin | Update roles, leader, progress, status |
| DELETE | `/api/teams/:id` | Leader/Admin | Delete team |
| POST | `/api/teams/:id/members` | Leader/Admin | Add member to team |
| DELETE | `/api/teams/:id/members/:userId` | Leader/Self | Remove member from team |
| POST | `/api/teams/:id/messages` | Member | Send real-time team chat message |
| GET | `/api/notifications` | Private | List notifications & unread count |
| PATCH | `/api/notifications/:id/read` | Private | Mark notification read |
| PATCH | `/api/notifications/read-all` | Private | Mark all notifications read |

### Admin (Admin Role Required)
| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/admin/stats` | Platform counts & recent activity |
| GET | `/api/admin/users` | Search/list all accounts |
| PATCH | `/api/admin/users/:id/status` | Suspend or activate student account |
| GET | `/api/admin/projects` | List all projects |
| DELETE | `/api/admin/projects/:id` | Delete inappropriate project |
| GET | `/api/admin/reports` | List reported content |
| PATCH | `/api/admin/reports/:projectId/:reportId` | Resolve or dismiss report |

## Deployment Guide

1. **Database**: Provision a MongoDB Atlas cluster and copy the connection string into `MONGODB_URI`.
2. **Backend (Render / Railway / Fly.io)**:
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
   - Set environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and Cloudinary keys (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
3. **Frontend (Vercel / Netlify)**:
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set environment variables: `VITE_API_URL=https://<your-backend-domain>/api` and `VITE_SOCKET_URL=https://<your-backend-domain>`.
