# Finance Data Processing and Access Control System

A production-ready REST API backend for managing financial records with role-based access control, built with Node.js, Express, MongoDB, and Mongoose.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose ODM)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Environment Config**: dotenv

---

## Project Structure

```
finance-system/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # Register, login, profile
│   ├── userController.js      # Admin user management
│   ├── recordController.js    # Financial records CRUD
│   └── dashboardController.js # Aggregation-based stats
├── middleware/
│   ├── auth.js                # JWT verify + role guard
│   └── errorHandler.js        # Central error handling
├── models/
│   ├── User.js                # User schema
│   └── Record.js              # Financial record schema
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── recordRoutes.js
│   └── dashboardRoutes.js
├── utils/
│   ├── asyncHandler.js        # Async error wrapper
│   └── generateToken.js       # JWT generator
├── .env.example
├── package.json
└── server.js
```

---

## Setup Instructions

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd finance-system
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance_system
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
```

### 3. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server will start on `http://localhost:5000`.

---

## API Endpoints

### Auth

| Method | Endpoint          | Access  | Description               |
|--------|-------------------|---------|---------------------------|
| POST   | /api/auth/register | Public  | Register a new user       |
| POST   | /api/auth/login    | Public  | Login and receive JWT     |
| GET    | /api/auth/me       | Private | Get logged-in user info   |

#### Register
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

#### Login
```json
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "secret123"
}
```
Returns: `{ token: "..." }`

---

### Users (Admin only)

| Method | Endpoint        | Access | Description              |
|--------|-----------------|--------|--------------------------|
| GET    | /api/users      | Admin  | Get all users            |
| POST   | /api/users      | Admin  | Create a user with role  |
| GET    | /api/users/:id  | Admin  | Get a single user        |
| PATCH  | /api/users/:id  | Admin  | Update user role/status  |

#### Create User
```json
POST /api/users
Authorization: Bearer <token>
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "pass123",
  "role": "analyst",
  "status": "active"
}
```

#### Update User
```json
PATCH /api/users/:id
Authorization: Bearer <token>
{
  "role": "analyst",
  "status": "inactive"
}
```

---

### Financial Records

| Method | Endpoint          | Access          | Description               |
|--------|-------------------|-----------------|---------------------------|
| POST   | /api/records      | Admin           | Create a record           |
| GET    | /api/records      | Admin, Analyst  | Get all records (filtered)|
| GET    | /api/records/:id  | Admin, Analyst  | Get a single record       |
| PUT    | /api/records/:id  | Admin           | Update a record           |
| DELETE | /api/records/:id  | Admin           | Delete a record           |

#### Create Record
```json
POST /api/records
Authorization: Bearer <token>
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-15",
  "notes": "January salary"
}
```

#### Get Records with Filters
```
GET /api/records?type=expense&category=rent&startDate=2024-01-01&endDate=2024-01-31&page=1&limit=10
```

**Supported query params:**
- `type` — `income` or `expense`
- `category` — partial match (case-insensitive)
- `startDate` — ISO date string (e.g. `2024-01-01`)
- `endDate` — ISO date string
- `page` — page number (default: 1)
- `limit` — items per page (default: 10, max: 100)

---

### Dashboard

| Method | Endpoint                           | Access         | Description                          |
|--------|------------------------------------|----------------|--------------------------------------|
| GET    | /api/dashboard/overview            | Admin, Analyst | Full dashboard in one call           |
| GET    | /api/dashboard/summary             | Admin, Analyst | Total income, expenses, net balance  |
| GET    | /api/dashboard/category-totals     | Admin, Analyst | Totals grouped by category           |
| GET    | /api/dashboard/recent-transactions | Admin, Analyst | Last 5 transactions                  |

#### Category Totals with filter
```
GET /api/dashboard/category-totals?type=expense
```

---

## Role Permissions

| Feature                     | Viewer | Analyst | Admin |
|-----------------------------|--------|---------|-------|
| Register / Login            | ✅     | ✅      | ✅    |
| View own profile            | ✅     | ✅      | ✅    |
| View financial records      | ❌     | ✅      | ✅    |
| Create financial records    | ❌     | ❌      | ✅    |
| Update financial records    | ❌     | ❌      | ✅    |
| Delete financial records    | ❌     | ❌      | ✅    |
| Access dashboard            | ❌     | ✅      | ✅    |
| Manage users (CRUD)         | ❌     | ❌      | ✅    |

---

## Authentication

All protected routes require a `Bearer` token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

Tokens are returned on login and registration. They expire based on `JWT_EXPIRES_IN` (default: 7 days).

---

## Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Descriptive error message here"
}
```

Common HTTP status codes used:
- `200` — Success
- `201` — Resource created
- `400` — Bad request / validation error
- `401` — Unauthenticated
- `403` — Forbidden (wrong role or inactive account)
- `404` — Resource not found
- `500` — Internal server error

---

## Assumptions

1. **Self-registration** defaults to the `viewer` role. Only admins can create users with elevated roles.
2. **Inactive users** cannot log in or access any protected routes.
3. **Record ownership** (`userId`) defaults to the creating admin if not explicitly provided.
4. **Pagination** defaults to page 1 with 10 items per page; max limit is capped at 100.
5. **Date filtering** is inclusive on both ends (`startDate` and `endDate`).
6. **Passwords** are hashed with bcrypt (salt rounds: 10) and never returned in API responses.
7. **MongoDB** is assumed to be running locally unless `MONGO_URI` is overridden.
8. No email verification or password reset flow is included (out of scope).
