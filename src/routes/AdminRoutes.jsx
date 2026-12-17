import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router";

// Guards the dashboard. While the saved session is still being checked the
// layout (sidebar + header) renders straight away; Main shows the loader in
// the content area only. Users are redirected once we know they are not admins.
const AdminRoutes = ({ children }) => {
  const location = useLocation();
  const { user, isLoading } = useSelector((state) => state.auth);
  const hasToken = !!localStorage.getItem("token");

  if (!hasToken || (!isLoading && user?.role !== "admin")) {
    return <Navigate state={location.pathname} to="/auth" replace />;
  }

  return children;
};

export default AdminRoutes;
