import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import RutaProtegida from './components/RutaProtegida';
import Login from './pages/Login';
import DashboardLayout from './pages/DashboardLayout';
import Inicio from './pages/Inicio';
import Usuarios from './pages/Usuarios';
import Mascotas from './pages/Mascotas';
import Servicios from './pages/Servicios';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <RutaProtegida>
                  <DashboardLayout />
                </RutaProtegida>
              }
            >
              <Route index element={<Inicio />} />
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="mascotas" element={<Mascotas />} />
              <Route path="servicios" element={<Servicios />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
