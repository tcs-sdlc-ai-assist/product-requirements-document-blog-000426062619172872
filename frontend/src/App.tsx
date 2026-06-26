import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/components/Toast";
import { Layout } from "@/components/Layout";
import { GuestGuard, AuthGuard, AdminGuard } from "@/components/RouteGuards";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { BlogListPage } from "@/pages/BlogListPage";
import { WritePostPage } from "@/pages/WritePostPage";
import { EditPostPage } from "@/pages/EditPostPage";
import { ReadPostPage } from "@/pages/ReadPostPage";
import { AdminDashboard } from "@/pages/AdminDashboard";
import { UserManagement } from "@/pages/UserManagement";

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              {/* Public */}
              <Route path="/" element={<LandingPage />} />

              {/* Guest only */}
              <Route element={<GuestGuard />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              {/* Authenticated */}
              <Route element={<AuthGuard />}>
                <Route element={<Layout />}>
                  <Route path="/blogs" element={<BlogListPage />} />
                  <Route path="/write" element={<WritePostPage />} />
                  <Route path="/edit/:id" element={<EditPostPage />} />
                  <Route path="/blog/:id" element={<ReadPostPage />} />
                </Route>
              </Route>

              {/* Admin only */}
              <Route element={<AdminGuard />}>
                <Route element={<Layout />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/users" element={<UserManagement />} />
                </Route>
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}