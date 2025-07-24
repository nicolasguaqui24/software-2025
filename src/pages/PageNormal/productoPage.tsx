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
  Switch,
  FormControlLabel,
} from "@mui/material";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

const ProductoPage = () => {
  const { token } = useAuth();

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState(0);
  const [stock, setStock] = useState(0);
  const [stockMinimo, setStockMinimo] = useState(0);
  const [codigoBarra, setCodigoBarra] = useState("");
  const [estado, setEstado] = useState(true);
  const [idCategoria, setIdCategoria] = useState<number | "">("");
  const [idProveedor, setIdProveedor] = useState<number | "">("");

  // const [categorias, setCategorias] = useState<any[]>([]);
  // const [proveedores, setProveedores] = useState<any[]>([]);

  const [mensaje, setMensaje] = useState("");
  const [open, setOpen] = useState(false);

  // const fetchCategorias = async () => {
  //   try {
  //     const res = await axios.get("/api/Categorias", {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });
  //     setCategorias(res.data);
  //   } catch (error) {
  //     console.error("Error al traer categorías", error);
  //   }
  // };

  // const fetchProveedores = async () => {
  //   try {
  //     const res = await axios.get("/api/Proveedores", {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });
  //     setProveedores(res.data);
  //   } catch (error) {
  //     console.error("Error al traer proveedores", error);
  //   }
  // };

  // useEffect(() => {
  //   fetchCategorias();
  //   fetchProveedores();
  // }, []);

  const resetForm = () => {
    setNombre("");
    setDescripcion("");
    setPrecio(0);
    setStock(0);
    setStockMinimo(0);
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
      precio,
      stock,
      stock_minimo: stockMinimo,
      codigo_barra: codigoBarra,
      estado,
      id_categoria: idCategoria === "" ? null : idCategoria,
      id_proveedor: idProveedor === "" ? null : idProveedor,
    };

    try {
      await axios.post("/api/Productos", nuevoProducto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMensaje("Producto agregado con éxito");
      setOpen(true);
      resetForm();
    } catch (error) {
      console.error("Error al agregar producto", error);
      setMensaje("Error al agregar producto");
      setOpen(true);
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Paper sx={{ p: 4, maxWidth: 900, mx: "auto" }}>
        <Typography variant="h5" gutterBottom>
          Agregar Producto
        </Typography>

        <form onSubmit={handleSubmit}>
          {/* Primera fila: Nombre, Precio, Código de barra */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
              mb: 2,
            }}
          >
            <TextField
              label="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              sx={{ flex: "1 1 300px" }}
            />
            <TextField
              label="Precio"
              type="number"
              value={precio}
              onChange={(e) => setPrecio(parseFloat(e.target.value))}
              required
              sx={{ width: 150 }}
            />
          <TextField
  label="Código de barra"
  type="text"
  value={codigoBarra}
  onChange={(e) => {
    const val = e.target.value;
    if (/^\d*$/.test(val)) { // solo dígitos
      setCodigoBarra(val);
    }
  }}
  inputProps={{ maxLength: 13 }}
  sx={{ width: 150 }}
/>
          </Box>

          {/* Segunda fila: Stock, Stock mínimo, Estado */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
              alignItems: "center",
              mb: 2,
            }}
          >
            <TextField
              label="Stock"
              type="number"
              value={stock}
              onChange={(e) => setStock(parseInt(e.target.value))}
              required
              sx={{ width: 150 }}
            />
            <TextField
              label="Stock mínimo"
              type="number"
              value={stockMinimo}
              onChange={(e) => setStockMinimo(parseInt(e.target.value))}
              sx={{ width: 150 }}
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
          />

          {/* Cuarta fila: Categoría y Proveedor */}
          {/*
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
              mb: 3,
            }}
          >
            <FormControl sx={{ minWidth: 200, flex: "1 1 200px" }}>
              <InputLabel>Categoría</InputLabel>
              <Select
                value={idCategoria}
                onChange={(e) => setIdCategoria(e.target.value as number | "")}
                displayEmpty
              >
                <MenuItem value="">Sin categoría</MenuItem>
                {categorias.map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200, flex: "1 1 200px" }}>
              <InputLabel>Proveedor</InputLabel>
              <Select
                value={idProveedor}
                onChange={(e) => setIdProveedor(e.target.value as number | "")}
                displayEmpty
              >
                <MenuItem value="">Sin proveedor</MenuItem>
                {proveedores.map((prov) => (
                  <MenuItem key={prov.id} value={prov.id}>
                    {prov.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          */}

          {/* Botones Guardar y Cancelar */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="contained"
              color="primary"
              type="submit"
              sx={{ flex: 1 }}
            >
              Guardar Producto
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={resetForm}
              sx={{ flex: 1 }}
            >
              Cancelar
            </Button>
          </Box>
        </form>
      </Paper>

      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={() => setOpen(false)}
      >
        <Alert severity="info" onClose={() => setOpen(false)}>
          {mensaje}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProductoPage;