import React, { useEffect, useState } from "react";
import {
    Typography,
    Box,
    Button,
    CircularProgress,
    TextField,
    Alert,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { getPerfil, updatePerfil } from "../api/AuthService";

interface Usuario {
    id: number;
    nombre: string;
    usuario: string; 
    rol: string;
    activo: boolean;
}

const Profile: React.FC = () => {
    const { token, logout } = useAuth();
    const [usuario, setUsuario] = useState<Usuario | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editMode, setEditMode] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const [formData, setFormData] = useState<Usuario>({
        id: 0,
        nombre: "",
        usuario: "",
        rol: "",
        activo: false,
    });

    useEffect(() => {
        if (!token) {
            setError("No est�s autenticado");
            setLoading(false);
            return;
        }

        getPerfil(token)
            .then((data) => {
                const usuarioCompleto = {
                    id: data.id,
                    nombre: data.nombre,
                    usuario: data.usuario,
                    rol: data.rol,
                    activo: data.activo || false,
                   
                };
                setUsuario(usuarioCompleto);
                setFormData(usuarioCompleto);
                setLoading(false);
            })
            .catch(() => {
                setError("Error al cargar el perfil");
                setLoading(false);
            });
    }, [token]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSave = async () => {
        console.log("usuario en handleSave:", usuario);
        console.log("formData en handleSave:", formData);
        if (!token || !usuario || !usuario.id) {
            setError("Datos de usuario inv�lidos");
            return;
        }

        try {
            const success = await updatePerfil(token, {
                id: usuario.id,
                nombre: formData.nombre,
                usuario: formData.usuario,
                rol: formData.rol,
                activo: formData.activo,                
            });

            if (success) {
                setUsuario(formData);
                setEditMode(false);
                setSuccessMessage("Perfil actualizado correctamente");
                setError(null);
            } else {
                setError("No se pudo actualizar el perfil");
            }
        } catch (err) {
            setError("Error al actualizar el perfil");
        }
    };

    if (loading) return <CircularProgress />;
    if (error) return <Alert severity="error">{error}</Alert>;

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Perfil de Usuario
            </Typography>

            {successMessage && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {successMessage}
                </Alert>
            )}

            {usuario && (
                <>
                    {editMode ? (
                        <>
                            <TextField
                                fullWidth
                                margin="normal"
                                label="Nombre"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                            />
                            <TextField
                                fullWidth
                                margin="normal"
                                label="Usuario"
                                name="usuario"
                                value={formData.usuario}
                                onChange={handleChange}
                            />
                            <TextField
                                fullWidth
                                margin="normal"
                                label="Rol"
                                name="rol"
                                value={formData.rol}
                                onChange={handleChange}
                                disabled // Deshabilitado porque siempre será "BILLETERA"
                            />

                            <Button
                                variant="contained"
                                color="primary"
                                sx={{ mt: 2 }}
                                onClick={handleSave}
                            >
                                Guardar Cambios
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                sx={{ mt: 2, ml: 2 }}
                                onClick={() => setEditMode(false)}
                            >
                                Cancelar
                            </Button>
                        </>
                    ) : (
                        <>
                            <Typography variant="h6">Nombre: {usuario.nombre}</Typography>
                            <Typography variant="h6">Apellido: {usuario.usuario}</Typography>
                              
                            <Typography variant="body1">Rol: {usuario.rol}</Typography>
                            <Typography variant="body1">Telefono: {usuario.activo}</Typography>
                            
                                
                            <Button
                                variant="contained"
                                color="primary"
                                sx={{ mt: 3 }}
                                onClick={() => setEditMode(true)}
                            >
                                Editar Perfil
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                sx={{ mt: 2, ml: 2 }}
                                onClick={logout}
                            >
                                Cerrar Sesion
                            </Button>
                        </>
                    )}
                </>
            )}
        </Box>
    );
};

export default Profile;