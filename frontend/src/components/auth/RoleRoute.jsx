import { useAuth } from "@/contexts/AuthContext";
import { Navigate, useLocation } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import NotFoundPage from "@/pages/NotFoundPage";

/**
 * Role-restricted route: renders the 404 page (not 403 — don't leak
 * that the route exists) when the user's roles don't match.
 *
 * Accepts either an array or spread role codes:
 *   <RoleRoute allow={["SUPER_ADMIN"]}>…</RoleRoute>
 */
export default function RoleRoute({ allow = [], children }) {
  const { hasRole, loading } = useAuth();
  const location = useLocation();

  return (
    <ProtectedRoute>
      {loading ? null : hasRole(...allow) ? (
        children
      ) : (
        <NotFoundPage attemptedPath={location.pathname} />
      )}
    </ProtectedRoute>
  );
}
