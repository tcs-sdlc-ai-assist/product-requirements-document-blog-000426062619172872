# API Contract — Blog Platform

**Version:** 1.0  
**Last Updated:** 2025-01-15  
**Audience:** Frontend and Backend implementation workers  

This document is the single source of truth for the API contract between the React SPA frontend and the FastAPI backend. Every endpoint, request/response shape, error code, and convention is specified here. Both tiers MUST implement against this contract exactly.

---

## 1. Base URL & Conventions

### 1.1 Base Path

All **business** routes are prefixed with `/api/v1`. The health endpoint is the sole exception — it lives at `/api/health` with no version prefix.

### 1.2 Trailing-Slash Convention

Collection/list routes end with a trailing slash. Singleton/action routes do not.

| Pattern | Example |
|---------|---------|
| Collection (list/create) | `GET /api/v1/posts/`, `POST /api/v1/posts/` |
| Singleton (get/update/delete by ID) | `GET /api/v1/posts/:id`, `PUT /api/v1/posts/:id` |
| Action (non-CRUD) | `POST /api/v1/auth/login`, `POST /api/v1/auth/logout` |

**Rule:** The frontend MUST send requests with the exact path shown in this contract. The backend MUST declare routes to match these paths exactly — no 307 redirects.

### 1.3 Content Type

All request and response bodies are `application/json`. The frontend sends `Content-Type: application/json` on all mutating requests.

### 1.4 Date/Time Format

All timestamps are ISO 8601 strings in UTC (`YYYY-MM-DDTHH:mm:ssZ`).

---

## 2. Authentication Contract

### 2.1 Token Format & Transport

- **Algorithm:** HS256 (HMAC-SHA256) signed JWT
- **Transport:** `httpOnly` cookie named `access_token`
- **Cookie attributes:** `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400` (24 hours)
- **JWT payload:** `{ sub: <userId>, role: <"admin"|"viewer">, username: <string>, exp: <epoch> }`
- **Signing secret:** `AUTH_SECRET` environment variable (non-empty, same value used to sign and verify)

### 2.2 Frontend Requirements

- Every `fetch` call to a protected endpoint MUST include `credentials: 'include'` so the browser sends the cookie.
- The frontend MUST NOT read, write, or fabricate the `access_token` cookie — the browser manages it automatically.
- On app mount, the frontend calls `GET /api/v1/auth/me` to restore the user session from the cookie.

### 2.3 Backend Requirements

- The backend issues the `access_token` cookie on successful login (`POST /api/v1/auth/login`).
- The backend clears the cookie on logout (`POST /api/v1/auth/logout`) by setting `Max-Age=0`.
- Auth middleware extracts and verifies the JWT from the cookie on every protected route.
- The signing secret (`AUTH_SECRET`) MUST be non-empty and identical to the value used to sign tokens.

### 2.4 Public Endpoints (No Auth Required)

| Method | Path | Notes |
|--------|------|-------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/v1/auth/register` | Self-registration |
| `POST` | `/api/v1/auth/login` | Login |
| `GET` | `/api/v1/posts/` | List posts (optional auth — works with or without cookie) |

All other endpoints require a valid JWT cookie.

---

## 3. Pagination

### 3.1 Limit-Based Pagination

List endpoints accept an optional `limit` query parameter:

| Parameter | Type | Default | Min | Max | Description |
|-----------|------|---------|-----|-----|-------------|
| `limit` | `int` | `0` (all) | `0` | `100` | Maximum number of items to return. `0` means no limit (return all). |

- The backend MUST reject `limit > 100` with `400 Bad Request`.
- The backend MUST reject negative `limit` with `400 Bad Request`.
- There is no `offset` or `page` parameter — this is a simple limit-based approach.

### 3.2 List Response Shape

List endpoints return a **bare JSON array** (not wrapped in an object):

```json
[
  { "id": "...", ... },
  { "id": "...", ... }
]
```

There is no `total`, `page`, or `pageSize` wrapper. The frontend MUST treat list responses as arrays directly.

---

## 4. Error Shape

All error responses follow a single shape:

```json
{
  "error": "Human-readable error message"
}
```

### 4.1 Standard Error Codes

| Status | Meaning | When |
|--------|---------|------|
| `400` | Bad Request | Invalid input, validation failure, bad query params |
| `401` | Unauthorized | Missing or invalid JWT cookie |
| `403` | Forbidden | Authenticated but insufficient role (e.g., viewer hitting admin endpoint) or ownership violation |
| `404` | Not Found | Resource does not exist or invalid ObjectId |
| `409` | Conflict | Duplicate resource (e.g., username already taken) |
| `422` | Unprocessable Entity | Reserved for future use (Pydantic validation errors are mapped to 400 per the LLD) |

---

## 5. Endpoints

### 5.1 Authentication

#### `POST /api/v1/auth/register`

Register a new user account. All self-registered users get the `viewer` role.

- **Auth:** None (public)
- **Role Gate:** None

**Request Body:**
```json
{
  "displayName": "Jane Doe",
  "username": "janedoe",
  "password": "SecureP@ss1",
  "confirmPassword": "SecureP@ss1"
}
```

**Validation:**
| Field | Required | Constraints |
|-------|----------|-------------|
| `displayName` | Yes | 1–100 characters, stripped of leading/trailing whitespace |
| `username` | Yes | 3–50 characters, alphanumeric + underscores only, case-insensitive unique |
| `password` | Yes | Minimum 6 characters |
| `confirmPassword` | Yes | Must exactly match `password` |

**Success Response `201 Created`:**
```json
{
  "id": "665a1b2c3d4e5f6a7b8c9d0e",
  "displayName": "Jane Doe",
  "username": "janedoe",
  "role": "viewer",
  "createdAt": "2024-06-01T12:00:00Z"
}
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `400` | `{"error": "Passwords do not match."}` | `password` ≠ `confirmPassword` |
| `400` | `{"error": "..."}` | Missing or invalid fields |
| `409` | `{"error": "Username already taken."}` | Duplicate username |

