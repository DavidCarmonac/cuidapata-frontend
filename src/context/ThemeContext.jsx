import { createContext, useContext, useEffect, useState, useCallback } from 'react';

/**
 * Equivalente web de TemaManager.swift: guarda la preferencia de tema en
 * localStorage ('sistema' | 'claro' | 'oscuro') y, si es 'sistema', sigue
 * prefers-color-scheme. Alternar manualmente nunca vuelve a dejarlo en
 * "sistema" (mismo comportamiento que TemaManager.alternar en iOS).
 */
const ThemeContext = createContext(null);
const CLAVE = 'cp_tema_usuario';

function sistemaPrefiereOscuro() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }) {
  const [tema, setTema] = useState(() => localStorage.getItem(CLAVE) || 'sistema');

  const esOscuro = tema === 'oscuro' || (tema === 'sistema' && sistemaPrefiereOscuro());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', esOscuro ? 'dark' : 'light');
  }, [esOscuro]);

  const alternar = useCallback(() => {
    setTema((actual) => {
      const actualOscuro = actual === 'oscuro' || (actual === 'sistema' && sistemaPrefiereOscuro());
      const nuevo = actualOscuro ? 'claro' : 'oscuro';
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
