import { createBrowserRouter, Navigate } from "react-router-dom";
import { AdminConfig } from "../pages/admin/Config";
import { Login } from "../pages/auth/Login";
import { Register } from "../pages/auth/Register";
import { Home } from "../pages/Home";
import { KBManage } from "../pages/kb/Manage";
import { KBSearch } from "../pages/kb/Search";
import { TicketCreate } from "../pages/tickets/Create";
import { TicketDetail } from "../pages/tickets/Detail";
import { TicketsList } from "../pages/tickets/List";
import { Layout } from "../ui/Layout";
import { ProtectedRoute, RoleGuard } from "./guards";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        ),
      },
      {
        path: "tickets",
        element: (
          <ProtectedRoute>
            <TicketsList />
          </ProtectedRoute>
        ),
      },
      {
        path: "tickets/new",
        element: (
          <ProtectedRoute>
            <TicketCreate />
          </ProtectedRoute>
        ),
      },
      {
        path: "tickets/:id",
        element: (
          <ProtectedRoute>
            <TicketDetail />
          </ProtectedRoute>
        ),
      },
      {
        path: "kb/search",
        element: (
          <ProtectedRoute>
            <KBSearch />
          </ProtectedRoute>
        ),
      },

      {
        path: "admin/kb",
        element: (
          <ProtectedRoute>
            <RoleGuard roles={["admin"]}>
              <KBManage />
            </RoleGuard>
          </ProtectedRoute>
        ),
      },
      {
        path: "admin/config",
        element: (
          <ProtectedRoute>
            <RoleGuard roles={["admin"]}>
              <AdminConfig />
            </RoleGuard>
          </ProtectedRoute>
        ),
      },

      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
