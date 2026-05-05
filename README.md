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

### 2. Run Development Servers

Open two terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

