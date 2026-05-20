// src/components/layout/ProtectedRoute.tsx
// WHY: Centralized auth guard for client-side routing.
// Without this, users could navigate to /tasks directly if they know the URL.
// This complements the backend's JwtAuthGuard — both layers matter.

import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

export function ProtectedRoute(): JSX.Element {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!isAuthenticated) {
    // Replace:true prevents the user going "back" to the protected route
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
