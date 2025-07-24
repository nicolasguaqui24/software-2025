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
} from "@mui/material";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

const ClientePage = () => {
  const { token } = useAuth();
  const [clientes, setClientes] = useState<any[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nuevoCliente, setNuevoCliente] = useState({
    nombre: "",
    apellido: "",
    direccion: "",
    telefono: "",
    mail: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState(false);

  const obtenerClientes = async () => {
    try {
      const res = await axios.get("https://localhost:7019/api/Usuarios", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClientes(res.data);
    } catch (err) {
      console.error("Error al obtener clientes", err);
    }
  };

  const manejarCambio = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNuevoCliente({ ...nuevoCliente, [e.target.name]: e.target.value });
  };

  const manejarSubmit = async () => {
    try {
      await axios.post("https://localhost:7019/api/Usuarios/registro", nuevoCliente, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMensaje("Cliente agregado correctamente");
      obtenerClientes();
      setNuevoCliente({ nombre: "", apellido: "", direccion: "", telefono: "", mail: "" });
      setMostrarFormulario(false);
    } catch (err) {
      console.error("Error al registrar cliente", err);
      setError(true);
    }
  };

  useEffect(() => {
    obtenerClientes();
  }, []);

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Clientes
      </Typography>

      <Button
        variant="contained"
        onClick={() => setMostrarFormulario(!mostrarFormulario)}
        sx={{ mb: 2 }}
      >
        {mostrarFormulario ? "Cancelar" : "Agregar Cliente"}
      </Button>

      {mostrarFormulario && (
        <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Nuevo Cliente</Typography>
          <TextField
            name="nombre"
            label="Nombre"
            value={nuevoCliente.nombre}
            onChange={manejarCambio}
            fullWidth
            margin="normal"
          />
          <TextField
            name="apellido"
            label="Apellido"
            value={nuevoCliente.apellido}
            onChange={manejarCambio}
            fullWidth
            margin="normal"
          />
          <TextField
            name="direccion"
            label="Dirección"
            value={nuevoCliente.direccion}
            onChange={manejarCambio}
            fullWidth
            margin="normal"
          />
          <TextField
            name="telefono"
            label="Teléfono"
            value={nuevoCliente.telefono}
            onChange={manejarCambio}
            fullWidth
            margin="normal"
          />
          <TextField
            name="mail"
            label="Correo"
            value={nuevoCliente.mail}
            onChange={manejarCambio}
            fullWidth
            margin="normal"
          />
          <Button variant="contained" onClick={manejarSubmit}>
            Guardar Cliente
          </Button>
        </Paper>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nombre</TableCell>
              <TableCell>Apellido</TableCell>
              <TableCell>Dirección</TableCell>
              <TableCell>Teléfono</TableCell>
              <TableCell>Mail</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clientes.map((cliente) => (
              <TableRow key={cliente.nro_cliente}>
                <TableCell>{cliente.nombre}</TableCell>
                <TableCell>{cliente.apellido}</TableCell>
                <TableCell>{cliente.direccion}</TableCell>
                <TableCell>{cliente.telefono}</TableCell>
                <TableCell>{cliente.mail}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar open={!!mensaje} autoHideDuration={4000} onClose={() => setMensaje("")}>
        <Alert severity="success">{mensaje}</Alert>
      </Snackbar>

      <Snackbar open={error} autoHideDuration={4000} onClose={() => setError(false)}>
        <Alert severity="error">Ocurrió un error</Alert>
      </Snackbar>
    </Box>
  );
};

export default ClientePage;