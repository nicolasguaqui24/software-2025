import React from 'react';
import { useState } from "react";
import type { RegisterRequest } from "../api/AuthService";
import { register } from "../api/AuthService";
import { Container, Typography, Box, TextField, Button, Alert } from '@mui/material';
import { useNavigate } from "react-router-dom";

const Register = () => {
    const navigate = useNavigate();

    // Solo los campos que espera la interfaz RegisterRequest
    const [form, setForm] = useState<RegisterRequest>({
        Nombre: "",
        Usuario: "",   // El "usuario" es el nombre de usuario o email
        Password: "",
        Rol: "BILLETERA"  // Lo asignamos fijo aquí
    });

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await register(form);
            setMensaje("✅ Usuario creado correctamente");
            setError(false);
            setTimeout(() => navigate("/login"), 1500);
        } catch (err: any) {
            const msg = err.message || "Error al registrar";
            setMensaje(`❌ ${msg}`);
            setError(true);
        }
    };

    return (
        <Container maxWidth="sm">
            <Typography variant="h4" gutterBottom textAlign="center">Crear Usuario</Typography>
            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

                <TextField 
                    label="Nombre" 
                    name="Nombre" 
                    value={form.Nombre} 
                    onChange={handleChange} 
                    required 
                />

                <TextField 
                    label="Usuario" 
                    name="Usuario" 
                    value={form.Usuario} 
                    onChange={handleChange} 
                    required 
                />

                <TextField 
                    label="Contraseña" 
                    name="Password" 
                    type="password" 
                    value={form.Password} 
                    onChange={handleChange} 
                    required 
                />
                <TextField 
                    label="Rol" 
                    name="Rol" 
                    type="Rol" 
                    value={form.Rol} 
                    onChange={handleChange} 
                    required 
                />

                {/* No mostramos campo para Rol porque siempre será "BILLETERA" */}

                <Button variant="contained" type="submit" size="large">Registrarse</Button>

                {mensaje && (
                    <Alert severity={error ? "error" : "success"} sx={{ mt: 2 }}>
                        {mensaje}
                    </Alert>
                )}
            </Box>
        </Container>
    );
};

export default Register;