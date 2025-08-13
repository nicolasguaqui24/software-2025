    import React, { useState, useEffect } from "react";
    import { Container, Typography, TextField, Button, Alert, Box } from "@mui/material";
    import { useNavigate, Link } from "react-router-dom";
    import { login as apiLogin } from '../api/AuthService';
    import { useAuth } from '../context/AuthContext';
    import EmailIcon from '@mui/icons-material/Email';
    import LockIcon from '@mui/icons-material/Lock';
    import InputAdornment from '@mui/material/InputAdornment';



    const Login = () => {
        const navigate = useNavigate();
        const { login, isAuthenticated, rol } = useAuth();
        const [form, setForm] = useState({ usuario: "", password: "" });
        const [mensaje, setMensaje] = useState(""); 
        const [error, setError] = useState(false);
        const [loading, setLoading] = useState(false);
        

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            setForm({ ...form, [e.target.name]: e.target.value });
        };

          // Aquí el efecto que redirige cuando ya hay sesión
  useEffect(() => {
    if (isAuthenticated) {
      // Normalizar rol para evitar problemas con mayúsculas
      const normalizedRol = (rol || "").toUpperCase();
      if (normalizedRol === "ADMIN") {
        navigate("/panel");
      } else {
        navigate("/dashboard");
      }
    }
  }, [isAuthenticated, rol, navigate]);
        const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();
            setLoading(true);
            setMensaje(""); // reset
            try {
                const res = await apiLogin({ Usuario: form.usuario, Password: form.password });
                console.log("Respuesta login backend:", res);
                if (res.token) {
                    const rol = res.usuario?.rol || "";
                    console.log("Rol recibido:", rol);
                    login(res.token, rol, res.usuario);
                    console.log("Token guardado:", res.token);

                    setMensaje(`✅ ¡Bienvenido, ${res.usuario?.nombre || "usuario"}!`);
                    setError(false);
                   
                } else {
                    // No debería pasar si el backend responde correctamente
                    setMensaje("❌ Credenciales inválidas");
                    setError(true);
                }
            } catch (error: any) {
                console.error("Error en login:", error);
                if (error.status === 401) {
                    setMensaje("❌ Credenciales inválidas");
                } else if (error.message === "No se recibió respuesta del servidor") {
                    setMensaje("❌ No se pudo contactar al servidor. Revisá tu conexión.");
                } else {
                    setMensaje(`${error.serverMessage || error.message}`);
                }
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        
        return (
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                <Typography variant="h4" component="h1" sx={{ mb: 1, fontWeight: "bold", color: "#1976d2" }}>¡Bienvenidos!</Typography>
                <img src="/logoCent.png" alt="Logo" style={{ width: "160px" }} />

                <Container maxWidth="xs">
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
                        <TextField
                            name="usuario"
                            label="Usuario"
                            type="usuario"
                            value={form.usuario}
                            onChange={handleChange}
                            required
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <TextField
                            name="password"
                            label="Contraseña"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Button type="submit" variant="contained" fullWidth disabled={loading}>{loading ? "Ingresando..." : "Ingresar"} </Button>

                        <Typography variant="body2" textAlign="center">
                            ¿No tenés usuario?{" "}
                            <Link to="/register" style={{ color: "#3f51b5", fontWeight: "bold", textDecoration: "none" }}>
                                Crear usuario
                            </Link>
                        </Typography>

                        {mensaje && (
                            <Alert severity={error ? "error" : "success"}>
                                {mensaje}
                            </Alert>
                        )}
                    </Box>
                </Container>
            </Box>
        );
    };

    export default Login;