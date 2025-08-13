import React, { useEffect, useState } from "react";
import {
  TextField,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Typography,
  Box,
  Paper,
  Snackbar,
  Alert,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../../api/AuthService";
import { useNotification } from "../Actions/notificacion";

interface Categoria {
  id: number;
  nombre: string;
}
interface Proveedor {
  id: number;
  nombre: string;
}
interface ProductoDTO {
  id: number;
  nombre: string;
  descripcion?: string;
  precio_costo: number;
  margen_porcentaje?: number;
  stock: number;
  stockMinimo?: number;
  codigoBarra?: string;
  estado?: boolean;
  id_categoria?: number;
  id_proveedor?: number;
}

const ProductoPage = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState<string>("0");
  const [stock, setStock] = useState<string>("0");
  const [stockMinimo, setStockMinimo] = useState<string>("0");
  const [codigoBarra, setCodigoBarra] = useState("");
  const [estado, setEstado] = useState(true);
  const [idCategoria, setIdCategoria] = useState<number | "">("");
  const [idProveedor, setIdProveedor] = useState<number | "">("");
  const [margenPorcentaje, setMargenPorcentaje] = useState<string>("0");
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [ultimosProductos, setUltimosProductos] = useState<ProductoDTO[]>([]);
  const [mensaje, setMensaje] = useState("");
  const [open, setOpen] = useState(false);
  const {showMessage} = useNotification();

  

  const fetchCategorias = async () => {
    try {
      const res = await axios.get(`${API_BASE}/Categoria`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategorias(res.data);
    } catch (error) {
      console.error("Error al traer categorías", error);
    }
  };

  const fetchProveedores = async () => {
    try {
      const res = await axios.get(`${API_BASE}/Proveedore`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProveedores(res.data);
    } catch (error) {
      console.error("Error al traer proveedores", error);
    }
  };

  useEffect(() => {
    fetchCategorias();
    fetchProveedores();
  }, [token]);

  
    const fetchUltimosProductos = async () => {
      try {
        const res = await fetch(`${API_BASE}/Producto/ultimosProductos`);
        if (!res.ok) throw new Error("Error al obtener últimos productos");
        const data = await res.json();
        setUltimosProductos(data);
      } catch (error) {
        console.error("Error al obtener últimos productos", error);
      }
    };
    useEffect(() => {
    fetchUltimosProductos();
  }, []);

  const resetForm = () => {
    setNombre("");
    setDescripcion("");
    setPrecio("0");
    setStock("0");
    setStockMinimo("0");
    setCodigoBarra("");
    setEstado(true);
    setIdCategoria("");
    setIdProveedor("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nuevoProducto = {
      nombre,
      descripcion,
      precio_costo: precio.trim() === "" ? null : parseFloat(precio),
      margen_porcentaje: margenPorcentaje.trim() === "" ? 0 : parseFloat(margenPorcentaje),
      stock: stock.trim() === "" ? null : parseInt(stock),
      stock_minimo: stockMinimo.trim() === "" ? null : parseInt(stockMinimo),
      codigoBarra: codigoBarra ? parseInt(codigoBarra) : 0,
      estado,
      id_categoria: idCategoria === "" ? null : idCategoria,
      id_proveedor: idProveedor === "" ? null : idProveedor,
    };

    try {
      await axios.post(`${API_BASE}/Producto`, nuevoProducto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showMessage("Producto agregado con éxito", "success");
      setOpen(true);
      resetForm();
      fetchUltimosProductos(); 
    } catch (error: any) {
      console.error("Error al agregar producto", error);
  
      // Verificamos si el backend mandó un mensaje específico
      const msgFromBackend =
        error.response?.data?.mensaje || // si viene en data.mensaje
        error.response?.data?.Message || // o en data.Message (común en .NET)
        "Error al agregar producto"; // mensaje genérico si no viene nada
  
      setMensaje(msgFromBackend);
      setOpen(true);
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Paper sx={{ p: 3, maxWidth: 700, mx: "auto" }}>
        <Typography variant="h5" gutterBottom>
          Agregar Producto
        </Typography>

        <form onSubmit={handleSubmit}>
          {/* Primera fila: Nombre, Precio, Código de barra */}
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 2 }}>
            <TextField
              label="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              sx={{ flex: "1 1 250px" }}
              size="small"
            />
            <TextField
              label="Precio_costo"
              type="number"
              value={precio}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d*\.?\d*$/.test(val)) setPrecio(val);
              }}
              required
              sx={{ width: 120 }}
              size="small"
            />
            <TextField
  label="Margen (%)"
  type="number"
  value={margenPorcentaje}
  onChange={(e) => {
    const val = e.target.value;
    if (/^\d*\.?\d*$/.test(val)) setMargenPorcentaje(val);
  }}
  required
  sx={{ width: 120 }}
  size="small"
/>
            <TextField
              label="Código de barra"
              type="text"
              value={codigoBarra}
              onChange={(e) => {
                const val = e.target.value.replace(/[\n\r]/g, "");
                if (/^\d*$/.test(val)) setCodigoBarra(val);
              }}
              inputProps={{ maxLength: 13 }}
              sx={{ width: 120 }}
              size="small"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
            />
          </Box>

          {/* Segunda fila: Stock, Stock mínimo */}
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 2, alignItems: "center" }}>
            <TextField
              label="Stock"
              type="number"
              value={stock}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d*$/.test(val)) setStock(val);
              }}
              required
              sx={{ width: 120 }}
              size="small"
            />
            <TextField
              label="Stock mínimo"
              type="number"
              value={stockMinimo}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d*$/.test(val)) setStockMinimo(val);
              }}
              sx={{ width: 120 }}
              size="small"
            />
          </Box>

          {/* Tercera fila: Descripción */}
          <TextField
            label="Descripción"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            multiline
            rows={2}
            fullWidth
            sx={{ mb: 2 }}
            size="small"
          />

          {/* Cuarta fila: Categoría y Proveedor */}
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 3 }}>
            <FormControl fullWidth size="small" sx={{ flex: 1 }}>
              <InputLabel id="categoria-label">Categoría</InputLabel>
              <Select
                labelId="categoria-label"
                value={idCategoria}
                onChange={(e) => setIdCategoria(Number(e.target.value))}
                label="Categoría"
              >
                {categorias.map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small" sx={{ flex: 1 }}>
              <InputLabel id="proveedor-label">Proveedor</InputLabel>
              <Select
                labelId="proveedor-label"
                value={idProveedor}
                onChange={(e) => setIdProveedor(Number(e.target.value))}
                label="Proveedor"
              >
                {proveedores.map((prov) => (
                  <MenuItem key={prov.id} value={prov.id}>
                    {prov.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Botones */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button variant="contained" color="primary" type="submit" sx={{ flex: 1 }}>
              Guardar Producto
            </Button>
            <Button variant="contained" color="secondary" onClick={resetForm} sx={{ flex: 1 }}>
              Cancelar
            </Button>
          </Box>
        </form>
      </Paper>
      <Button variant="contained" sx={{ mt: 3, display: "block", mx: "auto" }} onClick={() => navigate("/modificar-producto")}>
  Editar un producto
</Button>
      {/* Tabla últimos productos */}
      <TableContainer component={Paper} sx={{ mt: 2, maxWidth: 700, mx: "auto" }}>
        <Table size="small">
          <TableHead>
            <TableRow style={{ backgroundColor: "lightblue", border: "1px solid black" }}>
              <TableCell>Nombre</TableCell>
              <TableCell>Descripción</TableCell>
              <TableCell align="right">Precio</TableCell>
              <TableCell align="right">Stock</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ultimosProductos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No hay productos recientes.
                </TableCell>
              </TableRow>
            ) : (
              ultimosProductos.map((producto) => (
                <TableRow key={producto.id}>
                  <TableCell>{producto.nombre}</TableCell>
                  
                  <TableCell>{producto.descripcion || "-"}</TableCell>
                  <TableCell align="right">
  ${ (producto.precio_costo * (1 + (producto.margen_porcentaje ?? 0) / 100)).toFixed(2) }
</TableCell>
                  <TableCell align="right">{producto.stock}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar open={open} autoHideDuration={4000} onClose={() => setOpen(false)}>
        <Alert severity="info" onClose={() => setOpen(false)}>
          {mensaje}
        </Alert>
      </Snackbar>

      <Button
        variant="outlined"
        sx={{ mt: 3, display: "block", mx: "auto" }}
        onClick={() => navigate("/dashboard")}
      >
        Volver al Dashboard
      </Button>
    </Box>
  );
};

export default ProductoPage;