# 🔒 SecureTask REST API & Management Dashboard

A production-ready full-stack REST API and administration console featuring stateless JWT authentication, granular Role-Based Access Control (RBAC), custom Express global error handling, inputs validator middlewares, and a modern responsive dark UI built with React & Tailwind CSS.

---

## 🚀 Key Architectural Highlights

### 1. Dual-Mode Storage Architecture (Enterprise Fallback)
To ensure immediate play-readiness inside sandboxed previews, the application initiates a **reactive hybrid data layer**:
* **Atlas Cluster Mode:** If `MONGODB_URI` environment variable is defined in the configuration settings, the server binds to a live MongoDB Atlas cluster using strict Mongoose schemas.
* **In-Memory Cache Fallback (Dev Preview):** If no database string is provided, the server activates a self-contained in-memory database. This sandbox database is pre-seeded with encrypted test accounts so you can interact with the app, change roles, and test CRUD behaviors instantly.

### 2. Multi-Tier RBAC (Role-Based Access Control)
The ecosystem enforces two roles with distinct authorization filters:
* **`User` (Standard):** Restricted within profile boundaries. Users can create, toggle completion checker, update, and delete *only* tasks created by their own accounts.
* **`Admin` (Administrator):** Granted omnibus clearances. Administrators can retrieve, manage, and delete tasks from **all users** in the database, with indicators showing task ownership metadata.

---

## 📁 System Folder Structure

The code follows highly modular standards keeping frontend styling and backend REST processes completely organized:

```
├── server.ts                 # Full-stack master routing and Express entry point
├── package.json              # System configuration and compilation targets
├── .env.example              # Blueprint model environment variable keys
├── metadata.json             # AI Studio workspace profile identity
├── src/
│   ├── backend/              # Back-end REST Engine
│   │   ├── config/           # Database connectors (Mongoose)
│   │   ├── controllers/      # Routes handlers (Auth & Task CRUD)
│   │   ├── middleware/       # JWT parsers & centralized Error filters
│   │   ├── models/           # Mongoose Schema declarations
│   │   ├── services/         # Storage adaptors
│   │   ├── utils/            # AppError classes & asyncHandler adapters
│   │   └── validators/       # Request body scanners & sanitizers
│   │
│   ├── api/                  # Axios configs & Bearer header injection
│   ├── components/           # Sidebars, Navbars, Stat display cards
│   ├── context/              # React Auth state provider & storage managers
│   ├── pages/                # Modern responsive layouts
│   │   ├── Login.tsx         # Password checks and autofill sandbox accounts
│   │   ├── Register.tsx      # Registration with role selecting triggers
│   │   ├── Dashboard.tsx     # Metrics summary charts and connection status
│   │   └── Tasks.tsx         # Task CRUD listings, editing and status toggles
│   ├── types.ts              # TypeScript standard client schemas
│   ├── index.css             # Tailwind v4 directives and Google Font pairings
│   └── main.tsx              # React mounting root
```

---

## 🛠️ Environment Setups & Command Guides

### 1. Environment Configuration
Create a `.env` file at the root or inject keys in your service console:
```env
# Database connector string
MONGODB_URI="mongodb+srv://<user>:<password>@cluster.mongodb.net/tasksdb"

# Secret passphrase to encrypt stateless JWTs
JWT_SECRET="any_super_secure_multi_character_secret_hash_key_123"
```

### 2. Development Startup
Boots up the backend Express server as well as Vite compiler concurrently using typescript runtime translation:
```bash
npm run dev
```
* **Development URLs:**
  * Application Dashboard: `http://localhost:3000`
  * Interactive API Docs: `http://localhost:3000/api/v1/docs`
  * Health Endpoint: `http://localhost:3000/api/v1/health`

### 3. Production Compilation & Launch
Vite bundles the frontend statics into `/dist`, then `esbuild` compiles `/server.ts` into a unified CommonJS target `dist/server.cjs` mapping relative paths transparently.
```bash
# Build project
npm run build

# Start production server
npm start
```

---

## 🗝️ Core Endpoint Blueprints & cURL Vectors

The full specification is accessible interactively in standard format at `http://localhost:3000/api/v1/docs`. Below are key testing cURL commands.

### Auth: Register Account
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane User",
    "email": "jane@example.com",
    "password": "password123",
    "role": "user"
  }'
```

### Auth: Log In & Issue Token
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "password": "password123"
  }'
```

### Tasks: Retrieve Sprints with RBAC
```bash
curl -X GET http://localhost:3000/api/v1/tasks \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

### Tasks: Catalog New Action Item
```bash
curl -X POST http://localhost:3000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -d '{
    "title": "Perform server load balancing audits",
    "description": "Examine response headers and review bundle scales."
  }'
```

### Tasks: Terminate Scheduled Work
```bash
curl -X DELETE http://localhost:3000/api/v1/tasks/<TASK_ID> \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

---

## ⚡ Reviewer Sandbox Accounts (Silo Testing)
The sandbox interface provides quick buttons in the Login panel to instantly pre-fill test user databases:
1. **Administrators (`admin@example.com` / `password123`):** Log in to view combined metrics of *all* tasks, see owner details on table cells, and apply updates or deletion commands on any user's task.
2. **Users (`user@example.com` / `password123`):** Log in to view personal stats and experience strict RBAC isolation controls.
