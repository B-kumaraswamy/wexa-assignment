import { Link } from "react-router-dom";
import { useAuthStore } from "../store/auth";

export function Home() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? "user";

  const actions: Array<{
    title: string;
    desc: string;
    to: string;
    badge?: string;
  }> = [
    {
      title: "Create Ticket",
      desc: "Got an issue or request? Open a new ticket.",
      to: "/tickets/new",
      badge: "New",
    },
    {
      title: "My Tickets",
      desc: "View the status of all your tickets.",
      to: "/tickets",
    },
    {
      title: "Search Knowledge Base",
      desc: "Find answers instantly from KB articles.",
      to: "/kb/search",
    },
  ];

  const adminActions: Array<{
    title: string;
    desc: string;
    to: string;
    badge?: string;
  }> = [
    {
      title: "Manage KB",
      desc: "Create, edit, and publish knowledge base articles.",
      to: "/admin/kb",
    },
    {
      title: "Settings",
      desc: "Tune triage threshold and auto-close behavior.",
      to: "/admin/config",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-base-200 border border-base-300 p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="opacity-70 text-sm">
              Welcome{user ? `, ${user.name}` : ""}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold mt-1">
              How can we help today?
            </h1>
            <p className="opacity-70 mt-2">
              Create a ticket, browse your requests, or search the knowledge
              base.
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/tickets/new" className="btn btn-primary">
              New Ticket
            </Link>
            <Link to="/kb/search" className="btn btn-ghost">
              Search KB
            </Link>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Quick actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((a) => (
            <Link
              key={a.title}
              to={a.to}
              className="card bg-base-100 border border-base-300
                       hover:bg-base-200 hover:shadow-lg
                       transition-all duration-200 ease-in-out
                       transform hover:-translate-y-1"
            >
              <div className="card-body">
                <div className="flex items-center justify-between">
                  <h3 className="card-title">{a.title}</h3>
                  {a.badge && (
                    <span className="badge badge-primary">{a.badge}</span>
                  )}
                </div>
                <p className="opacity-70">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Admin tools */}
      {role === "admin" && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-lg font-semibold">Admin tools</h2>
            <span className="badge">admin</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {adminActions.map((a) => (
              <Link
                key={a.title}
                to={a.to}
                className="card bg-base-100 border border-base-300
                         hover:bg-base-200 hover:shadow-lg
                         transition-all duration-200 ease-in-out
                         transform hover:-translate-y-1"
              >
                <div className="card-body">
                  <h3 className="card-title">{a.title}</h3>
                  <p className="opacity-70">{a.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Tips */}
      <section className="bg-base-100 text-base-content border border-base-300 rounded-xl shadow-sm p-4">
        <div>
          <h4 className="font-medium">Tip</h4>
          <p className="opacity-80 text-sm">
            When a ticket is created, our triage service classifies it and may
            auto-close if confidence is high. You can adjust this in{" "}
            <Link to="/admin/config" className="link">
              Settings 
            </Link>
            (admins only).
          </p>
        </div>
      </section>
    </div>
  );
}
