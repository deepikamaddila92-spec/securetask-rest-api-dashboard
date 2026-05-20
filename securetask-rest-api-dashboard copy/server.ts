import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { createServer as createViteServer } from "vite";
import { connectDB, isDbConnected } from "./src/backend/config/db.js";
import { authRouter } from "./src/backend/routes/authRoutes.js";
import { taskRouter } from "./src/backend/routes/taskRoutes.js";
import { globalErrorHandler } from "./src/backend/middleware/error.js";
import { AppError } from "./src/backend/utils/appError.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  console.log("🚀 Starting SecureTask Full-Stack Core Server...");

  // 1. Initialize MongoDB Atlas connection (graceful fallback check if unreachable/absent)
  await connectDB();

  // 2. Global Security, Logging, Parsing Middlewares
  app.use(helmet({
    contentSecurityPolicy: process.env.NODE_ENV === "production" ? undefined : false,
    crossOriginEmbedderPolicy: false,
  }));
  app.use(cors({
    origin: true,
    credentials: true,
  }));
  app.use(morgan("dev"));
  app.use(cookieParser());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 3. Status Check Endpoint
  app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
      status: "success",
      message: "API systems are running successfully.",
      timestamp: new Date(),
      database: isDbConnected() ? "MongoDB Atlas (Online)" : "Isolated In-Memory Store (Fallback/Preview Activated)",
    });
  });

  // 4. Mount Modular API Routes
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/tasks", taskRouter);

  // 5. Interactive Redressed swagger API Documentation Endpoint
  app.get("/api/v1/docs", (req, res) => {
    res.setHeader("Content-Type", "text/html");
    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SecureTask v1 - REST API Specification</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: 'Inter', system-ui, sans-serif;
      background-color: #0b0f19;
      color: #94a3b8;
      line-height: 1.6;
    }

    header {
      background: linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%);
      padding: 3rem 2rem;
      border-bottom: 1px solid #1e293b;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .badge-primary { background-color: #3b82f6; color: #fff; }
    .badge-success { background-color: #10b981; color: #fff; }
    .badge-warn { background-color: #f59e0b; color: #fff; }

    h1 {
      color: #f8fafc;
      font-size: 2.25rem;
      font-weight: 700;
      letter-spacing: -0.025em;
      margin-bottom: 0.5rem;
    }

    header p {
      font-size: 1.125rem;
      color: #94a3b8;
      max-width: 800px;
    }

    .doc-section {
      padding: 3rem 2rem;
    }

    .doc-section:not(:last-child) {
      border-bottom: 1px solid #1e293b;
    }

    .section-title {
      color: #f1f5f9;
      font-size: 1.5rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .endpoint {
      background-color: #111827;
      border: 1px solid #1e293b;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      overflow: hidden;
    }

    .endpoint-header {
      background-color: #1f2937;
      padding: 1rem 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      border-bottom: 1px solid #374151;
    }

    .endpoint-meta {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .method {
      font-family: 'JetBrains Mono', monospace;
      font-weight: 700;
      font-size: 0.875rem;
      padding: 0.35rem 0.85rem;
      border-radius: 4px;
      min-width: 80px;
      text-align: center;
    }

    .method-get { background-color: #047857; color: #a7f3d0; }
    .method-post { background-color: #1d4ed8; color: #dbeafe; }
    .method-put { background-color: #b45309; color: #fef3c7; }
    .method-delete { background-color: #b91c1c; color: #fee2e2; }

    .path {
      font-family: 'JetBrains Mono', monospace;
      color: #f1f5f9;
      font-weight: 500;
    }

    .endpoint-desc {
      color: #94a3b8;
      font-size: 0.925rem;
    }

    .endpoint-body {
      padding: 1.5rem;
      background-color: #0c101d;
    }

    .grid-spec {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }

    @media (max-width: 768px) {
      .grid-spec { grid-template-columns: 1fr; }
    }

    h4 {
      color: #cbd5e1;
      font-size: 0.95rem;
      margin-bottom: 0.75rem;
      font-weight: 500;
    }

    pre {
      background-color: #030712;
      padding: 1rem;
      border-radius: 6px;
      border: 1px solid #111827;
      overflow-x: auto;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.825rem;
      color: #38bdf8;
    }

    .parameter-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }

    .parameter-table th, .parameter-table td {
      padding: 0.75rem;
      text-align: left;
      border-bottom: 1px solid #1e293b;
    }

    .parameter-table th {
      color: #f1f5f9;
      font-weight: 500;
    }

    .param-name {
      font-family: 'JetBrains Mono', monospace;
      color: #ec4899;
    }

    .param-type {
      font-family: 'JetBrains Mono', monospace;
      color: #64748b;
      font-size: 0.8rem;
    }

    .param-req {
      color: #ef4444;
      font-size: 0.750rem;
      font-weight: 500;
    }
  </style>
</head>
<body>
  <header>
    <div class="container">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <span class="badge badge-primary">v1.0 REST API</span>
        <span class="badge badge-success">Swagger Interactive Docs</span>
      </div>
      <h1>SecureTask API Blueprint</h1>
      <p>Secure full-stack task scheduling REST API built on the Express Framework. Leverages stateless JWT encryption, cookie-based session scopes, and role-based clearance filters.</p>
    </div>
  </header>

  <div class="container" style="padding: 2rem 0;">
    <div class="doc-section">
      <h2 class="section-title">🗝️ Authentication API</h2>
      <p style="margin-bottom: 1.5rem;">Authenticates credentials, registers standard and admin users, and issues state tokens.</p>

      <!-- REGISTER -->
      <div class="endpoint">
        <div class="endpoint-header">
          <div class="endpoint-meta">
            <span class="method method-post">POST</span>
            <span class="path">/api/v1/auth/register</span>
          </div>
          <span class="endpoint-desc">Register standard or admin users</span>
        </div>
        <div class="endpoint-body">
          <table class="parameter-table">
            <thead>
              <tr><th>Field</th><th>Type</th><th>Req</th><th>Description</th></tr>
            </thead>
            <tbody>
              <tr><td><span class="param-name">name</span></td><td><span class="param-type">string</span></td><td><span class="param-req">Required</span></td><td>Full string display name of registering account.</td></tr>
              <tr><td><span class="param-name">email</span></td><td><span class="param-type">string</span></td><td><span class="param-req">Required</span></td><td>Must be a unique valid email address.</td></tr>
              <tr><td><span class="param-name">password</span></td><td><span class="param-type">string</span></td><td><span class="param-req">Required</span></td><td>Minimum size of 6 characters.</td></tr>
              <tr><td><span class="param-name">role</span></td><td><span class="param-type">string</span></td><td>Optional</td><td>Values either 'user' or 'admin'. Defaults to 'user'.</td></tr>
            </tbody>
          </table>
          <div class="grid-spec">
            <div>
              <h4>Post Payload Body</h4>
              <pre>{
  "name": "Alex Mercer",
  "email": "alex@example.com",
  "password": "password123",
  "role": "user"
}</pre>
            </div>
            <div>
              <h4>Success JSON Client (201 Created)</h4>
              <pre>{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "data": {
    "user": {
      "id": "u49b38v82...",
      "name": "Alex Mercer",
      "email": "alex@example.com",
      "role": "user"
    }
  }
}</pre>
            </div>
          </div>
        </div>
      </div>

      <!-- LOGIN -->
      <div class="endpoint">
        <div class="endpoint-header">
          <div class="endpoint-meta">
            <span class="method method-post">POST</span>
            <span class="path">/api/v1/auth/login</span>
          </div>
          <span class="endpoint-desc">Checks email & password, sets token cookies</span>
        </div>
        <div class="endpoint-body">
          <div class="grid-spec">
            <div>
              <h4>Post Payload Body</h4>
              <pre>{
  "email": "admin@example.com",
  "password": "password123"
}</pre>
            </div>
            <div>
              <h4>Success Response (200 OK)</h4>
              <pre>{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "data": {
    "user": {
      "id": "admin_user_id_123456",
      "name": "System Administrator",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}</pre>
            </div>
          </div>
        </div>
      </div>

      <!-- ME -->
      <div class="endpoint">
        <div class="endpoint-header">
          <div class="endpoint-meta">
            <span class="method method-get">GET</span>
            <span class="path">/api/v1/auth/me</span>
          </div>
          <span class="endpoint-desc">Returns profile context about the active JWT session</span>
        </div>
        <div class="endpoint-body">
          <p style="margin-bottom: 1rem; color: #f59e0b; font-size: 0.85rem;">🔒 Authorization Header Required: <code>Bearer &lt;token&gt;</code> (or valid connection cookies)</p>
          <pre>{
  "status": "success",
  "data": {
    "user": {
      "id": "standard_user_id_123456",
      "name": "Jane Doe",
      "email": "user@example.com",
      "role": "user"
    }
  }
}</pre>
        </div>
      </div>

    </div>

    <!-- TASKS CRUD SECTION -->
    <div class="doc-section">
      <h2 class="section-title">📋 Tasks Resource CRUD Ecosystem</h2>
      <p style="margin-bottom: 1.5rem;">Secure route endpoints allowing authorized database interactions on Tasks. Admins enjoy omnipotent coverage while regular users are completely locked to their own tasks.</p>

      <!-- GET TASKS -->
      <div class="endpoint">
        <div class="endpoint-header">
          <div class="endpoint-meta">
            <span class="method method-get">GET</span>
            <span class="path">/api/v1/tasks</span>
          </div>
          <span class="endpoint-desc">Fetch and list tasks with RBAC filtering</span>
        </div>
        <div class="endpoint-body">
          <p style="margin-bottom: 1rem; color: #e2e8f0; font-size: 0.9rem;">Normal Users retrieve only tasks created by themselves. Administrators retrieve all system tasks.</p>
          <pre>{
  "status": "success",
  "results": 1,
  "data": {
    "tasks": [
      {
        "_id": "task_3",
        "title": "Configure MongoDB Atlas Cluster Pipeline",
        "description": "Provide Mongoose model declarations and schemas with dynamic fallback triggers.",
        "status": "pending",
        "createdBy": {
          "_id": "standard_user_id_123456",
          "name": "Jane Doe",
          "email": "user@example.com",
          "role": "user"
        },
        "createdAt": "2026-05-20T11:45:00Z",
        "updatedAt": "2026-05-20T11:45:00Z"
      }
    ]
  }
}</pre>
        </div>
      </div>

      <!-- CREATE TASK -->
      <div class="endpoint">
        <div class="endpoint-header">
          <div class="endpoint-meta">
            <span class="method method-post">POST</span>
            <span class="path">/api/v1/tasks</span>
          </div>
          <span class="endpoint-desc">Create a new task under active profile</span>
        </div>
        <div class="endpoint-body">
          <div class="grid-spec">
            <div>
              <h4>Post Payload Body</h4>
              <pre>{
  "title": "Push REST build updates to staging",
  "description": "Check CORS constraints and review build parameters.",
  "status": "pending"
}</pre>
            </div>
            <div>
              <h4>Success Response (201 Created)</h4>
              <pre>{
  "status": "success",
  "data": {
    "task": {
      "_id": "t92h83f...",
      "title": "Push REST build updates to staging",
      "description": "Check CORS constraints and review build parameters.",
      "status": "pending",
      "createdBy": {
        "_id": "standard_user_id_123456",
        "name": "Jane Doe"
      }
    }
  }
}</pre>
            </div>
          </div>
        </div>
      </div>

      <!-- DELETE TASK -->
      <div class="endpoint">
        <div class="endpoint-header">
          <div class="endpoint-meta">
            <span class="method method-delete">DELETE</span>
            <span class="path">/api/v1/tasks/:id</span>
          </div>
          <span class="endpoint-desc">Remove task with authority checks</span>
        </div>
        <div class="endpoint-body">
          <pre>{
  "status": "success",
  "message": "Task has been completely destroyed.",
  "id": "task_1"
}</pre>
        </div>
      </div>

    </div>
  </div>
</body>
</html>`);
  });

  // 6. 🛑 Fallback route for unmatched api endpoints
  app.all("/api/*", (req, res, next) => {
    next(new AppError(`No API endpoint matches: ${req.originalUrl} on this server.`, 404));
  });

  // 7. Global central error handling middleware routing
  app.use(globalErrorHandler);

  // 8. Integrate Client Dev/Production Hosting Layer (Vite Middleware Setup)
  if (process.env.NODE_ENV !== "production") {
    console.log("🛠️ Dev Server: Binding Vite development pipelines...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("📦 Production Server: Serving compiled static build artifacts...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // 9. Boot up and Bind Listening Port
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 SecureTask server active and listening on http://localhost:${PORT}`);
    console.log(`📄 Redoc/Swagger Docs active at: http://localhost:${PORT}/api/v1/docs`);
    console.log(`🔗 API Status endpoint: http://localhost:${PORT}/api/v1/health`);
  });
}

startServer().catch((err) => {
  console.error("☠️ Full-Stack Server boot failed critically:", err);
});
