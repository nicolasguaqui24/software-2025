import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Button,
  Box,
  TextField,
  FormControl,
  InputLabel,
    Select,
    MenuItem,

} from "@mui/material";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { API_BASE } from "../../api/AuthService";

interface MovimientoInterno {
  id: number;
  cantidad: number;
  fecha: string;
  nombreUsuario: string;
  nombreProducto: string;
  categoria: string;
  proveedor: string;
  motivo: string;
  observaciones?: string;
}

interface Producto {
  id: number;
  nombre: string;
}

const MovimientoInterno: React.FC = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [movimientos, setMovimientos] = useState<MovimientoInterno[]>([]);
  const [codigoBarra, setCodigoBarra] = useState("");
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);
  const [motivo, setMotivo] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [observaciones, setObservaciones] = useState("");
  const motivosValidos = ["Consumo", "Rotura"];

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    cargarMovimientos();
  }, [token, navigate]);

  const cargarMovimientos = async () => {
    try {
      const res = await fetch(`${API_BASE}/MovimientoInterno`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Error al obtener movimientos");
      const data = await res.json();
      setMovimientos(data);
    } catch (error) {
      console.error("Error al cargar movimientos internos:", error);
      setMovimientos([]);
    }
  };

  // Buscar producto por código de barras
  const buscarProductoPorCodigo = async (codigo: string) => {
    if (!codigo) {
      setProductoSeleccionado(null);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/Producto/barra/${codigo}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        setProductoSeleccionado(null);
        return;
      }
      const prod = await res.json();
      setProductoSeleccionado(prod);
    } catch {
      setProductoSeleccionado(null);
    }
  };

  // Maneja cambio en input código barras
  const handleCodigoBarraChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.trim();
    setCodigoBarra(val);
    if (val.length >= 3) {
      buscarProductoPorCodigo(val);
    } else {
      setProductoSeleccionado(null);
    }
  };

  // Crear nuevo movimiento interno
  const handleCrearMovimiento = async () => {
    if (!productoSeleccionado) {
      alert("Debe ingresar un código de barras válido para seleccionar un producto.");
      return;
    }
    if (!motivo.trim()) {
      alert("Debe ingresar un motivo.");
      return;
    }
    if (cantidad <= 0) {
      alert("La cantidad debe ser mayor que cero.");
      return;
    }

    const payload = {
      motivo,
      observaciones: observaciones.trim() || null,
      cantidad,
      id_usuario: user!.id,
      id_producto: productoSeleccionado.id,
    };

    try {
      const res = await fetch(`${API_BASE}/MovimientoInterno`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.mensaje || "Error al crear movimiento");
        return;
      }
      alert("Movimiento interno creado correctamente");
      setCodigoBarra("");
      setProductoSeleccionado(null);
      setMotivo("");
      setCantidad(1);
      setObservaciones("");
      cargarMovimientos();
    } catch (error) {
      alert("Error inesperado al crear movimiento");
      console.error(error);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Movimientos Internos
      </Typography>

      {/* Formulario creación */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h6" mb={2}>
          Nuevo Movimiento Interno
        </Typography>

        <TextField
          label="Código de Barras"
          value={codigoBarra}
          onChange={handleCodigoBarraChange}
          fullWidth
          margin="normal"
        />
        {productoSeleccionado ? (
          <Typography>Producto: {productoSeleccionado.nombre}</Typography>
        ) : (
          codigoBarra.length > 0 && (
            <Typography color="error">Producto no encontrado</Typography>
          )
        )}

<FormControl fullWidth margin="normal">
    <InputLabel id="motivo-label">Motivo</InputLabel>
    <Select
      labelId="motivo-label"
      value={motivo}
      label="Motivo"
      onChange={(e) => setMotivo(e.target.value)}
    >
      {motivosValidos.map((m) => (
        <MenuItem key={m} value={m}>
          {m}
        </MenuItem>
      ))}
    </Select>
  </FormControl>

        <TextField
          label="Cantidad"
          type="number"
          value={cantidad}
          onChange={(e) => setCantidad(Number(e.target.value))}
          fullWidth
          margin="normal"
          inputProps={{ min: 1 }}
        />



        <Box mt={2}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleCrearMovimiento}
            disabled={!productoSeleccionado || !motivo || cantidad <= 0}
          >
            Crear Movimiento
          </Button>
        </Box>
      </Paper>

      {/* Tabla movimientos */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow style={{ backgroundColor: "lightblue" }}>
              <TableCell>Producto</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell>Proveedor</TableCell>
              <TableCell>Usuario</TableCell>
              <TableCell>Motivo</TableCell>
              <TableCell>Cantidad</TableCell>
              <TableCell>Fecha</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {movimientos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No hay movimientos registrados.
                </TableCell>
              </TableRow>
            ) : (
              movimientos.map((mov) => (
                <TableRow key={mov.id}>
                  <TableCell>{mov.nombreProducto}</TableCell>
                  <TableCell>{mov.categoria}</TableCell>
                  <TableCell>{mov.proveedor}</TableCell>
                  <TableCell>{mov.nombreUsuario}</TableCell>
                  <TableCell>{mov.motivo}</TableCell>
                  <TableCell>{mov.cantidad}</TableCell>
                  <TableCell>
                    {format(new Date(mov.fecha), "dd/MM/yyyy HH:mm")}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box textAlign="right" mt={3}>
        <Button
          variant="outlined"
          onClick={() => navigate("/dashboard")}
          sx={{
            color: "#0077b6",
            borderColor: "#add8e6",
            "&:hover": {
              backgroundColor: "#add8e6",
              color: "white",
              borderColor: "#add8e6",
            },
          }}
        >
          Volver al Dashboard
        </Button>
      </Box>
    </Container>
  );
};

export default MovimientoInterno;