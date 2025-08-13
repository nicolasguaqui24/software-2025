//const host = window.location.hostname; // toma la IP o localhost de donde está el navegador

export const API_BASE = import.meta.env.VITE_BACKEND_URL || "http://localhost:5187/api";

const AUTH_BASE = `${API_BASE}/Auth`;
const REGISTER_URL = `${AUTH_BASE}/register`;
const LOGIN_URL = `${AUTH_BASE}/login`;
const USUARIOS_URL = API_BASE.replace('/api', '') + ":7153/api/Usuarios"; // si es necesario, ajusta esto

export interface RegisterRequest {
    Nombre: string;
    Usuario: string;
    Password: string;
    Rol: string;
}

export interface LoginDTO {
    Usuario: string;
    Password: string;
}


const checkResponse = async (res: Response) => {
    if (!res.ok) {
        let errorMessage = 'Error en la solicitud';
        try {
            const data = await res.json();
            if (data.mensaje) errorMessage = data.mensaje; 
            else errorMessage = JSON.stringify(data);
        } catch {
            errorMessage = await res.text();    
        }
        throw new Error(errorMessage);
    }
    return res.json();
};

export const register = async (data: RegisterRequest) => {
    const res = await fetch(REGISTER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    return checkResponse(res);
};

export const login = async (data: LoginDTO) => {
    const res = await fetch(LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    return checkResponse(res);
    
};
export const getPerfil = async (token: string) => {
    const response = await fetch(`${API_BASE}/Usuario`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) throw new Error("Error al obtener perfil");
    return response.json();
  };