'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface User {
   email: string,
   nombre: string

}
interface UserContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/me');
        
        // Verificar si la respuesta es válida
        if (!res.ok) {
          console.error('Error en /api/me:', res.status, res.statusText);
          setUser(null);
          setLoading(false);
          return;
        }

        const data = await res.json();
        
        // Verificar que la respuesta sea JSON válido
        if (data && typeof data === 'object' && 'user' in data) {
          if (data.user) {
            setUser(data.user);
          } else {
            setUser(null);
          }
        } else {
          console.error('Respuesta inválida de /api/me:', data);
          setUser(null);
        }
      } catch (err) {
        console.error('Error verificando sesión:', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    checkSession();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, contrasena: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error en login');
      
      setUser({ email,nombre:data.nombre });
      router.push('/dashboard');
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Llamar a la API de logout para limpiar la cookie
      await fetch('/api/logout', { method: 'POST' });
    } catch (error) {
      console.error('Error llamando a logout API:', error);
    } finally {
      // Limpiar el estado local independientemente del resultado de la API
      setUser(null);
      router.push('/login');
    }
  };

  return (
    <UserContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser debe usarse dentro de UserProvider');
  return context;
};
