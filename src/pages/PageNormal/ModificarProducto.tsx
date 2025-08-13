import React, { useEffect, useState } from "react";
import {
  Box,
  TextField,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Button,
  Typography,
  Snackbar,
  Alert,
  Checkbox,
} from "@mui/material";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/ui/SideBar";
import { API_BASE } from "../../api/AuthService";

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
  id_categoria: number;
  id_proveedor: number;
}

const ModificarProducto = () => {
  const { token } = useAuth();

  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [filtro, setFiltro] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [open, setOpen] = useState(false);
  const [editandoProductoId, setEditandoProductoId] = useState<number | null>(null);
  const [productoEditado, setProductoEditado] = useState<ProductoDTO | null>(null);

  const fetchProductos = async () => {
    try {
      const res = await fetch(`${API_BASE}/Producto`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Error al obtener productos");
      const data = await res.json();
      setProductos(data);
    } catch (error) {
      console.error(error);
      setMensaje("Error al cargar productos");
      setOpen(true);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, [token]);

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(filtro.toLowerCase())
  );

  const handleEditarClick = (producto: ProductoDTO) => {
    setEditandoProductoId(producto.id);
    setProductoEditado({ ...producto });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!productoEditado) return;
    const { name, value, type, checked } = e.target;
    setProductoEditado({
      ...productoEditado,
      [name]: type === "checkbox"
        ? checked
        : ["stock", "precio_costo", "margen_porcentaje", "stockMinimo", "id_categoria", "id_proveedor"].includes(name)
        ? Number(value)
        : value,
    });
  };

  const handleGuardarClick = async () => {
    try {
      const res = await fetch(`${API_BASE}/Producto`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productoEditado),
      });

      if (!res.ok) throw new Error("Error al actualizar el producto");

      setMensaje("Producto actualizado correctamente");
      setOpen(true);
      setEditandoProductoId(null);
      setProductoEditado(null);
      fetchProductos();
    } catch (error) {
      console.error(error);
      setMensaje("Error al actualizar el producto");
      setOpen(true);
    }
  };

  return (
    <>
      <Navbar />
      <Sidebar />

      <Box sx={{ ml: 30, p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Modificar Producto
        </Typography>

        <TextField
          label="Buscar por nombre"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          sx={{ mb: 2, width: 300 }}
          size="small"
        />

        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow style={{ backgroundColor: "#cce4f7" }}>
                <TableCell>Nombre</TableCell>
                <TableCell>Descripción</TableCell>
                <TableCell>Precio costo</TableCell>
                <TableCell>Margen %</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Stock mínimo</TableCell>
                <TableCell>Código barra</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>ID categoría</TableCell>
                <TableCell>ID proveedor</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productosFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} align="center">
                    No hay productos que coincidan con el filtro.
                  </TableCell>
                </TableRow>
              ) : (
                productosFiltrados.map((producto) => (
                  <TableRow key={producto.id}>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="nombre"
                          value={productoEditado?.nombre}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        producto.nombre
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="descripcion"
                          value={productoEditado?.descripcion || ""}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        producto.descripcion || "-"
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="precio_costo"
                          type="number"
                          value={productoEditado?.precio_costo}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        `$${producto.precio_costo.toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="margen_porcentaje"
                          type="number"
                          value={productoEditado?.margen_porcentaje ?? 0}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        `${producto.margen_porcentaje ?? 0}%`
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="stock"
                          type="number"
                          value={productoEditado?.stock}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        producto.stock
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="stockMinimo"
                          type="number"
                          value={productoEditado?.stockMinimo ?? 0}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        producto.stockMinimo ?? "-"
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="codigoBarra"
                          value={productoEditado?.codigoBarra || ""}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        producto.codigoBarra ?? "-"
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <Checkbox
                          name="estado"
                          checked={productoEditado?.estado ?? false}
                          onChange={handleInputChange}
                        />
                      ) : producto.estado ? (
                        "Activo"
                      ) : (
                        "Inactivo"
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="id_categoria"
                          type="number"
                          value={productoEditado?.id_categoria}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        producto.id_categoria
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <TextField
                          name="id_proveedor"
                          type="number"
                          value={productoEditado?.id_proveedor}
                          onChange={handleInputChange}
                          size="small"
                        />
                      ) : (
                        producto.id_proveedor
                      )}
                    </TableCell>
                    <TableCell>
                      {editandoProductoId === producto.id ? (
                        <>
                          <Button onClick={handleGuardarClick} size="small">
                            Guardar
                          </Button>
                          <Button
                            onClick={() => {
                              setEditandoProductoId(null);
                              setProductoEditado(null);
                            }}
                            size="small"
                          >
                            Cancelar
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleEditarClick(producto)}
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
          open={open}
          autoHideDuration={4000}
          onClose={() => setOpen(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert severity={mensaje.includes("Error") ? "error" : "success"} onClose={() => setOpen(false)}>
            {mensaje}
          </Alert>
        </Snackbar>
      </Box>
    </>
  );
};

export default ModificarProducto;