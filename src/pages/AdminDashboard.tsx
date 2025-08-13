import React, { useEffect, useState } from "react";
import { useAuth } from '../context/AuthContext';  // <-- Importar el hook
import { API_BASE } from "../api/AuthService"; // <-- Importar la constante API_BASE

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  Typography,
  TableRow,
  Paper,
  Switch,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";

type UsuarioDTO = {
  id: number;
  nombre: string;
  usuario: string;
  rol: string;
  activo: boolean;
    };

    const AdminDashboard = () => {
    const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const { token } = useAuth();   // <-- Obtener token desde contexto
    // Función para cargar usuarios

    
    const fetchUsuarios = async () => {
        if (!token) {
            console.log("No hay token, no se hace la petición");
            return;
          }

        setLoading(true);
       
        try {
        const res = await fetch(`${API_BASE}/Usuario`, {
            headers: {
                Authorization: `Bearer ${token}`, 
            },
        });
        
        if (!res.ok) throw new Error("No puede ingresar a esta pagina.");
        const data: UsuarioDTO[] = await res.json();
        setUsuarios(data);
        } catch (err) {
        setError((err as Error).message);
        } finally {
        setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
          fetchUsuarios();
        } else {
          console.log("⛔ Token aún no disponible.");
        }
      }, [token]);

  // Cambiar estado activo
  const handleToggleActivo = async (id: number, nuevoEstado: boolean) => {
    try {
      const res = await fetch(`${API_BASE}/Usuario/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ activo: nuevoEstado }),
      });

      if (!res.ok) throw new Error("Error al actualizar estado");

      // Actualizar en el estado local sin recargar todo
      setUsuarios((prev) =>
        prev.map((u) => (u.id === id ? { ...u, activo: nuevoEstado } : u))
      );

      setSnackbarOpen(true);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (loading) return <CircularProgress />;

  if (error)
    return (
      <div style={{ color: "red" }}>
        <strong>Error:</strong> {error}
      </div>
    );

  return (
    <>
      <Typography variant="h4" gutterBottom>Panel usuarios</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>Usuario</TableCell>
              <TableCell>Rol</TableCell>
              <TableCell>Activo</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {usuarios.map(({ id, nombre, usuario, rol, activo }) => (
              <TableRow key={id}>
                <TableCell>{id}</TableCell>
                <TableCell>{nombre}</TableCell>
                <TableCell>{usuario}</TableCell>
                <TableCell>{rol}</TableCell>
                <TableCell>
                  <Switch
                    checked={activo}
                    onChange={(e) => handleToggleActivo(id, e.target.checked)}
                    color="primary"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="success"
          sx={{ width: "100%" }}
        >
          Estado actualizado correctamente
        </Alert>
      </Snackbar>
    </>
  );
};

export default AdminDashboard;