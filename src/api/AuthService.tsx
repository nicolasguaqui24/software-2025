const BASE_URL = "http://localhost:5187/api/Auth";
const MOVIMIENTOS_URL = "http://localhost:7153/api/Movimientos";
const REGISTER_URL = "http://localhost:5187/api/Auth/register";
const LOGIN_URL = `${BASE_URL}/login`;

const PERFIL_URL = "http://localhost:7153/api/Usuarios"
const Base_URL1 = "http://localhost:7153/api/Usuarios";       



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
// NUEVO: DTO para movimientos por rango


// parseo de JSON para sacar un mensaje claro
const checkResponse = async (res: Response) => {
    if (!res.ok) {
        let errorMessage = 'Error en la solicitud';
        try {
            const data = await res.json();
            if (data.message) errorMessage = data.message;
            else errorMessage = JSON.stringify(data);
        } catch {
            errorMessage = await res.text();    
        }
        throw new Error(errorMessage);
    }
    return res.json();
};

export const register = async (data: RegisterRequest) => {
    const res = await fetch(`${REGISTER_URL}`, {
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
    const res = await fetch(`${Base_URL1}/perfil`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    }); 
    if (!res.ok) {
        throw new Error('Error al obtener perfil');
    }
    const data = await res.json();
    console.log("Perfil recibido del backend:", data);
    return data; // devuelve { nombre, nro_cuenta, saldo, cbu }
};

export const updatePerfil = async (token: string, updateData: any) => {
    try {
        const response = await fetch(`${PERFIL_URL}/basic-profile`, {  // <== aqu�
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(updateData),
        });

        if (response.status === 204) {
            return true;
        } else {
            console.error("Error al actualizar perfil:", await response.text());
            return false;
        }
    } catch (error) {
        console.error("Error en updatePerfil:", error);
        return false;
    }

};

