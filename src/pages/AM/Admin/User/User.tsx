import { Navigate, Outlet, useLocation } from 'react-router-dom';

export default function User() {
  const location = useLocation();

  if (location.pathname === '/admin/am/user') {
    return <Navigate to="/admin/am/user/admin" replace />;
  }

  return <Outlet />;
}
