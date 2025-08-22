Here’s a clean **`README.md`** for your frontend (`client`) project, tailored to your package.json and stack:

````markdown
# Wexa Client

Frontend for the **Wexa AI Assignment**.  
This is a React + TypeScript app bootstrapped with **Vite**, styled with **TailwindCSS + DaisyUI**, and using **Zustand** for state management.

---

## 🚀 Tech Stack

- **React 19** with **TypeScript**
- **Vite 7** for fast builds
- **TailwindCSS 4** with **DaisyUI 5**
- **Zustand** for global state (auth, UI theme, etc.)
- **React Hook Form + Zod** for forms & validation
- **Lucide React** for icons (sun/moon, UI icons)
- **React Hot Toast** for notifications
- **Axios** for API requests
- **React Router v7** for navigation

---

## 📦 Installation

Clone the repo and install dependencies:

```bash
pnpm install
```
````

---

## 🛠️ Development

Run the dev server (default: [http://localhost:5173](http://localhost:5173)):

```bash
pnpm dev
```

---

## 📑 Scripts

- `pnpm dev` → start Vite dev server
- `pnpm build` → type-check + production build
- `pnpm preview` → preview production build
- `pnpm lint` → run ESLint

---

## 🎨 Theming

- Uses DaisyUI themes (`light`, `forest`, etc.).
- Theme toggle (🌞 / 🌙) button in the navbar.
- Preference is persisted in **localStorage**.

---

## 🔑 Authentication

- Uses JWT access + refresh tokens (from backend).
- Auth state persisted in **Zustand**.
- `ProtectedRoute` + `RoleGuard` components ensure routes are role-based.

---

## 📂 Project Structure

```
client/
├── src/
│   ├── api/          # Axios client + API endpoints
│   ├── components/   # Reusable UI components
│   ├── pages/        # Route pages (Home, Tickets, KB, Admin, etc.)
│   ├── store/        # Zustand stores (auth, ui)
│   ├── routes/       # Router configuration
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── tailwind.config.ts
```

---

## ✅ Features Implemented

- User registration & login
- Role-based UI (User / Agent / Admin)
- Ticket CRUD + triage actions
- Knowledge Base CRUD (Admin)
- Config management (Admin)
- Audit log timeline
- Theme toggle (light / forest)

---

## 📝 Notes

- Ensure backend (`server`) is running at `http://localhost:8080`
- Update `api/client.ts` baseURL if backend runs elsewhere

---

## 📜 License

This project is part of the **Wexa AI Fresher Assignment**.

```


```
