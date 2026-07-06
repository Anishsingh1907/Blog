# BlogSpace — Full-Stack Blogging Platform

A complete blogging platform built with React, Node.js, Express, and MongoDB.

## Features
- User authentication (JWT + refresh tokens)
- Create, Read, Update, Delete blog posts
- Full-text search and pagination
- Comments on posts
- Protected routes (auth required to write/edit/delete)
- Responsive UI

## Project Structure
```
blog-project/
├── backend/          # Node.js + Express + MongoDB
│   ├── config/       # Database connection
│   ├── controllers/  # Business logic
│   ├── middleware/   # Auth, validation, error handling
│   ├── models/       # Mongoose schemas
│   ├── routes/       # API endpoints
│   └── server.js     # Entry point
└── frontend/         # React + Vite
    └── src/
        ├── api/      # Axios client
        ├── context/  # Auth state
        ├── components/
        └── pages/
```

## Setup & Run

### Backend
```bash
cd backend
cp .env.example .env      # Add your MONGO_URI and JWT secrets
npm install
npm run dev               # Runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev               # Runs on http://localhost:5173
```

## API Endpoints

### Auth
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/logout | Auth |
| GET  | /api/auth/me | Auth |

### Posts
| Method | Route | Access |
|--------|-------|--------|
| GET    | /api/posts?search=&page=&sort= | Public |
| GET    | /api/posts/:id | Public |
| POST   | /api/posts | Auth |
| PUT    | /api/posts/:id | Owner only |
| DELETE | /api/posts/:id | Owner only |
| GET    | /api/posts/my-posts | Auth |

### Comments
| Method | Route | Access |
|--------|-------|--------|
| GET    | /api/posts/:postId/comments | Public |
| POST   | /api/posts/:postId/comments | Auth |
| DELETE | /api/posts/:postId/comments/:id | Owner only |
