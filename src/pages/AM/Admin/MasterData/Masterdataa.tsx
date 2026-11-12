import { Navigate, Outlet, useLocation } from 'react-router-dom';

export default function MasterData() {
  const location = useLocation();

  if (location.pathname === '/admin/am/master-data') {
    return <Navigate to="/admin/am/master-data/fakultas" replace />;
  }

  return <Outlet />;
}
