import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const guardado = localStorage.getItem('user');
    if (!guardado) return null;
    try {
      return JSON.parse(guardado);
    } catch {
      return null;
    }
  });

  const login = useCallback(async (email, password) => {
    const respuesta = await axios.post(`${API_URL}/clientes/v1/auth/login`, {
      email,
      password,
    });
    const { cliente, accessToken } = respuesta.data;
    localStorage.setItem('token', accessToken);
    localStorage.setItem('user', JSON.stringify(cliente));
    setUser(cliente);
    return cliente;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return contexto;
}
