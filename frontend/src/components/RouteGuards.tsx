import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSpinner } from "./LoadingSpinner";

export function GuestGuard() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner className="py-12" />;
  if (user) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/blogs"} replace />;
  }
  return <Outlet />;
}

export function AuthGuard() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner className="py-12" />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function AdminGuard() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner className="py-12" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/blogs" replace />;
  return <Outlet />;
}