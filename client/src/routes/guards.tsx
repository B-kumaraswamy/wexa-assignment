import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/auth";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuthStore();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="p-6 flex items-center gap-2">
        <span className="loading loading-spinner" /> Checking session…
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export function RoleGuard({
  roles,
  children,
}: {
  roles: Array<"admin" | "agent" | "user">;
  children: React.ReactNode;
}) {
  const role = useAuthStore((s) => s.user?.role);
  if (!role || !roles.includes(role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}
