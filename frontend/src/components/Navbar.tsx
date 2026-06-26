import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { Avatar } from "./Avatar";
import { Button } from "./Button";

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface-primary)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-[var(--space-lg)] py-3">
        <Link
          to={user.role === "admin" ? "/admin" : "/blogs"}
          className="text-lg font-bold text-[var(--color-text-primary)]"
        >
          Blog Platform
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/blogs"
            className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            All Blogs
          </Link>
          <Link
            to="/write"
            className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            Write
          </Link>
          {user.role === "admin" && (
            <Link
              to="/users"
              className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
            >
              Users
            </Link>
          )}

          <button
            onClick={toggleTheme}
            className="rounded-[var(--radius-sm)] p-1.5 text-[var(--color-text-tertiary)] hover:bg-[var(--color-surface-secondary)]"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "☀" : "🌙"}
          </button>

          <div className="flex items-center gap-2">
            <Avatar role={user.role} displayName={user.displayName} size="sm" />
            <span className="hidden text-sm font-medium text-[var(--color-text-primary)] sm:inline">
              {user.displayName}
            </span>
          </div>

          <Button variant="ghost" size="sm" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
}