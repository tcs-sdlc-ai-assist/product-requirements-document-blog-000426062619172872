# Blog Platform

A full-stack blog platform with role-based access control. Built with FastAPI (Python), React (TypeScript + Vite), and MongoDB.

## Features

- **Public landing page** with recent posts preview
- **User authentication** (register, login, logout) with JWT cookies
- **Blog post CRUD** — create, read, update, delete posts
- **Role-based authorization** — Admin (full access) and Viewer (own posts only)
- **Admin dashboard** with platform statistics and user management
- **Dark mode** support
- **Responsive design** — mobile, tablet, desktop

## Tech Stack

- **Backend:** Python 3.12+, FastAPI, PyMongo (async), Pydantic v2
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Database:** MongoDB
- **Auth:** JWT (access token in httpOnly cookie), bcrypt password hashing

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js 20+
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env  # edit with your MongoDB URI
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Docker

```bash
docker compose up
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/v1/auth/register | No | Register a new user |
| POST | /api/v1/auth/login | No | Login |
| POST | /api/v1/auth/logout | No | Logout |
| GET | /api/v1/auth/me | Yes | Get current user |
| GET | /api/v1/posts | No | List posts |
| GET | /api/v1/posts/:id | Yes | Get a post |
| POST | /api/v1/posts | Yes | Create a post |
| PUT | /api/v1/posts/:id | Yes | Update a post |
| DELETE | /api/v1/posts/:id | Yes | Delete a post |
| GET | /api/v1/users | Admin | List users |
| POST | /api/v1/users | Admin | Create a user |
| DELETE | /api/v1/users/:id | Admin | Delete a user |
| GET | /api/v1/stats | Admin | Platform statistics |

## License

MIT