import React, { useEffect, useState, useCallback } from "react";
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
  MenuItem,
  Select,
  FormControl,
  InputLabel,

  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import Grid from '@mui/material/Grid';


import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../../api/AuthService";

interface Cliente {
  id: number;
  nombre: string;
  observaciones: string;
  telefono: string;
  email: string;
}

interface VentaFiada {
  id: number;
  total: number;
  fecha: string;
  estado: string;
  usuarioNombre: string;
}
interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
}
interface DetalleVenta {
  id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  producto: Producto;
}
interface VentaCompleta {
  id: number;
  fecha: string;
  total: number;
  estado: string;
  cliente: Cliente;
  usuarioNombre: string;
  detalleVenta: DetalleVenta[];
}
interface VentaTotales {
  id_venta: number;
  totalHistorico: number;
  totalRecalculado: number;
  detalles: {
    id_producto: number;
    nombreProducto: string;
    cantidad: number;
    precioHistorico: number;
    precioActual: number;
    subtotalHistorico: number;
    subtotalActual: number;
  }[];
}

const PagoFiado = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<number | null>(null);
  const [ventasFiadas, setVentasFiadas] = useState<VentaFiada[]>([]);
  const [totalAdeudado, setTotalAdeudado] = useState<number>(0);
  const [montoPago, setMontoPago] = useState<string>("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });
  
  const id_usuario = user?.id;
  // Modal / detalle
  const [ventaSeleccionadaId, setVentaSeleccionadaId] = useState<number | null>(null);
  const [ventaDetalle, setVentaDetalle] = useState<VentaCompleta | null>(null);
  const [loadingDetalle, setLoadingDetalle] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
//Monto seleccionado
const [ventasSeleccionadas, setVentasSeleccionadas] = useState<Set<number>>(new Set());
const [nuevosTotales, setNuevosTotales] = useState<Record<number, number>>({});

// Estado para detalles completos para el modal
const [detalleVentasActualizadas, setDetalleVentasActualizadas] = useState<Record<number, VentaTotales>>({});



const [ventaTotales, setVentaTotales] = useState<VentaTotales | null>(null);


  const fetchClientes = useCallback(() => {
    axios
      .get(`${API_BASE}/Clientes`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setClientes(res.data))
      .catch((err) => {
        console.error("Error al obtener clientes", err);
        setSnackbar({ open: true, message: "No se pudieron cargar los clientes", severity: "error" });
      });
  }, [token]);

  const fetchVentasCliente = useCallback(
    (clienteId: number) => {
      axios
        .get(`${API_BASE}/Ventas/fiadas/cliente/${clienteId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setVentasFiadas(res.data);
          
          const total = res.data.reduce((acc: number, venta: VentaFiada) => acc + venta.total, 0);
          console.log("Totales de la venta:", total); // 👈 Para ver qué llega
          setTotalAdeudado(total);
          fetchTotalesRecalculados(res.data); 
        })
        .catch((err) => {
          console.error("Error al obtener ventas fiadas", err);
          setSnackbar({ open: true, message: "No se pudieron cargar las ventas fiadas", severity: "error" });
        });
    },
    [token]
  );

  useEffect(() => {
    if (!token) return;
    fetchClientes();
  }, [fetchClientes, token]);

  useEffect(() => {
    if (clienteSeleccionado !== null) {
      fetchVentasCliente(clienteSeleccionado);
    } else {
      setVentasFiadas([]);
      setTotalAdeudado(0);
    }
  }, [clienteSeleccionado, fetchVentasCliente]);

  // Cargar detalle cuando cambia la venta seleccionada
  
  useEffect(() => {
    if (ventaSeleccionadaId === null) {
      setVentaDetalle(null);
      setVentaTotales(null);
      return;
    }
  
    setLoadingDetalle(true);
  
    // Busco el detalle histórico (ventaDetalle)
    axios
      .get(`${API_BASE}/Ventas/${ventaSeleccionadaId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setVentaDetalle(res.data);
      })
      .catch((err) => {
        console.error("Error al cargar detalles de venta", err);
        setSnackbar({ open: true, message: "No se pudo cargar el detalle de la venta", severity: "error" });
        setVentaDetalle(null);
      })
      .finally(() => setLoadingDetalle(false));
  
    // Cargo el detalle actualizado del estado cacheado si existe
    if (detalleVentasActualizadas[ventaSeleccionadaId]) {
      setVentaTotales(detalleVentasActualizadas[ventaSeleccionadaId]);
    } else {
      // Si no existe, lo cargo con fetch puntual (opcional)
      setVentaTotales(null);
      axios
        .get(`${API_BASE}/Ventas/totales/${ventaSeleccionadaId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setVentaTotales(res.data);
          setDetalleVentasActualizadas((prev) => ({
            ...prev,
            [ventaSeleccionadaId]: res.data,
          }));
        })
        .catch((err) => {
          console.error("Error al cargar totales recalculados", err);
          setVentaTotales(null);
        });
    }
  }, [ventaSeleccionadaId, token, detalleVentasActualizadas, setSnackbar]);

  const fetchTotalesRecalculados = async (ventas: VentaFiada[]) => {
    try {
      const resultadosTotales: Record<number, number> = {};
      const detallesCompletos: Record<number, VentaTotales> = {};
  
      await Promise.all(
        ventas.map(async (venta) => {
          try {
            const response = await axios.get(`${API_BASE}/Ventas/totales/${venta.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            resultadosTotales[venta.id] = response.data.totalRecalculado;
            detallesCompletos[venta.id] = response.data;
          } catch (error) {
            console.error(`Error al obtener total recalculado para venta ${venta.id}`, error);
            // Opcional: podrías asignar algún valor default para ese id en ambos objetos
            resultadosTotales[venta.id] = 0;
            detallesCompletos[venta.id] = {
              id_venta: venta.id,
              totalHistorico: 0,
              totalRecalculado: 0,
              detalles: [],
            };
          }
        })
      );
  
      setNuevosTotales(resultadosTotales);
      setDetalleVentasActualizadas(detallesCompletos);
    } catch (generalError) {
      console.error("Error en fetchTotalesRecalculados", generalError);
      // Opcional: mostrar snackbar o manejar error general
    }
  };

    // Total seleccionado (suma de ventas marcadas)
    const totalSeleccionado = Array.from(ventasSeleccionadas).reduce((acc, id) => {
      const v = ventasFiadas.find((vf) => vf.id === id);
      return v ? acc + v.total : acc;
    }, 0);

    const handleToggleVenta = (ventaId: number) => {
      setVentasSeleccionadas((prev) => {
        const nueva = new Set(prev);
        if (nueva.has(ventaId)) nueva.delete(ventaId);
        else nueva.add(ventaId);
        return nueva;
      });
    
    };
    useEffect(() => {
      if (ventasSeleccionadas.size === 1) {
        const ventaId = Array.from(ventasSeleccionadas)[0];
        const venta = ventasFiadas.find((v) => v.id === ventaId);
        if (venta) {
          setMontoPago(venta.total.toString());
          setVentaSeleccionadaId(venta.id);
        }
      } else {
        setMontoPago("");
        setVentaSeleccionadaId(null);
      }
    }, [ventasSeleccionadas, ventasFiadas]);
  

  const handleVerVenta = (id: number) => {
    setVentaSeleccionadaId(id);
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setVentaDetalle(null);
    setVentaSeleccionadaId(null);
  };

  const handlePago = () => {
    if (clienteSeleccionado === null) {
      setSnackbar({ open: true, message: "Seleccione un cliente primero", severity: "error" });
      return;
    }
    if (!id_usuario) {
      setSnackbar({ open: true, message: "Usuario no autenticado", severity: "error" });
      return;
    }
    if (ventasSeleccionadas.size === 0) {
      setSnackbar({ open: true, message: "Seleccione al menos una venta para pagar", severity: "error" });
      return;
    }
  
    // Sumar monto total de ventas seleccionadas
    const totalSeleccionado = Array.from(ventasSeleccionadas).reduce((acc, id) => {
      const v = ventasFiadas.find((vf) => vf.id === id);
      return v ? acc + v.total : acc;
    }, 0);
  
    if (totalSeleccionado <= 0) {
      setSnackbar({ open: true, message: "Monto total inválido", severity: "error" });
      return;
    }
  
    // Payload para pago en lote (siempre)
    const lotePayload = {
      id_cliente: clienteSeleccionado,
      id_usuario: id_usuario,
      fechaPago: new Date().toISOString(),
      ventas: Array.from(ventasSeleccionadas).map((id) => {
        const v = ventasFiadas.find((vf) => vf.id === id)!;
        return {
          id_venta: v.id,
          monto: v.total,
        };
      }),
    };
    console.log("Payload a enviar:", lotePayload);
    axios
    
      .post(`${API_BASE}/PagoFiado/ventas-lote`, lotePayload, {
        
        headers: { Authorization: `Bearer ${token}` },
      })
      
      .then(() => {
        setSnackbar({ open: true, message: "Pago registrado correctamente", severity: "success" });
        setMontoPago("");
        setVentasSeleccionadas(new Set());
        setVentaSeleccionadaId(null);
        if (clienteSeleccionado !== null) fetchVentasCliente(clienteSeleccionado);
      })
      .catch((err) => {
        console.error(err);
        setSnackbar({ open: true, message: "Error al registrar el pago", severity: "error" });
      });
  };

  return (
    <Box p={3} maxWidth="lg" mx="auto">
      <Typography variant="h4" gutterBottom>
        Pago de credito venta
      </Typography>

      <FormControl fullWidth sx={{ mb: 3 }}>
        <InputLabel>Seleccionar Cliente</InputLabel>
        <Select
          value={clienteSeleccionado ?? ""}
          label="Seleccionar Cliente"
          onChange={(e) => setClienteSeleccionado(Number(e.target.value))}
        >
          {clientes.map((cliente) => (
            <MenuItem key={cliente.id} value={cliente.id}>
              {cliente.nombre} {cliente.observaciones}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {clienteSeleccionado && (
        <>
          <Box display="flex" gap={2}>
          <Grid container spacing={2}>
              <Paper sx={{ p: 1, width: 300 }}>
                
                <Typography variant="h6" gutterBottom>
                  Registrar pago
                </Typography>
                <TextField
  label="Monto a pagar"
  type="number"
  fullWidth
  value={totalSeleccionado.toFixed(2)}
  disabled
  sx={{ mb: 2 }}
/>
                <Button variant="contained"
                 color="primary" 
                 fullWidth onClick={handlePago} 
                 disabled={ventasSeleccionadas.size === 0}>
                  Confirmar pago
                </Button>
                <Typography variant="h6" gutterBottom>
            Total adeudado: ${totalAdeudado.toFixed(2)}
          </Typography>
              </Paper>
            </Grid>

            <Grid>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                      <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black'}}>
                    <TableCell>Seleccionar</TableCell>
                      <TableCell>Usuario</TableCell> 
                      <TableCell>ID Venta</TableCell>
                      <TableCell>Fecha</TableCell>
                      <TableCell>Total</TableCell>
                      <TableCell>Nuevo Total</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell>Acción</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ventasFiadas.map((venta) => (
                      <TableRow key={venta.id}>
                        <TableCell>
        <input
          type="checkbox"
          name="ventaSeleccionada"
          checked={ventasSeleccionadas.has(venta.id)}
          onChange={() => handleToggleVenta(venta.id)}
        
        />
      </TableCell>
                        <TableCell>{venta.usuarioNombre}</TableCell>
                        <TableCell>{venta.id}</TableCell>
                        <TableCell>{new Date(venta.fecha).toLocaleDateString()}</TableCell>
                        <TableCell>${venta.total.toFixed(2)}</TableCell>
                        <TableCell>{nuevosTotales[venta.id] !== undefined
    ? `$${nuevosTotales[venta.id].toFixed(2)}`
    : "Cargando..."}
</TableCell>
                        <TableCell>{venta.estado}</TableCell>
                        <TableCell>
                          <Button onClick={() => handleVerVenta(venta.id)}>Ver venta</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {ventasFiadas.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No hay ventas fiadas para este cliente
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
         </Box>
        </>
      )}

      {/* Modal de detalle de venta */}
      <Dialog open={modalAbierto} onClose={handleCerrarModal} maxWidth="md" fullWidth>
  <DialogTitle>Detalle de la Venta</DialogTitle>
  <DialogContent dividers>
    {loadingDetalle && <CircularProgress />}

    {!loadingDetalle && ventaDetalle && (
      <>
        <Paper sx={{ p: 2, mb: 2 }}>
    <Grid container spacing={2}>
        <Grid>
        
        <Typography variant="h6" gutterBottom>Cliente</Typography>
        <Typography><strong>Nombre y Apellido:</strong> {ventaDetalle.cliente?.nombre} {ventaDetalle.cliente?.observaciones}</Typography>
        
        <Typography><strong>Teléfono:</strong> {ventaDetalle.cliente?.telefono}</Typography>
        <Typography><strong>Email:</strong> {ventaDetalle.cliente?.email}</Typography>
    <Typography><strong>ID:</strong> {ventaDetalle.id}</Typography>
        <Typography><strong>Fecha:</strong> {new Date(ventaDetalle.fecha).toLocaleString()}</Typography>
        <Typography><strong>Total histórico:</strong> ${ventaDetalle.total?.toFixed?.(2) ?? "-"}</Typography>
        <Typography><strong>Estado:</strong> {ventaDetalle.estado}</Typography>
      </Grid>
    </Grid>
  </Paper>
        {/* Tabla original */}
        <Typography mt={2} variant="h6">Detalle de productos (al momento de la venta)</Typography>
        <Table sx={{ mb: 4 }}>
          <TableHead>
            <TableRow>
              <TableCell>Producto</TableCell>
              <TableCell>Cantidad</TableCell>
              <TableCell>Precio Unitario</TableCell>
              <TableCell>Subtotal</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ventaDetalle.detalleVenta?.length > 0 ? (
              ventaDetalle.detalleVenta.map((det) => (
                <TableRow key={det.id}>
                  <TableCell>{det.producto?.nombre}</TableCell>
                  <TableCell>{det.cantidad}</TableCell>
                  <TableCell>${det.precio_unitario?.toFixed?.(2) ?? "-"}</TableCell>
                  <TableCell>${det.subtotal?.toFixed?.(2) ?? "-"}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4}>No hay productos.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Tabla nueva si hay datos en ventaTotales */}
        {ventaTotales ? (
          <>
            <Typography variant="h6" mt={2}>Detalle de productos (actualizado)</Typography>
            <Typography>
              Total recalculado: ${ventaTotales.totalRecalculado?.toFixed?.(2) ?? "-"}
            </Typography>

            {ventaTotales.detalles?.length > 0 ? (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Producto</TableCell>
                    <TableCell>Cantidad</TableCell>
                    <TableCell>Precio anterior</TableCell>
                    <TableCell>Subtotal anterior</TableCell>
                    <TableCell>Precio Actual</TableCell>
                    <TableCell>Subtotal Actual</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ventaTotales.detalles.map((det) => (
                    <TableRow key={det.id_producto}>
                      <TableCell>{det.nombreProducto}</TableCell>
                      <TableCell>{det.cantidad}</TableCell>
                      <TableCell>${det.precioHistorico?.toFixed?.(2) ?? "-"}</TableCell>
                      <TableCell>${det.subtotalHistorico?.toFixed?.(2) ?? "-"}</TableCell>
                      <TableCell
                        sx={{ color: det.precioActual !== det.precioHistorico ? 'red' : 'inherit' }}
                      >
                        ${det.precioActual?.toFixed?.(2) ?? "-"}
                      </TableCell>
                      <TableCell
                        sx={{ color: det.subtotalActual !== det.subtotalHistorico ? 'red' : 'inherit' }}
                      >
                        ${det.subtotalActual?.toFixed?.(2) ?? "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Typography>No hay productos actualizados.</Typography>
            )}
          </>
        ) : (
          <Typography mt={2}>No se pudieron calcular los precios actuales.</Typography>
        )}
      </>
    )}

    {!loadingDetalle && !ventaDetalle && (
      <Typography color="error">No se pudo cargar la venta.</Typography>
    )}
  </DialogContent>
  <DialogActions>
    <Button onClick={handleCerrarModal}>Cerrar</Button>
  </DialogActions>
</Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PagoFiado;