---

#### `POST /api/v1/auth/login`

Authenticate a user and set the JWT cookie.

- **Auth:** None (public)
- **Role Gate:** None

**Request Body:**
```json
{
  "username": "janedoe",
  "password": "SecureP@ss1"
}
```

**Success Response `200 OK`:**
```json
{
  "id": "665a1b2c3d4e5f6a7b8c9d0e",
  "displayName": "Jane Doe",
  "username": "janedoe",
  "role": "viewer"
}
```

Sets cookie: `access_token=<jwt>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400`

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `401` | `{"error": "Invalid username or password."}` | Wrong credentials |

---

#### `POST /api/v1/auth/logout`

Clear the JWT cookie.

- **Auth:** None (public — clears cookie regardless)
- **Role Gate:** None
- **Request Body:** None

**Success Response `200 OK`:**
```json
{
  "message": "Logged out successfully."
}
```

Sets cookie: `access_token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`

---

#### `GET /api/v1/auth/me`

Return the currently authenticated user's profile.

- **Auth:** Required
- **Role Gate:** None (any authenticated user)

**Success Response `200 OK`:**
```json
{
  "id": "665a1b2c3d4e5f6a7b8c9d0e",
  "displayName": "Jane Doe",
  "username": "janedoe",
  "role": "viewer"
}
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `401` | `{"error": "Not authenticated."}` | No valid JWT cookie |

---

### 5.2 User Management (Admin Only)

#### `GET /api/v1/users/`

List all users.

- **Auth:** Required
- **Role Gate:** `admin` only

**Success Response `200 OK`:**
```json
[
  {
    "id": "665a1b2c3d4e5f6a7b8c9d0e",
    "displayName": "Admin User",
    "username": "admin",
    "role": "admin",
    "isSeeded": true,
    "createdAt": "2024-01-01T00:00:00Z"
  },
  {
    "id": "665a1b2c3d4e5f6a7b8c9d1f",
    "displayName": "Jane Doe",
    "username": "janedoe",
    "role": "viewer",
    "isSeeded": false,
    "createdAt": "2024-06-01T12:00:00Z"
  }
]
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `401` | `{"error": "Not authenticated."}` | No valid JWT cookie |
| `403` | `{"error": "Admin access required."}` | Non-admin user |

---

#### `POST /api/v1/users/`

Create a new user with a specified role.

- **Auth:** Required
- **Role Gate:** `admin` only

**Request Body:**
```json
{
  "displayName": "New Admin",
  "username": "newadmin",
  "password": "AdminP@ss1",
  "role": "admin"
}
```

**Validation:**
| Field | Required | Constraints |
|-------|----------|-------------|
| `displayName` | Yes | 1–100 characters |
| `username` | Yes | 3–50 characters, alphanumeric + underscores |
| `password` | Yes | Minimum 6 characters |
| `role` | Yes | Must be `"admin"` or `"viewer"` |

