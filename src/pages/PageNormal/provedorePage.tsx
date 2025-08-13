import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  Snackbar,
  Alert,
  Switch,
  FormControlLabel,
} from "@mui/material";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../../api/AuthService";
interface ProveedorDTO {
  nombre: string;
  
  telefono: string;
  cbu: string;
  deuda: number;
  direccion: string;
  email: string;
  activo: boolean;
}

interface ProveedorResponse {
  id: number;
  nombre: string;
 
  telefono: string;
  cbu: string;
  deuda: number;
  direccion: string;
  email: string;
  activo: boolean;
}

const ProveedorPage = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [proveedores, setProveedores] = useState<ProveedorResponse[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nuevoProveedor, setNuevoProveedor] = useState<ProveedorDTO>({
    nombre: "",
    telefono: "",
    cbu: "",
    deuda: 0,
    direccion: "",
    email: "",
    activo: true,
  });
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState<"success" | "error">("success");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [loading, setLoading] = useState(false);
  //EDITAR PROVEDOR//
  const [editandoId, setEditandoId] = useState<number | null>(null);
const [proveedorEditado, setProveedorEditado] = useState<ProveedorDTO>({
  nombre: "",
  telefono: "",
  cbu: "",
  deuda: 0,
  direccion: "",
  email: "",
  activo: true,
});//
const handleEditarClick = (proveedor: ProveedorResponse) => {
  setEditandoId(proveedor.id);
  setProveedorEditado({
    nombre: proveedor.nombre,
    telefono: proveedor.telefono,
    cbu: proveedor.cbu,
    deuda: proveedor.deuda,
    direccion: proveedor.direccion,
    email: proveedor.email,
    activo: proveedor.activo,
  });
};

const handleCancelarEdicion = () => {
  setEditandoId(null);
  setProveedorEditado({
    nombre: "",
    telefono: "",
    cbu: "",
    deuda: 0,
    direccion: "",
    email: "",
    activo: true,
  });
};

