import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/auth";
import { useUIStore } from "../store/ui";

export function Layout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const init = useAuthStore((s) => s.init);

  const theme = useUIStore((s) => s.theme);
  const initTheme = useUIStore((s) => s.initTheme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <div className="min-h-screen">
      <div className="navbar bg-base-200">
        <div className="flex-1">
          <Link to="/" className="btn btn-ghost normal-case text-xl">
            Wexa
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <button
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="btn btn-ghost btn-square"
            title={`Switch to ${theme === "light" ? "forest" : "light"}`}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          {user && (
            <div className="flex items-center">
              <span className="text-sm font-medium text-base-900 mr-2">
                Role: {user.role}
              </span>
              <button onClick={logout} className="btn btn-ghost mr-3">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="container mx-auto p-4">
        <Outlet />
      </div>
    </div>
  );
}
