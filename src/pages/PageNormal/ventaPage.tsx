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
    TableContainer,
  } from "@mui/material";
  import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';

  import { useAuth } from "../../context/AuthContext";
  import { useNavigate } from "react-router-dom";
  import { format } from "date-fns";
  import { generarPdfTicket } from "../../components/ticketPDF"; // ajustá la ruta real
  import { API_BASE } from "../../api/AuthService";
  import { useNotification } from "../Actions/notificacion";
  import { Theme } from "@emotion/react"; 
  interface Producto {
    id: number;
    codigo: string;
    nombre: string;
    precioVenta: number;
    cantidad: number;
    descripcion?: string;
  }
  interface DetalleVenta {
    id: number;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
    id_producto: number;
  } 

  interface Cliente {
    id: number;
    nombre: string;
    observaciones: string;
  }
  interface VentaCreada {
    id: number;
    fecha: string;
    tipo_venta: string;
    
    total: number;
    detalleVenta: DetalleVenta[];
    
  }
  interface VentaDetallada {
    id: number;
    clienteNombre: string;
    clienteObservaciones: string;
    total: number;
    fecha: string;
    estado: string;
    tipoVenta: string;
    usuarioNombre:string;
  }

  const VentasPage: React.FC = () => {
    const { user } = useAuth();
  const [codigoBarra, setCodigoBarra] = useState("");
    const [productos, setProductos] = useState<Producto[]>([]);
    const navigate = useNavigate();
    const [tipoVenta, setTipoVenta] = useState<"Contado" | "Fiado">("Contado");
    const [VentaCreada, setVentaCreada] = useState<VentaCreada| null>(null);
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [clienteSeleccionado, setClienteSeleccionado] = useState<number | "">("");
    const [cuentaSeleccionada, setCuentaSeleccionada] = useState<number | "">(""); // Asignar un valor por defecto o manejarlo según tu lógica
    const [fechaPagoPactado, setFechaPagoPactado] = useState<string>("");
    const [ultimasVentas, setUltimasVentas] = useState<VentaDetallada[]>([]);
    const {showMessage} = useNotification();

    
    useEffect(() => {
      if (tipoVenta === "Fiado") {
        fetch(`${API_BASE}/clientes`)
          .then(res => res.json())
          .then(data => {
            console.log("Clientes recibidos:", data);
            setClientes(data);
          })
          .catch(() => setClientes([]));
      } else {  
        setClientes([]);
        setClienteSeleccionado("");
      }
    }, [tipoVenta]);

    const fetchProductoPorCodigo = async (codigo: string): Promise<Producto | null> => {
      console.log("fetchProductoPorCodigo llamado con código:", codigo);

      try {
        const res = await fetch(`${API_BASE}/Producto/barra/${codigo}`);
        const data = await res.json(); // leer solo una vez
    
        if (res.ok) {
          console.log("Datos recibidos del backend:", data);
    
          return {
            id: data.id,
            codigo: data.codigoBarra,
            nombre: data.nombre,
            precioVenta: data.precioVenta,
            descripcion: data.descripcion || "",
            cantidad: 1 // valor inicial al agregar
          };
        }
    
        // Manejo de errores por código
        console.log("Error status:", res.status, "mensaje:", data.mensaje);

        if (res.status === 404) {
          alert(data.mensaje || "Producto no encontrado.");
        } else if (res.status === 400) {
          showMessage(data.mensaje || "Sin stock para este producto.","error");
        } else {
          alert("Error desconocido al buscar el producto.");
        }
    
        return null;
      } catch (err) {
        console.error("Error al buscar producto:", err);
        alert("Error al buscar el producto.");
        return null;
      }
    };
  
    const handleAgregarProducto = async () => {
      console.log("handleAgregarProducto ejecutado");
      if (!codigoBarra.trim()) return;
    
      // Convertir ambos a string para comparar
      const codigoBuscado = codigoBarra.trim();
    
      const productoExistente = productos.find(p => 
        String(p.codigo) === codigoBuscado
      );
    
      if (productoExistente) {
        setProductos(prev =>
          prev.map(p =>
            String(p.codigo) === codigoBuscado
              ? { ...p, cantidad: p.cantidad + 1 }
              : p
          )
        );
      } else {
        const nuevoProducto = await fetchProductoPorCodigo(codigoBuscado);
        if (nuevoProducto) {
          setProductos(prev => [...prev, nuevoProducto]);
        }
      }
    
      setCodigoBarra("");
    }; 
      const handleQuitarProducto = (productoId: number) => {
        setProductos(prev => prev.filter(p => p.id !== productoId));
      };  

    const totalVenta = productos.reduce((acc, p) => acc + p.precioVenta * p.cantidad, 0);

      const fetchUltimasVentas = async () => {
        try {
          const res = await fetch(`${API_BASE}/ventas/ultimasVentas`);
          const data = await res.json();
          console.log("Respuesta del endpoint /ventas/ultimasVentas:", data); // 🔍 ver todo lo que devuelve

          setUltimasVentas(data);
        } catch (error) {
          console.error("Error al obtener últimas ventas", error);
        } 
      };
      useEffect(() => {
      fetchUltimasVentas();
    }, []);

    const handleRegistrarVenta = async () => {
      if (!user) {
        alert("Debes iniciar sesión para registrar una venta.");
        return;
      }
    
      if (tipoVenta === "Fiado" && (!clienteSeleccionado || clienteSeleccionado === 0)) {
        alert("Debes seleccionar un cliente válido para ventas a crédito.");
        return;
      }
    
      const ventaPayload = {
        fecha: new Date().toISOString(),
        total: totalVenta,
        tipoVenta: tipoVenta,
        saldo_pendiente: 0,            // si no lo usas, mandalo 0 o null
        fechaPagoPactado: tipoVenta === "Fiado" && fechaPagoPactado ? fechaPagoPactado : null,
        observaciones: null,
        estado: tipoVenta === "Fiado" ? "Pendiente" : "Pagada",
        id_cliente: tipoVenta === "Fiado" ? clienteSeleccionado : null,
        id_usuario: user.id,
        id_cuenta: null,               // si tienes lógica, pon el id de cuenta, sino null
        detalles: productos.map((p) => ({
          idProducto: p.id,
          cantidad: p.cantidad,
          precioUnitario: p.precioVenta,
        })),
      };
      console.log("Payload a enviar en POST /ventas:", JSON.stringify(ventaPayload, null, 2));

      try {
        const res = await fetch(`${API_BASE}/ventas`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ventaPayload),
        });
    
        if (!res.ok) {
          const errorJson = await res.json();
          alert(`Error: ${errorJson.message}\n${errorJson.stackTrace || ''}`);
          return;
        
        }
    
        const ventaCreada: VentaCreada = await res.json();
    
        showMessage(`Venta registrada correctamente. Total: $${totalVenta.toFixed(2)}`, 'success');

        
        // Limpieza de campos
        setProductos([]);
        setClienteSeleccionado("");
        setTipoVenta("Fiado");
        fetchUltimasVentas();
      //GENERACION DE TICKET 
      try {
        const ticketRes = await fetch(
          `${API_BASE}/Ticket/venta/${ventaCreada.id}`
        );
        if (!ticketRes.ok) {
          console.warn("No se pudo obtener el ticket para PDF");
          return;
        }
        const ticket = await ticketRes.json();
        generarPdfTicket(ticket);
        console.log(ticket)
      } catch (pdfErr) {
        console.error("Error al obtener/generar el ticket PDF:", pdfErr);
      }
    
      } catch (error) {
        console.error(error);
        alert("Error inesperado al guardar la venta. Intenta nuevamente.");
      }
    
    };
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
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
    onChange={(e) => setTipoVenta(e.target.value as "Contado" | "Fiado")}
  >
    <MenuItem value="Contado">Contado</MenuItem>
    <MenuItem value="Fiado">Cliente</MenuItem>
  </Select>
          </FormControl>

          {tipoVenta === "Fiado" && (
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
                    {cliente.nombre}  {cliente.observaciones}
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
          <Button variant="contained"
  onClick={handleAgregarProducto}
  sx={{ minWidth: 120 }}>
              Agregar  
          </Button>
        </Box>

        <Paper>
          <Table>
            <TableHead>
              <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>
                <TableCell>Producto</TableCell>
                <TableCell align="right">Precio</TableCell>
                <TableCell align="right">Cantidad</TableCell>
                <TableCell align="right">Subtotal</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productos.map((producto) => (
                <TableRow key={producto.id}>
                  <TableCell><strong>{producto.nombre}</strong></TableCell>
                  <TableCell align="right"><strong>${producto.precioVenta}</strong></TableCell>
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
                    ${(producto.precioVenta * producto.cantidad).toFixed(2)}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      color="error"
                      onClick={() => handleQuitarProducto(producto.id)}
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

  <TableCell align="right" colSpan={2}>
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        bgcolor: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
        color: 'black',
        px: 2, // padding horizontal más pequeño
        py: 1, // padding vertical más pequeño
        borderRadius: 2,
        fontWeight: 'bold',
        fontSize: '1.5rem', // más pequeño que 2.5rem
        boxShadow: '0 4px 20px rgba(33, 203, 243, 0.5)', // sombra suave
        border: '2px solid rgba(33, 150, 243, 0.8)',// borde azul oscuro definido

        fontFamily: "'Arial ', Gadget, sans-serif",
        gap: 1,
        userSelect: 'none',
      }}
    >
      <MonetizationOnIcon fontSize="medium" />
      ${totalVenta.toFixed(2)}
    </Box>
  </TableCell>

                
              </TableRow>
              
            </TableBody>
            
          </Table>
          
        </Paper>

        <Box textAlign="right" mt={2}>
          <Button
            variant="contained"
            color={tipoVenta === "Fiado" ? "success" : "success"}
            onClick={handleRegistrarVenta}
            disabled={productos.length === 0}
          >
            {tipoVenta === "Fiado" ? "Anotar" : "cobrar"}
          </Button>
        </Box>
        <Typography variant="h6" gutterBottom>
    Últimas 3 ventas:
  </Typography>

  <TableContainer component={Paper} sx={{ mt: 2 }}>
    <Table size="small">
      <TableHead>
        <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>
        <TableCell>Usuario</TableCell>
          <TableCell>Cliente</TableCell>
     
          <TableCell>Apellido</TableCell>
          <TableCell>Tipo</TableCell>
          <TableCell>Fecha Y Hora</TableCell>
          <TableCell>Estado</TableCell>
          <TableCell align="right">Total</TableCell>
        </TableRow>
      </TableHead>
      <TableBody >
        {ultimasVentas.length === 0 ? (
          <TableRow>
            <TableCell colSpan={4} align="center">
              No hay ventas recientes.
            </TableCell>
          </TableRow>
        ) : (
          ultimasVentas.map((venta) => (
            <TableRow key={venta.id}>
               <TableCell>{venta.usuarioNombre}</TableCell>
              <TableCell>{venta.clienteNombre || "-"}</TableCell>
             
              <TableCell>{venta.clienteObservaciones}</TableCell>
              <TableCell>{venta.tipoVenta}</TableCell>
              <TableCell>{new Date(venta.fecha).toLocaleString()}</TableCell>
              <TableCell>{venta.estado}</TableCell>
              <TableCell align="right">${venta.total.toFixed(2)}</TableCell>
            </TableRow>
          ))
          
        )}
      </TableBody>
    </Table>
  </TableContainer>

        <Button
          variant="outlined"
          sx={{
            mt: 3,
            color: "#0077b6",         // texto azul claro
            borderColor: "add8e6",   // borde azul claro
            '&:hover': {
              backgroundColor: "#add8e6",
              color: "white",
              borderColor: "#add8e6",
            },
          }}
        
          onClick={() => navigate("/dashboard")

          }
        >
          Volver al Dashboard
        </Button>
      </Container>
    );
  };

  export default VentasPage;