**Success Response `201 Created`:**
```json
{
  "id": "665a1b2c3d4e5f6a7b8c9d2a",
  "displayName": "New Admin",
  "username": "newadmin",
  "role": "admin",
  "isSeeded": false,
  "createdAt": "2024-06-02T10:00:00Z"
}
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `400` | `{"error": "All fields are required."}` | Missing required fields |
| `401` | `{"error": "Not authenticated."}` | No valid JWT cookie |
| `403` | `{"error": "Admin access required."}` | Non-admin user |
| `409` | `{"error": "Username already taken."}` | Duplicate username |

---

#### `DELETE /api/v1/users/:id`

Delete a user by ID.

- **Auth:** Required
- **Role Gate:** `admin` only
- **Constraints:** Cannot delete self. Cannot delete the seeded admin account.

**Success Response `200 OK`:**
```json
{
  "message": "User deleted successfully."
}
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `400` | `{"error": "Cannot delete your own account."}` | Admin deleting self |
| `401` | `{"error": "Not authenticated."}` | No valid JWT cookie |
| `403` | `{"error": "Cannot delete the seeded admin account."}` | Deleting seeded admin |
| `403` | `{"error": "Admin access required."}` | Non-admin user |
| `404` | `{"error": "User not found."}` | Invalid or non-existent user ID |

---

### 5.3 Posts

#### `GET /api/v1/posts/`

List all posts, sorted by `createdAt` descending.

- **Auth:** Optional (works with or without cookie)
- **Role Gate:** None

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | `int` | `0` (all) | Maximum posts to return. `0` = no limit. Max 100. |

**Success Response `200 OK`:**
```json
[
  {
    "id": "665a1b2c3d4e5f6a7b8c9d0e",
    "title": "Getting Started with FastAPI",
    "content": "FastAPI is a modern, fast web framework...",
    "authorId": "665a1b2c3d4e5f6a7b8c9d01",
    "authorName": "Jane Admin",
    "createdAt": "2025-01-15T10:30:00Z",
    "updatedAt": "2025-01-15T10:30:00Z"
  }
]
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `400` | `{"error": "limit must be a positive integer"}` | Negative or non-integer limit |

---

#### `GET /api/v1/posts/:id`

Get a single post by ID.

- **Auth:** Required
- **Role Gate:** None (any authenticated user)

**Success Response `200 OK`:**
```json
{
  "id": "665a1b2c3d4e5f6a7b8c9d0e",
  "title": "Getting Started with FastAPI",
  "content": "FastAPI is a modern, fast web framework for building APIs with Python...",
  "authorId": "665a1b2c3d4e5f6a7b8c9d01",
  "authorName": "Jane Admin",
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-15T10:30:00Z"
}
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `401` | `{"error": "Authentication required"}` | No valid JWT cookie |
| `404` | `{"error": "Post not found"}` | Invalid or non-existent post ID |

---

#### `POST /api/v1/posts/`

Create a new post.

- **Auth:** Required
- **Role Gate:** None (any authenticated user: admin or viewer)

**Request Body:**
```json
{
  "title": "My New Blog Post",
  "content": "This is the content of my blog post..."
}
```

**Validation:**
| Field | Required | Constraints |
|-------|----------|-------------|
| `title` | Yes | 1–200 characters, stripped of leading/trailing whitespace |
| `content` | Yes | 1–50000 characters |

**Success Response `201 Created`:**
```json
{
  "id": "665a1b2c3d4e5f6a7b8c9d0f",
  "title": "My New Blog Post",
  "content": "This is the content of my blog post...",
  "authorId": "665a1b2c3d4e5f6a7b8c9d01",
  "authorName": "Jane Admin",
  "createdAt": "2025-01-15T11:00:00Z",
  "updatedAt": "2025-01-15T11:00:00Z"
}
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `400` | `{"error": "title is required"}` | Missing or empty title |
| `400` | `{"error": "content is required"}` | Missing or empty content |
| `401` | `{"error": "Authentication required"}` | No valid JWT cookie |

---

#### `PUT /api/v1/posts/:id`

Update an existing post.

- **Auth:** Required
- **Role Gate:** Admin can update any post. Viewer can update only their own posts.

**Request Body:**
```json
{
  "title": "Updated Title",
  "content": "Updated content..."
}
```

**Validation:** Same as create (title 1–200, content 1–50000).

**Success Response `200 OK`:** Returns the updated post (same shape as `GET /api/v1/posts/:id`).

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `400` | `{"error": "title is required"}` | Missing or empty title |
| `400` | `{"error": "content is required"}` | Missing or empty content |
| `401` | `{"error": "Authentication required"}` | No valid JWT cookie |
| `403` | `{"error": "Not authorized to edit this post"}` | Viewer editing another's post |
| `404` | `{"error": "Post not found"}` | Invalid or non-existent post ID |

---

#### `DELETE /api/v1/posts/:id`

Delete a post.

- **Auth:** Required
- **Role Gate:** Admin can delete any post. Viewer can delete only their own posts.

**Success Response `200 OK`:**
```json
{
  "message": "Post deleted successfully"
}
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `401` | `{"error": "Authentication required"}` | No valid JWT cookie |
| `403` | `{"error": "Not authorized to delete this post"}` | Viewer deleting another's post |
| `404` | `{"error": "Post not found"}` | Invalid or non-existent post ID |