const handleGuardarEdicion = async () => {
  if (!proveedorEditado.nombre.trim()) {
    setTipoMensaje("error");
    setMensaje("El nombre es obligatorio");
    setOpenSnackbar(true);
    return;
  }

  setLoading(true);
  try {
    await axios.put(
      `${API_BASE}/Proveedore/${editandoId}`,
      {
        nombre: proveedorEditado.nombre.trim(),
        telefono: proveedorEditado.telefono.trim(),
        cbu: proveedorEditado.cbu.trim(),
        deuda: proveedorEditado.deuda,
        direccion: proveedorEditado.direccion.trim(),
        email: proveedorEditado.email.trim(),
        activo: proveedorEditado.activo,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setTipoMensaje("success");
    setMensaje("Proveedor actualizado con éxito");
    setOpenSnackbar(true);
    setEditandoId(null);
    setProveedorEditado({
      nombre: "",
      telefono: "",
      cbu: "",
      deuda: 0,
      direccion: "",
      email: "",
      activo: true,
    });
    await obtenerProveedores();
  } catch (err) {
    console.error("Error al actualizar proveedor", err);
    setTipoMensaje("error");
    setMensaje("No se pudo actualizar el proveedor");
    setOpenSnackbar(true);
  } finally {
    setLoading(false);
  }
};

  const obtenerProveedores = async () => {
    try {
      const res = await axios.get<ProveedorResponse[]>(
        `${API_BASE}/Proveedore`, // validar con Swagger si es esta ruta
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const activos = res.data.filter((p) => p.activo);
      setProveedores(activos);
    } catch (err) {
      console.error("Error al obtener proveedores", err);
      setTipoMensaje("error");
      setMensaje("No se pudieron cargar los proveedores");
      setOpenSnackbar(true);
    }
  };

  useEffect(() => {
    obtenerProveedores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCrearProveedor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoProveedor.nombre.trim()) {
      setTipoMensaje("error");
      setMensaje("El nombre es obligatorio");
      setOpenSnackbar(true);
      return;
    }
  
    const payload = {
      nombre: nuevoProveedor.nombre.trim(),
      telefono: nuevoProveedor.telefono.trim(),
      cbu: nuevoProveedor.cbu.trim(),
      deuda: nuevoProveedor.deuda,
      direccion: nuevoProveedor.direccion.trim(),
      email: nuevoProveedor.email.trim(),
      activo: nuevoProveedor.activo,
    };
  
    console.log("Payload que se enviará al backend:", payload);
  
    setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE}/Proveedore`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("Respuesta exitosa:", res.data);
        setTipoMensaje("success");
      setMensaje("Proveedor creado con éxito");
      setOpenSnackbar(true);
      setNuevoProveedor({
        nombre: "",
        telefono: "",
        cbu: "",
        deuda: 0,
        direccion: "",
        email: "",
        activo: true,
      });
      setMostrarFormulario(false);
      await obtenerProveedores();
    } catch (err) {
      console.error("Error al crear proveedor", err);
      setTipoMensaje("error");
      setMensaje("No se pudo crear el proveedor");
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Gestión de Proveedores
      </Typography>

      <Box mb={2}>
        <Button
          variant="contained"
          onClick={() => setMostrarFormulario((prev) => !prev)}
        >
          {mostrarFormulario ? "Ocultar formulario" : "Nuevo proveedor"}
        </Button>
      </Box>

      {mostrarFormulario && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <form onSubmit={handleCrearProveedor}>
            <Box
              display="grid"
              gap={2}
              gridTemplateColumns="repeat(auto-fit,minmax(240px,1fr))"
            >
              <TextField
                label="Nombre"
                value={nuevoProveedor.nombre}
                onChange={(e) =>
                  setNuevoProveedor((p) => ({ ...p, nombre: e.target.value }))
                }
                required
              />
    
              <TextField
                label="Teléfono"
                value={nuevoProveedor.telefono}
                onChange={(e) =>
                  setNuevoProveedor((p) => ({ ...p, telefono: e.target.value }))
                }
              />
              <TextField
                label="CBU"
                value={nuevoProveedor.cbu}
                onChange={(e) =>
                  setNuevoProveedor((p) => ({ ...p, cbu: e.target.value }))
                }
              />
              <TextField
                label="Deuda"
                type="number"
                value={nuevoProveedor.deuda}
                onChange={(e) =>
                  setNuevoProveedor((p) => ({
                    ...p,
                    deuda: parseFloat(e.target.value) || 0,
                  }))
                }
              />
              <TextField
                label="Dirección"
                value={nuevoProveedor.direccion}
                onChange={(e) =>
                  setNuevoProveedor((p) => ({ ...p, direccion: e.target.value }))
                }
              />
              <TextField
                label="Email"
               
                value={nuevoProveedor.email}
                onChange={(e) =>
                  setNuevoProveedor((p) => ({ ...p, email: e.target.value }))
                }
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={nuevoProveedor.activo}
                    onChange={(e) =>
                      setNuevoProveedor((p) => ({ ...p, activo: e.target.checked }))
                    }
                  />
                }
                label="Activo"
              />
            </Box>
            <Box mt={2}>
              <Button type="submit" variant="contained" disabled={loading}>
                {loading ? "Creando..." : "Crear proveedor"}
              </Button>
            </Box>
          </form>
        </Paper>
      )}

      <Typography variant="h6" gutterBottom>
        Proveedores activos
      </Typography>
      <TableContainer component={Paper}>
        <Table size="small" aria-label="tabla de proveedores">
          <TableHead>
          <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>
              <TableCell>Nombre</TableCell>
              <TableCell>Teléfono</TableCell>
              <TableCell>CBU</TableCell>
              <TableCell>Deuda</TableCell>
              <TableCell>Dirección</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Activo</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
  {proveedores.length === 0 ? (
    <TableRow>
      <TableCell colSpan={8} align="center">
        No hay proveedores activos
      </TableCell>
    </TableRow>
  ) : (
    proveedores.map((p) => (
      <TableRow key={p.id}>
        <TableCell>
          {editandoId === p.id ? (
            <TextField
              value={proveedorEditado.nombre}
              onChange={(e) =>
                setProveedorEditado((prev) => ({
                  ...prev,
                  nombre: e.target.value,
                }))
              }
              size="small"
              autoFocus
            />
          ) : (
            p.nombre
          )}
        </TableCell>

        <TableCell>
          {editandoId === p.id ? (
            <TextField
              value={proveedorEditado.telefono}
              onChange={(e) =>
                setProveedorEditado((prev) => ({
                  ...prev,
                  telefono: e.target.value,
                }))
              }
              size="small"
            />
          ) : (
            p.telefono
          )}
        </TableCell>

        <TableCell>
          {editandoId === p.id ? (
            <TextField
              value={proveedorEditado.cbu}
              onChange={(e) =>
                setProveedorEditado((prev) => ({
                  ...prev,
                  cbu: e.target.value,
                }))
              }
              size="small"
            />
          ) : (
            p.cbu
          )}
        </TableCell>

        <TableCell>
          {editandoId === p.id ? (
            <TextField
              type="number"
              value={proveedorEditado.deuda}
              onChange={(e) =>
                setProveedorEditado((prev) => ({
                  ...prev,
                  deuda: parseFloat(e.target.value) || 0,
                }))
              }
              size="small"
            />
          ) : (
            p.deuda
          )}
        </TableCell>

        <TableCell>
          {editandoId === p.id ? (
            <TextField
              value={proveedorEditado.direccion}
              onChange={(e) =>
                setProveedorEditado((prev) => ({
                  ...prev,
                  direccion: e.target.value,
                }))
              }
              size="small"
            />
          ) : (
            p.direccion
          )}
        </TableCell>

        <TableCell>
          {editandoId === p.id ? (
            <TextField
              value={proveedorEditado.email}
              onChange={(e) =>
                setProveedorEditado((prev) => ({
                  ...prev,
                  email: e.target.value,
                }))
              }
              size="small"
            />
          ) : (
            p.email
          )}
        </TableCell>

        <TableCell>
          {editandoId === p.id ? (
            <FormControlLabel
              control={
                <Switch
                  checked={proveedorEditado.activo}
                  onChange={(e) =>
                    setProveedorEditado((prev) => ({
                      ...prev,
                      activo: e.target.checked,
                    }))
                  }
                />
              }
              label={proveedorEditado.activo ? "Sí" : "No"}
            />
          ) : p.activo ? (
            "Sí"
          ) : (
            "No"
          )}
        </TableCell>

        <TableCell>
          {editandoId === p.id ? (
            <>
              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleGuardarEdicion}
                disabled={loading}
                sx={{ mr: 1 }}
              >
                Guardar
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                onClick={handleCancelarEdicion}
                disabled={loading}
              >
                Cancelar
              </Button>
            </>
          ) : (
            <Button
              variant="outlined"
              size="small"
              onClick={() => handleEditarClick(p)}
            >
              Editar
            </Button>
          )}
        </TableCell>
      </TableRow>
    ))
  )}
</TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={openSnackbar}
        autoHideDuration={4000}
        onClose={() => setOpenSnackbar(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setOpenSnackbar(false)}
          severity={tipoMensaje}
          variant="filled"
        >
          {mensaje}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProveedorPage;