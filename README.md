# TaskFlow — Team Task Manager

A full-stack project and task management application with role-based access control.

**Stack:** React + Vite · Tailwind CSS · Node.js + Express · MongoDB

---

## Features

- **Authentication** — Signup/Login with JWT tokens
- **Projects** — Create, edit, delete projects with color coding
- **Team Management** — Add/remove members, assign Admin or Member roles
- **Kanban Board** — Visual task board with To Do / In Progress / Review / Done columns
- **Task Management** — Create, assign, prioritize, and track tasks with due dates
- **My Tasks** — Personal task view with overdue detection
- **Dashboard** — Stats, activity feed, and upcoming deadlines
- **Role-Based Access** — Project admins can manage members and settings

---

## Local Development Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works fine)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/taskflow.git
cd taskflow

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taskflow
JWT_SECRET=your_random_secret_string_here_make_it_long
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 3. Configure Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:
```
VITE_API_URL=http://localhost:5000/api
```

> **Note:** For local dev, you can leave `VITE_API_URL` unset because `vite.config.js` proxies `/api` to `localhost:5000` automatically.

### 4. Run Development Servers

Open two terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:5173
```

---

## Deployment on Railway (Step-by-Step)

### Step 1: Push to GitHub

```bash
cd taskflow
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/taskflow.git
git push -u origin main
```

### Step 2: Set Up MongoDB Atlas

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) → Create free account
2. Create a **free M0 cluster**
3. In **Database Access** → Add a database user with a strong password
4. In **Network Access** → Add IP `0.0.0.0/0` (allow all — required for Railway)
5. Click **Connect** → **Connect your application** → Copy the connection string
6. Replace `<password>` with your actual password in the string

### Step 3: Deploy Backend on Railway

1. Go to [railway.app](https://railway.app) → Sign up with GitHub
2. Click **New Project** → **Deploy from GitHub repo** → Select your repo
3. Railway will detect it's a Node.js app
4. Click on the service → **Settings** → Set **Root Directory** to `backend`
5. Go to **Variables** tab → Add:
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/taskflow
   JWT_SECRET=your_very_long_random_secret_string_here
   PORT=5000
   CLIENT_URL=https://your-frontend.railway.app
   ```
6. Go to **Settings** → **Networking** → **Generate Domain** → Copy your backend URL
   Example: `https://taskflow-backend.railway.app`

### Step 4: Deploy Frontend on Railway

1. In your Railway project → Click **+ New** → **GitHub Repo** (same repo)
2. Set **Root Directory** to `frontend`
3. Railway will run `npm run build` automatically
4. Go to **Variables** tab → Add:
   ```
   VITE_API_URL=https://taskflow-backend.railway.app/api
   ```
   (Use the backend URL from Step 3)
5. Set **Start Command** to: `npx serve dist -p $PORT`
   - Go to Settings → Deploy → Start Command
6. Go to **Settings** → **Networking** → **Generate Domain**
7. Copy your frontend URL and go back to the **backend service** → update `CLIENT_URL` to this frontend URL

### Step 5: Verify Deployment

1. Visit your frontend URL
2. Create an account and test all features
3. Check Railway logs if anything fails

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | Get user's projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project details |
| PUT | `/api/projects/:id` | Update project (admin) |
| DELETE | `/api/projects/:id` | Delete project (owner) |
| POST | `/api/projects/:id/members` | Add member (admin) |
| DELETE | `/api/projects/:id/members/:userId` | Remove member (admin) |
| PUT | `/api/projects/:id/members/:userId/role` | Update member role (admin) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/my` | Get my assigned tasks |
| GET | `/api/tasks/dashboard` | Get dashboard stats |
| GET | `/api/tasks/project/:id` | Get project tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/:id/status` | Quick status update |

---

## Project Structure

```
taskflow/
├── backend/
│   ├── models/          # Mongoose models
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/          # Express routes
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   └── users.js
│   ├── middleware/
│   │   └── auth.js      # JWT middleware
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/      # Sidebar, Layout
    │   │   ├── projects/    # Project modals
    │   │   ├── tasks/       # Task modal
    │   │   └── common/      # Shared components
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/           # Route pages
    │   ├── utils/
    │   │   ├── api.js       # Axios instance
    │   │   └── helpers.js   # Utilities
    │   └── App.jsx
    ├── .env.example
    └── package.json
```

---

## Role-Based Access

| Action | Member | Admin |
|--------|--------|-------|
| View project | ✅ | ✅ |
| Create tasks | ✅ | ✅ |
| Edit own tasks | ✅ | ✅ |
| Delete tasks | ❌ | ✅ |
| Add members | ❌ | ✅ |
| Remove members | ❌ | ✅ |
| Change member roles | ❌ | ✅ |
| Edit project | ❌ | ✅ |
| Delete project | ❌ | Owner only |
