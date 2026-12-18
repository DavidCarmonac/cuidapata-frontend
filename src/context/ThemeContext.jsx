import { createContext, useContext, useEffect, useState, useCallback } from 'react';

/**
 * Tema claro/oscuro con toggle manual. Por defecto siempre arranca en
 * 'claro', salvo que el usuario ya haya elegido 'oscuro' antes en este
 * navegador (se recuerda en localStorage).
 */
const ThemeContext = createContext(null);
const CLAVE = 'cp_tema_usuario';

export function ThemeProvider({ children }) {
  const [tema, setTema] = useState(() => localStorage.getItem(CLAVE) || 'claro');

  const esOscuro = tema === 'oscuro';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', esOscuro ? 'dark' : 'light');
  }, [esOscuro]);

  const alternar = useCallback(() => {
    setTema((actual) => {
      const nuevo = actual === 'oscuro' ? 'claro' : 'oscuro';
      localStorage.setItem(CLAVE, nuevo);
      return nuevo;
    });
  }, []);

  return <ThemeContext.Provider value={{ esOscuro, alternar }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de <ThemeProvider>');
  return ctx;
}
