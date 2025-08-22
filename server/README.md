# Wexa Server

Backend for the **Wexa AI Fresher Assignment**.  
This is a Node.js + TypeScript application using **Express**, **MongoDB (Mongoose)**, and **Zod** for validation.

---

## 🚀 Tech Stack

- **Node.js** + **Express 5**
- **TypeScript** for type safety
- **MongoDB** with **Mongoose**
- **JWT** authentication (Access + Refresh tokens)
- **Zod** for request validation
- **Pino** logging
- **Helmet** + **CORS** + **Rate Limiting** for security
- **Jest + Supertest** for testing

---

## 📦 Installation

Clone the repo and install dependencies:

```bash
pnpm install
```
````

---

## 🛠️ Development

Start dev server with auto-reload:

```bash
pnpm dev
```

Run production build:

```bash
pnpm build
pnpm start
```

---

## 📑 Scripts

- `pnpm dev` → start dev server with TSX watcher
- `pnpm build` → compile TypeScript to `dist/`
- `pnpm start` → run compiled server
- `pnpm test` → run Jest test suite
- `pnpm test:watch` → run tests in watch mode
- `pnpm test:coverage` → run tests with coverage
- `pnpm health` → check `/healthz` and `/readyz` endpoints

---

## ⚙️ Environment Variables

Create a `.env` file in `server/` with the following:

```env
PORT=8080
MONGO_URI=mongodb://localhost:27017/wexa_db
JWT_SECRET=supersecret
JWT_EXPIRES_IN=30m
REFRESH_TOKEN_COOKIE_NAME=rt
REFRESH_TOKEN_SECURE=false
```

---

## 📂 Project Structure

```
server/
├── src/
│   ├── app.ts           # Express app setup
│   ├── server.ts        # Entry point
│   ├── config/          # DB + environment config
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Auth, validation, error handlers
│   ├── models/          # Mongoose models (User, Ticket, KB, Config, AuditLog)
│   ├── routes/          # Express routers
│   ├── services/        # Business logic (audit, triage)
│   ├── utils/           # Helpers (security, JWT, hashing)
│   └── __tests__/       # Jest + Supertest test cases
├── jest.config.ts
├── package.json
└── tsconfig.json
```

---

## ✅ Features Implemented

- **Auth**

  - Register, Login, Refresh, Logout
  - Role-based access control (user / agent / admin)

- **Tickets**

  - Create, List, Assign, Reply, Re-triage

- **Knowledge Base (KB)**

  - Admin CRUD
  - Search endpoint for users

- **Config (Admin only)**

  - SLA, auto-close, confidence threshold

- **Audit Logs**

  - Per-ticket timeline of events

- **Observability**

  - `/healthz` and `/readyz` endpoints
  - Structured logging with trace IDs

- **Testing**

  - In-memory MongoDB (mongodb-memory-server)
  - Unit & integration tests with Jest + Supertest

---

## 🔑 Authentication Flow

- **Access Token**: Short-lived (default: `30m`), sent in `Authorization: Bearer ...`
- **Refresh Token**: Long-lived, stored in HTTP-only cookie, used to get new access tokens
- **/me endpoint**: Fetch logged-in user details
- **Role Guard**: Middleware restricts routes to `admin` / `agent`

---

## 📜 License

This project is part of the **Wexa AI Fresher Assignment**.

```

