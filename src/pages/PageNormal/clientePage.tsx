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
    Alert
  } from "@mui/material";
  import Grid from '@mui/material/Grid';

  import axios from "axios";
  import { useAuth } from "../../context/AuthContext";
  import { useNavigate } from "react-router-dom";
  import { API_BASE } from "../../api/AuthService";

  interface ClienteCreateDTO {
    nombre: string;
    telefono: string;
    email: string;
    direccion: string;
    observaciones?: string;
    tipoCliente?: string;
    deuda?: number;
    activo?: boolean;
  }

  const ClientePage = () => {
    const { token, rol} = useAuth();
    const [clientes, setClientes] = useState<any[]>([]);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const navigate = useNavigate();
    const [tipoMensaje, setTipoMensaje] = useState<"success" | "error">("success");
    const puedeCrearCliente = rol=== "ADMIN";
    const [nuevoCliente, setNuevoCliente] = useState<ClienteCreateDTO>({
      nombre: "",
      observaciones: "",
      telefono: "",
      email: "",
      direccion: "",
      tipoCliente: "",
      activo: true,
    });

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState(false);

    const obtenerClientes = async () => {
      try {
        const res = await axios.get(`${API_BASE}/Clientes`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setClientes(res.data);
      } catch (err) {
        console.error("Error al obtener clientes", err);
      }
    };

    const manejarCambio = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setNuevoCliente((prev) => ({
        ...prev,
        [name]: value,
      }));
    };

    const manejarSubmit = async () => {
      console.log(token);
      try {
        await axios.post(`${API_BASE}/Clientes`, nuevoCliente, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMensaje("Cliente agregado correctamente");
        obtenerClientes();
        setNuevoCliente({
          nombre: "",
          observaciones: "",
          telefono: "",
          email: "",
          direccion: "",
         
          tipoCliente: "",
          activo: true,
        });
        setMostrarFormulario(false);
      } catch (err) {
        
        if (err.response && err.response.status === 403) {
          setMensaje("No tiene permisos para crear un cliente.");
        } else {
          setMensaje("Error al registrar cliente. Intente nuevamente.");
        }
        
      }
    };

    useEffect(() => {
      obtenerClientes();
    }, []);

    
      return (
        <Box p={3} sx={{
          maxWidth: "900px",
          marginLeft: "10px", // ejemplo si tu sidebar mide 250px
          padding: 1,
        }}
      >
          <Typography variant="h4" gutterBottom>
            Clientes
          </Typography>
    
          {puedeCrearCliente && (
  <Button
    variant="contained"
    onClick={() => setMostrarFormulario(!mostrarFormulario)}
    sx={{ mb: 3, minWidth: 140 }}
  >
    {mostrarFormulario ? "Cancelar" : "Agregar Cliente"}
  </Button>
)}
    
          {mostrarFormulario && (
            <Paper
              elevation={2}
              sx={{
                p: 3,
                mb: 4,
                backgroundColor: "#fdfdfd",
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" gutterBottom>
                Nuevo Cliente
              </Typography>
    
              <Grid container spacing={2} display="grid" sx={{ gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                <Grid>
                  <TextField
                    name="nombre"
                    label="Nombre"
                    value={nuevoCliente.nombre}
                    onChange={manejarCambio}
                    fullWidth
                    required
                  />
                </Grid>
                <Grid>
                  <TextField
                    name="observaciones"
                    label="Apellido"
                    value={nuevoCliente.observaciones}
                    onChange={manejarCambio}
                    fullWidth
                    required
                  />
                </Grid>
                <Grid>
                  <TextField
                    name="telefono"
                    label="Teléfono"
                    value={nuevoCliente.telefono}
                    onChange={manejarCambio}
                    fullWidth
                    required
                  />
                </Grid>
                <Grid>
                  <TextField
                    name="email"
                    label="Correo"
                    value={nuevoCliente.email}
                    onChange={manejarCambio}
                    fullWidth
                    type="email"
                    required
                  />
                </Grid>
                <Grid>
                  <TextField
                    name="direccion"
                    label="Dirección"
                    value={nuevoCliente.direccion}
                    onChange={manejarCambio}
                    fullWidth
                    required
                  />
                </Grid>
               
                <Grid>
                  <TextField
                    name="tipoCliente"
                    label="Tipo de Cliente"
                    value={nuevoCliente.tipoCliente}
                    onChange={manejarCambio}
                    fullWidth
                  />
                </Grid>
                <Grid
    display="flex"
    justifyContent="flex-end"
    sx={{ gridColumn: "span 2", width: "100%" }}
  >
    <Button variant="contained" onClick={manejarSubmit} size="small">
      Guardar Cliente
    </Button>
  </Grid>
              </Grid>
            </Paper>
          )}
    
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
              <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Apellido</TableCell>
                  <TableCell>Teléfono</TableCell>
                  <TableCell>Correo</TableCell>
                  <TableCell>Dirección</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clientes.map((cliente) => (
                  <TableRow key={cliente.id ?? cliente.nro_cliente}>
                    <TableCell>{cliente.nombre}</TableCell>
                    <TableCell>{cliente.observaciones}</TableCell>
                    <TableCell>{cliente.telefono}</TableCell>
                    <TableCell>{cliente.email ?? cliente.mail}</TableCell>
                    <TableCell>{cliente.direccion}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
    
          <Snackbar
            open={!!mensaje}
            autoHideDuration={4000}
            onClose={() => setMensaje("")}
          >
            <Alert
              severity={tipoMensaje}
              onClose={() => setMensaje("")}
              sx={{ width: "100%" }}
            >
              {mensaje}
            </Alert>
          </Snackbar>
    
         
        </Box>
      );
    };
    

  export default ClientePage;