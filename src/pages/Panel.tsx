import React, { useEffect, useState } from "react";
import { Box, Typography, TextField, MenuItem, Button, CircularProgress,TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper, } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/ui/SideBar";
import { API_BASE } from "../api/AuthService";
import { getPerfil } from "../api/AuthService"; // Ajustá la ruta según tu estructura




interface Usuario {
  id: number;
  nombre: string;
  usuario: string;
  password: string;
  rol: string;
}
interface ProductoDTO {
  id: number;
  nombre: string;
  descripcion?: string;
  precio_costo?: number;
  margen_porcentaje?: number;
  stock: number;
  stockMinimo: number;
  codigoBarra?: number;
  estado?: boolean;
  id_categoria?: number;
  id_proveedor?: number;
}
interface ResumenVentaDTO {
  fecha?: string | null;
  id_cliente?: number | null;
  cantidadVentas: number;
  totalVentas: number;
}
interface VentaDTO {
  id: number;
  fecha: string;
  tipoVenta: string;
  total: number;
  estado: string;
  id_cliente?: number | null;
}

function Panel() {
  const { user, rol,token } = useAuth();
  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  //Cancelar una venta
  const [ultimasVentas, setUltimasVentas] = useState<VentaDTO[]>([]);
const [idCancelar, setIdCancelar] = useState("");
const [cancelarStatus, setCancelarStatus] = useState<string | null>(null);
const [perfilDetalle, setPerfilDetalle] = useState<Usuario | null>(null);

useEffect(() => {
  if (!token) return;
  const fetchPerfil = async () => {
    try {
      const data = await getPerfil(token);
      setPerfilDetalle(data);
    } catch (error) {
      console.error("Error al obtener perfil", error);
    }
  };
  fetchPerfil();
}, [token]);

  useEffect(() => {
    const fetchBajoStock = async () => {
      try {
        const res = await fetch(`${API_BASE}/Producto/stock/bajo`);
        if (!res.ok) throw new Error("Error al obtener productos con bajo stock");
        const data = await res.json();
       
        setProductos(data);
      } catch (err) {
        
        setError("No se pudieron cargar los productos con bajo stock");
      }
    };
    fetchBajoStock();
  }, []);

  const fetchUltimasVentas = async () => {
    try {
      const res = await fetch(`${API_BASE}/Ventas/ultimasVentas`);
      if (!res.ok) throw new Error("Error al obtener últimas ventas");
      const data = await res.json();
      setUltimasVentas(data);
    } catch (err) {
      setCancelarStatus("No se pudieron cargar las últimas ventas.");
    }
  };
  const cancelarVenta = async () => {
    if (!idCancelar.trim()) {
      setCancelarStatus("Debe ingresar un ID válido.");
      return;
    }
    const idNum = parseInt(idCancelar, 10);
    if (isNaN(idNum)) {
      setCancelarStatus("ID inválido.");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/Ventas/cancelar/${idNum}`, { method: "PUT" });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Error al cancelar venta.");
      }
      setCancelarStatus("Venta cancelada correctamente.");
      setIdCancelar("");
      fetchUltimasVentas();
    } catch (err) {
      setCancelarStatus(err instanceof Error ? err.message : "Error inesperado al cancelar.");
    }
  };
  
  useEffect(() => {
    fetchUltimasVentas();
  }, []);

  return (
    <>
      <Navbar />
     
        <Sidebar hideMenuItems />
        <Box sx={{ display: "flex" }}>
        <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
          <Typography variant="h4" gutterBottom>
          Bienvenido {user?.nombre}!
          </Typography>

          {productos.length > 0 && (
  <Box sx={{ mt: 2 }} >
   
   <Paper sx={{ p: 2, boxShadow: 2  }} > 
    <TableContainer >
      <Table>
        <TableHead >
        <Typography variant="h6" >
        Productos con Bajo Stock
    </Typography>
          <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>
            <TableCell>Nombre</TableCell>
            <TableCell>Stock</TableCell>
            <TableCell>Minimo Requerido</TableCell>
            <TableCell>Estado</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {productos.map((p) => (
            <TableRow key={p.id}>
              <TableCell sx={{ color: p.stock <= p.stockMinimo ? 'error.main' : 'inherit' }}>
      {p.stock <= p.stockMinimo ? <strong>{p.nombre}</strong> : "OK"}</TableCell>
              <TableCell>{p.stock}</TableCell>
              <TableCell>{p.stockMinimo}</TableCell>
              <TableCell sx={{ color: p.stock <= p.stockMinimo ? 'error.main' : 'inherit' }}>
                {p.stock <= p.stockMinimo ? "¡Reponer stock!" : "OK"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </Paper>
  </Box>
)}

          <Box sx={{ mt: 4 }}>
  <Paper sx={{ p: 3, boxShadow: 3 }}>
    <Typography variant="h6" >
    Cancelar una venta registrada 
    </Typography>
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>
            <TableCell>ID Venta</TableCell>
            <TableCell>Fecha y Hora</TableCell>
            <TableCell>Total</TableCell>
            <TableCell>Tipo</TableCell>
            <TableCell>Estado</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {ultimasVentas.map((venta) => (
            <TableRow key={venta.id}>
              <TableCell>{venta.id}</TableCell>
              <TableCell>{new Date(venta.fecha).toLocaleString()}</TableCell>
              <TableCell>${venta.total}</TableCell>
              <TableCell>{venta.tipoVenta}</TableCell>
              <TableCell>{venta.estado}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
</Box>
  
          <Box sx={{ display: "flex", gap: 2, alignItems: "center", mt: 2 }}>
            <TextField
              label="ID de venta a cancelar"
              type="text"
              value={idCancelar}
              onChange={(e) => setIdCancelar(e.target.value)}
              size="small"
            />
            <Button
              variant="contained"
              color="error"
              onClick={cancelarVenta}
              disabled={!idCancelar.trim() || isNaN(Number(idCancelar))}
            >
              Cancelar venta
            </Button>
          </Box>
  
          {cancelarStatus && (
            <Typography
              sx={{ mt: 1 }}
              color={cancelarStatus.includes("correctamente") ? "success.main" : "error"}
            >
              {cancelarStatus}
            </Typography>
          )}
        </Box>
      </Box>
    </>
  );
}

export default Panel;