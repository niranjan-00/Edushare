# EduShare - Educational Resource Sharing Platform

A full-stack web application for students to upload, discover, share, and collaborate on educational resources. Built with Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, and Prisma.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Prisma](https://img.shields.io/badge/Prisma-SQLITE-2D3748)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Demo Credentials](#demo-credentials)
- [Screenshots](#screenshots)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Flask Backend (Alternative)](#flask-backend-alternative)
- [Troubleshooting](#troubleshooting)

---

## Features

### Core Features
- **Resource Management** - Upload, browse, search, filter, and download study materials (PDF, PPT, DOC, MP4, etc.)
- **User Authentication** - Secure JWT-based login/register with password hashing (bcrypt)
- **Study Groups** - Create/join study groups with real-time messaging and resource sharing
- **Saved Resources** - Bookmark resources for quick access later
- **Rating & Reviews** - Rate resources and leave reviews
- **Notifications** - Real-time notification system for activity updates
- **Admin Panel** - Manage users, approve/reject resources, view platform analytics

### Additional Features
- **AI-Powered Search** - Intelligent resource search using AI
- **AI Recommendations** - Personalized resource recommendations
- **Dark Mode** - Full light/dark theme support
- **Responsive Design** - Mobile-first, works on all screen sizes
- **Animated UI** - Smooth Framer Motion transitions and micro-interactions
- **Dashboard Analytics** - Visual charts and stats for user activity
- **File Upload** - Drag-and-drop file upload with validation
- **Profile Management** - Edit profile, bio, and avatar

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4 + shadcn/ui |
| **Database** | SQLite via Prisma ORM |
| **Authentication** | JWT (JSON Web Tokens) |
| **Password Hashing** | bcryptjs |
| **Icons** | Lucide React |
| **Animations** | Framer Motion |
| **Charts** | Recharts |
| **State Management** | Zustand |
| **Date Utilities** | date-fns |
| **Toasts** | Sonner |
| **Alternative Backend** | Flask (Python) |

---

## Project Structure

```
edushare-project/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Main SPA entry point
│   │   ├── layout.tsx                  # Root layout with theme provider
│   │   ├── globals.css                 # Global styles & Tailwind
│   │   └── api/                        # Next.js API routes (backend)
│   │       ├── auth/                   # Login, Register, Me
│   │       ├── resources/              # CRUD, Rate, Download, Stats
│   │       ├── groups/                 # CRUD, Join, Leave, Messages
│   │       ├── admin/                  # Dashboard, Users, Resources
│   │       ├── users/                  # Dashboard, Saved Resources
│   │       ├── notifications/          # GET, Mark Read
│   │       ├── categories/             # GET categories
│   │       └── ai/                     # Search, Recommend
│   ├── components/
│   │   ├── views/                      # 14 page views
│   │   │   ├── LandingView.tsx
│   │   │   ├── LoginView.tsx
│   │   │   ├── RegisterView.tsx
│   │   │   ├── DashboardView.tsx
│   │   │   ├── ResourcesView.tsx
│   │   │   ├── ResourceDetailView.tsx
│   │   │   ├── UploadView.tsx
│   │   │   ├── GroupsView.tsx
│   │   │   ├── GroupDetailView.tsx
│   │   │   ├── SavedView.tsx
│   │   │   ├── ProfileView.tsx
│   │   │   ├── AdminView.tsx
│   │   │   ├── AISearchView.tsx
│   │   │   └── NotificationsView.tsx
│   │   ├── layout/
│   │   │   └── AppShell.tsx            # Main layout shell
│   │   └── ui/                         # shadcn/ui components
│   ├── lib/
│   │   ├── api.ts                      # API client class
│   │   ├── auth.ts                     # JWT auth utilities
│   │   ├── db.ts                       # Prisma client singleton
│   │   ├── helpers.ts                  # Utility functions
│   │   ├── store.ts                    # Zustand state store
│   │   └── utils.ts                    # shadcn/ui utils
│   ├── hooks/                          # Custom React hooks
│   └── types/
│       └── index.ts                    # TypeScript type definitions
├── prisma/
│   ├── schema.prisma                   # 14 database models
│   └── seed.ts                         # Database seeder
├── mini-services/
│   └── edushare-api/                   # Flask backend (alternative)
│       ├── app.py                      # Flask app factory
│       ├── config.py                   # Flask config
│       ├── models.py                   # SQLAlchemy models
│       └── routes/                     # Flask route blueprints
├── db/
│   └── custom.db                       # SQLite database file
├── public/                             # Static assets
├── .env                                # Environment variables
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ installed
- **npm** or **bun** package manager

### Installation

```bash
# 1. Clone or extract the project
cd edushare-project

# 2. Install dependencies
npm install

# 3. Generate Prisma client
npx prisma generate

# 4. Create database tables
npx prisma db push

# 5. (Optional) Seed the database with sample data
npx prisma db seed

# 6. Start the development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Environment Variables

The `.env` file is already included:

```env
DATABASE_URL=file:./db/custom.db
```

No additional environment variables are required for local development.

---

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Student** | demo@edushare.com | demo123 |
| **Admin** | admin@edushare.com | admin123 |

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/register` | Register new user |
| GET | `/api/auth/me` | Get current user |

### Resources
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/resources` | List resources (with pagination, search, filters) |
| GET | `/api/resources/:id` | Get single resource |
| POST | `/api/resources` | Upload new resource |
| DELETE | `/api/resources/:id` | Delete resource |
| POST | `/api/resources/:id/rate` | Rate a resource |
| POST | `/api/resources/:id/download` | Record download |
| GET | `/api/resources/stats` | Get resource statistics |

### Groups
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/groups` | List groups (my/public) |
| GET | `/api/groups/:id` | Get group details |
| POST | `/api/groups` | Create group |
| POST | `/api/groups/:id/join` | Join a group |
| POST | `/api/groups/:id/leave` | Leave a group |
| GET | `/api/groups/:id/messages` | Get group messages |
| POST | `/api/groups/:id/messages` | Send message |

### Users
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/dashboard` | Get user dashboard data |
| GET | `/api/users/saved` | Get saved resources |
| POST | `/api/users/saved` | Save a resource |
| DELETE | `/api/users/saved/:id` | Unsave a resource |

### Notifications
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | Get user notifications |
| PUT | `/api/notifications/:id` | Mark notification as read |

### Categories
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | List all categories |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Admin dashboard stats |
| GET | `/api/admin/resources` | List resources by status |
| PUT | `/api/admin/resources/:id` | Approve/reject resource |
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/users/:id` | Ban/unban user |

### AI
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/search` | AI-powered search |
| GET | `/api/ai/recommend` | Get AI recommendations |

---

## Database Schema

The project uses **14 Prisma models**:

```
User ──────────┬── Resource (uploader)
               ├── GroupMember
               ├── Notification
               ├── Rating
               ├── SavedResource
               ├── Download
               ├── AdminLog
               ├── GroupMessage (sender)
               ├── StudyGroup (creator)
               └── Feedback

Category ──────── Resource

Resource ───────┬── Rating
               ├── SavedResource
               ├── Download
               └── GroupResource

StudyGroup ────┬── GroupMember
               ├── GroupMessage
               └── GroupResource
```

---

## Flask Backend (Alternative)

The project includes a complete Flask backend at `mini-services/edushare-api/` as an alternative to the Next.js API routes.

### Setup

```bash
cd mini-services/edushare-api

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run server
python app.py
```

The Flask API runs on **port 5001**.

### Flask Dependencies
- Flask 3.1+
- Flask-CORS
- Flask-JWT-Extended
- Flask-SQLAlchemy
- bcrypt
- waitress

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |
| `npx prisma generate` | Generate Prisma client |
| `npx prisma db push` | Push schema changes to database |
| `npx prisma db seed` | Seed database with sample data |
| `npx prisma studio` | Open Prisma database browser |

---

## Troubleshooting

### `'next' is not recognized`
Run `npm install` first to install all dependencies.

### `@prisma/client did not initialize yet`
Run `npx prisma generate` to generate the Prisma client.

### `DATABASE_URL not found`
Make sure the `.env` file exists in the project root with:
```
DATABASE_URL=file:./db/custom.db
```

### `tee is not recognized` (Windows)
Already fixed in the latest version. If you see this, update `package.json` dev script to:
```json
"dev": "next dev -p 3000"
```

### `categories.map is not a function`
Already fixed in the latest version. The API client now properly unwraps `{ data: ... }` responses.

### Port 3000 already in use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill
```

### pip install fails (Flask backend)
Try using a mirror:
```bash
pip install -i https://pypi.tuna.tsinghua.edu.cn/simple/ -r requirements.txt
```

---

## License

This project is licensed under the MIT License.

---

## Acknowledgments

- [Next.js](https://nextjs.org/) - React Framework
- [shadcn/ui](https://ui.shadcn.com/) - UI Components
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Prisma](https://www.prisma.io/) - Database ORM
- [Framer Motion](https://www.framer.com/motion/) - Animations
- [Recharts](https://recharts.org/) - Charts Library
- [Lucide](https://lucide.dev/) - Icons
