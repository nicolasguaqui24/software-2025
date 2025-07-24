import React, { useState, useEffect } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Box,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";

interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

interface Cliente {
  id: number;
  nombre: string;
}

const VentasPage: React.FC = () => {
  const [codigoBarra, setCodigoBarra] = useState("");
  const [productos, setProductos] = useState<Producto[]>([]);

  const [tipoVenta, setTipoVenta] = useState<"anonima" | "cliente">("anonima");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<number | "">("");

  useEffect(() => {
    // Obtener clientes desde API
    fetch("http://localhost:5000/api/clientes")
      .then((res) => res.json())
      .then((data) => setClientes(data))
      .catch(() => setClientes([]));
  }, []);

  const fetchProductoPorCodigo = async (codigo: string): Promise<Producto | null> => {
    try {
      const res = await fetch(`http://localhost:5000/api/productos/barra/${codigo}`);
      if (!res.ok) return null;
      const data = await res.json();
      return {
        id: data.id,
        codigo: data.codigo,
        nombre: data.nombre,
        precio: data.precio,
        cantidad: 1,
      };
    } catch {
      return null;
    }
  };

  const handleAgregarProducto = async () => {
    if (!codigoBarra.trim()) return;

    const productoExistente = productos.find(p => p.codigo === codigoBarra);
    if (productoExistente) {
      setProductos(prev =>
        prev.map(p =>
          p.codigo === codigoBarra ? { ...p, cantidad: p.cantidad + 1 } : p
        )
      );
    } else {
      const nuevoProducto = await fetchProductoPorCodigo(codigoBarra);
      if (nuevoProducto) {
        setProductos(prev => [...prev, nuevoProducto]);
      } else {
        alert("Producto no encontrado.");
      }
    }
    setCodigoBarra("");
  };

  const totalVenta = productos.reduce((acc, p) => acc + p.precio * p.cantidad, 0);

  const handleRegistrarVenta = async () => {
    if (tipoVenta === "cliente" && !clienteSeleccionado) {
      alert("Debes seleccionar un cliente.");
      return;
    }

    const ventaPayload = {
      fecha: new Date().toISOString(),
      tipo_venta: tipoVenta,
      id_cliente: tipoVenta === "cliente" ? clienteSeleccionado : null,
      total: totalVenta,
      saldo_pendiente: tipoVenta === "cliente" ? totalVenta : 0,
      estado: tipoVenta === "cliente" ? "Pendiente" : "Pagada",
      id_usuario: 1, // colocar ID de usuario real
      detalleVenta: productos.map((p) => ({
        id_producto: p.id,
        cantidad: p.cantidad,
        precio_unitario: p.precio,
        subtotal: p.precio * p.cantidad,
      })),
    };

    try {
      const res = await fetch("http://localhost:5000/api/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ventaPayload),
      });

      if (!res.ok) throw new Error("Error al registrar venta");
      alert(`Venta registrada correctamente. Total: $${totalVenta}`);
      setProductos([]);
      setClienteSeleccionado("");
      setTipoVenta("anonima");
    } catch (error) {
      alert("Error al guardar la venta.");
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Punto de Venta
      </Typography>

      <Box display="flex" gap={2} mb={3} alignItems="center">
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel id="tipo-venta-label">Tipo de Venta</InputLabel>
          <Select
            labelId="tipo-venta-label"
            value={tipoVenta}
            label="Tipo de Venta"
            onChange={(e) => setTipoVenta(e.target.value as "anonima" | "cliente")}
          >
            <MenuItem value="anonima">Anónima</MenuItem>
            <MenuItem value="cliente">Cliente</MenuItem>
          </Select>
        </FormControl>

        {tipoVenta === "cliente" && (
          <FormControl sx={{ minWidth: 250 }}>
            <InputLabel id="cliente-label">Seleccionar Cliente</InputLabel>
            <Select
              labelId="cliente-label"
              value={clienteSeleccionado}
              label="Seleccionar Cliente"
              onChange={(e) => setClienteSeleccionado(Number(e.target.value))}
            >
              {clientes.map((cliente) => (
                <MenuItem key={cliente.id} value={cliente.id}>
                  {cliente.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        <TextField
          label="Código de Barras"
          variant="outlined"
          value={codigoBarra}
          onChange={(e) => setCodigoBarra(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAgregarProducto()}
          fullWidth
        />
        <Button variant="contained" onClick={handleAgregarProducto}>
          Agregar
        </Button>
      </Box>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Producto</TableCell>
              <TableCell align="right">Precio</TableCell>
              <TableCell align="right">Cantidad</TableCell>
              <TableCell align="right">Subtotal</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {productos.map((producto) => (
              <TableRow key={producto.codigo}>
                <TableCell>{producto.nombre}</TableCell>
                <TableCell align="right">${producto.precio}</TableCell>
                <TableCell align="right">
                  <TextField
                    type="number"
                    value={producto.cantidad}
                    onChange={(e) => {
                      const nuevaCantidad = Number(e.target.value);
                      if (nuevaCantidad > 0) {
                        setProductos((prev) =>
                          prev.map((p) =>
                            p.codigo === producto.codigo
                              ? { ...p, cantidad: nuevaCantidad }
                              : p
                          )
                        );
                      }
                    }}
                    inputProps={{ min: 1, style: { textAlign: "right" } }}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  ${(producto.precio * producto.cantidad).toFixed(2)}
                </TableCell>
                <TableCell align="right">
                  <Button
                    color="error"
                    onClick={() =>
                      setProductos((prev) =>
                        prev.filter((p) => p.codigo !== producto.codigo)
                      )
                    }
                  >
                    Quitar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell colSpan={3} align="right">
                <strong>Total</strong>
              </TableCell>
              <TableCell align="right">
                <strong>${totalVenta.toFixed(2)}</strong>
              </TableCell>
              <TableCell />
            </TableRow>
          </TableBody>
        </Table>
      </Paper>

      <Box textAlign="right" mt={2}>
        <Button
          variant="contained"
          color={tipoVenta === "anonima" ? "success" : "warning"}
          onClick={handleRegistrarVenta}
          disabled={productos.length === 0}
        >
          {tipoVenta === "anonima" ? "Cobrar" : "Anotar"}
        </Button>
      </Box>
    </Container>
  );
};

export default VentasPage;