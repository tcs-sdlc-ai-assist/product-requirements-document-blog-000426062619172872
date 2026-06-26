import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export function Layout() {
  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}