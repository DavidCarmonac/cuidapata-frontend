import { Outlet } from 'react-router-dom';
import AppHeader from '../components/AppHeader';

export default function DashboardLayout() {
  return (
    <div className="app-shell">
      <AppHeader />
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}
