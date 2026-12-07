# PulseWorks AI – Task Management System

A beginner-friendly MERN Stack (MongoDB, Express.js, React.js + Vite, Node.js) task management web application with JWT authentication and clean, responsive CSS styling.

## Features

- **Authentication:** User registration and login using JWT and `bcryptjs` password hashing.
- **Tasks Dashboard:** View all tasks in a responsive card grid, filter by status (`All`, `To Do`, `Doing`, `Done`), search by title, and view recent updates in the Activity Feed.
- **Create Task:** Form with title validation (3–120 characters), description, status, priority (`Low`, `Medium`, `High`), and due date.
- **Task Details:** View task details, edit fields, quick-change status, delete tasks, and attach PNG/JPG file metadata.

## Folder Structure

```text
pulseworks-ai/
├── client/          # React + Vite frontend
└── server/          # Node + Express + MongoDB backend
```

## Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

## Setup & Running Locally

### 1. Backend Setup (`server`)

```powershell
cd pulseworks-ai\server
npm install
```

Check `pulseworks-ai/server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pulseworks_ai
JWT_SECRET=pulseworks_dev_secret_key_change_me
```

Start the backend API server:

```powershell
npm run dev
```

The backend runs on `http://localhost:5000`.

### 2. Frontend Setup (`client`)

Open a second terminal:

```powershell
cd pulseworks-ai\client
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## REST API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Log in and receive a JWT token

### Tasks (Protected by Bearer JWT)
- `GET /api/tasks` — List all tasks for the logged-in user
- `GET /api/tasks/:id` — Get a single task by ID
- `POST /api/tasks` — Create a new task
- `PUT /api/tasks/:id` — Update a task
- `PATCH /api/tasks/:id/status` — Update only a task's status
- `DELETE /api/tasks/:id` — Delete a task
