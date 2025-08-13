import React from 'react';
import {
    createContext,
    useContext,
    useState,
    useEffect,
  } from "react";
  import type { ReactNode } from 'react';
  
  // INTERFACES
  interface Usuario {
    id: number;
    nombre: string;
    usuario: string;
    password: string;
    rol: string;
    
  }
  
  interface AuthContextType {
    isAuthenticated: boolean;
    token: string | null;
    rol: string | null;
    user: Usuario | null;

    login: (token: string, rol: string, user: Usuario) => void;
    logout: () => void;
  }
  
  // CONTEXTO
  export const AuthContext = createContext<AuthContextType | undefined>(undefined);
  
  // PROVIDER
  export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [token, setToken] = useState<string | null>(() =>
      sessionStorage.getItem("token")
    );
    const [rol, setRol] = useState<string | null>(() =>
      sessionStorage.getItem("rol")
    );
    const [user, setUser] = useState<Usuario | null>(() => {
      const json = sessionStorage.getItem("user");
      return json ? JSON.parse(json) : null;
    });
  
    const isAuthenticated = !!token;
  
    // Guardar sesión
    const login = (token: string, rol: string, user: Usuario) => {
      console.log("Guardando en contexto:", { token, rol, user }); // <--- LOG
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("rol", rol);
      sessionStorage.setItem("user", JSON.stringify(user));
     
      setToken(token);
      setRol(rol);
      setUser(user);
      
    };
  
    // Limpiar sesión
    const logout = () => {
      sessionStorage.clear();
      setToken(null);
      setRol(null);
      setUser(null);
    };
  
    // Verificar si ya hay sesión iniciada (opcional si usás default en useState)
    useEffect(() => {
      const storedToken = sessionStorage.getItem("token");
      const storedRol = sessionStorage.getItem("rol");
      const storedUser = sessionStorage.getItem("user");
  
      if (storedToken && storedRol && storedUser) {
        setToken(storedToken);
        setRol(storedRol);
        setUser(JSON.parse(storedUser));
      }
    }, []);
  
    return (
      <AuthContext.Provider
        value={{ isAuthenticated, token, rol, user, login, logout }}
      >
        {children}
      </AuthContext.Provider>
    );
  };
  
  // CUSTOM HOOK
  export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
      throw new Error("useAuth debe usarse dentro de un AuthProvider");
    }
    return context;
  };