---

### 5.4 Statistics

#### `GET /api/v1/stats/`

Return platform-wide statistics.

- **Auth:** Required
- **Role Gate:** `admin` only

**Success Response `200 OK`:**
```json
{
  "totalPosts": 42,
  "totalUsers": 15,
  "totalAdmins": 3,
  "totalViewers": 12
}
```

**Error Responses:**
| Status | Body | Condition |
|--------|------|-----------|
| `401` | `{"error": "Authentication required"}` | No valid JWT cookie |
| `403` | `{"error": "Admin access required"}` | Non-admin user |

---

### 5.5 Health

#### `GET /api/health`

Liveness check. No version prefix.

- **Auth:** None (public)
- **Role Gate:** None

**Success Response `200 OK`:**
```json
{
  "status": "ok"
}
```

---

## 6. Response Shapes (Canonical)

### 6.1 UserResponse

```json
{
  "id": "string (ObjectId hex)",
  "displayName": "string",
  "username": "string",
  "role": "admin" | "viewer",
  "isSeeded": "boolean",
  "createdAt": "string (ISO 8601 UTC)"
}
```

**Appears in:** `GET /api/v1/users/`, `POST /api/v1/users/`, `POST /api/v1/auth/register` (without `isSeeded`), `POST /api/v1/auth/login` (without `isSeeded`, `createdAt`), `GET /api/v1/auth/me` (without `isSeeded`, `createdAt`).

> **Note:** The `isSeeded` field is only present in admin user-management responses. Auth endpoints (`register`, `login`, `me`) omit it. The `createdAt` field is present in `register` and user-management responses but omitted from `login` and `me`.

### 6.2 PostResponse

```json
{
  "id": "string (ObjectId hex)",
  "title": "string",
  "content": "string",
  "authorId": "string (ObjectId hex)",
  "authorName": "string",
  "createdAt": "string (ISO 8601 UTC)",
  "updatedAt": "string (ISO 8601 UTC)"
}
```

**Appears in:** All post endpoints.

### 6.3 PostCreateRequest / PostUpdateRequest

```json
{
  "title": "string (1–200 chars)",
  "content": "string (1–50000 chars)"
}
```

### 6.4 StatsResponse

```json
{
  "totalPosts": "number",
  "totalUsers": "number",
  "totalAdmins": "number",
  "totalViewers": "number"
}
```

### 6.5 RegisterRequest

```json
{
  "displayName": "string",
  "username": "string",
  "password": "string",
  "confirmPassword": "string"
}
```

### 6.6 LoginRequest

```json
{
  "username": "string",
  "password": "string"
}
```

### 6.7 UserCreateRequest

```json
{
  "displayName": "string",
  "username": "string",
  "password": "string",
  "role": "admin" | "viewer"
}
```

### 6.8 ApiError

```json
{
  "error": "string"
}
```

---

## 7. Environment Variables

### 7.1 Frontend (`VITE_` prefix)

| Variable | Dev Default | Description |
|----------|-------------|-------------|
| `VITE_API_URL` | `http://localhost:8000` | Backend API base URL |

### 7.2 Backend

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB connection string (e.g., `mongodb://localhost:27017`) |
| `DB_NAME` | Yes | Database name (e.g., `blog_platform`) |
| `AUTH_SECRET` | Yes | Secret key for JWT signing/verification (HS256) |
| `CORS_ORIGINS` | Yes | Comma-separated allowed origins (dev: `http://localhost:5173`) |
| `PORT` | No (default `8000`) | Server listen port |
| `ADMIN_DEFAULT_PASSWORD` | No (default `admin123`) | Password for the seeded admin account |

---

## 8. Seeded Admin Account

On first startup, the backend creates a seeded admin account if none exists:

| Field | Value |
|-------|-------|
| `displayName` | `Administrator` |
| `username` | `admin` |
| `password` | Value of `ADMIN_DEFAULT_PASSWORD` env var (default: `admin123`) |
| `role` | `admin` |
| `isSeeded` | `true` |

**Frontend note:** The login page may display these credentials as a hint for local development.
