import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
} from "@mui/material";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/ui/SideBar";
import { API_BASE } from "../api/AuthService";


interface ResumenVentaDTO {
  fecha?: string | null;
  id_cliente?: number | null;

  cantidadVentas: number;
  totalVentas: number;
  nombreCliente?: string | null;  // Nuevo
  observacionesCliente? : string | null; // Nuevo

}

interface VentaDetalleDTO {
  fecha: string;
  tipo_venta?: string;
  total: number;
  id_cliente?: number | null;
  totalVentas: number;

  cantidad: number;
}

function Reportes() {
  const { user } = useAuth();
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Datos del backend
  const [resumenPorDia, setResumenPorDia] = useState<ResumenVentaDTO[]>([]);
  const [resumenPorCliente, setResumenPorCliente] = useState<ResumenVentaDTO[]>([]);
  const [detalleVentas, setDetalleVentas] = useState<VentaDetalleDTO[]>([]);

  // Resumen diario calculado
  const [totalVentas, setTotalVentas] = useState(0);
  const [montoTotal, setMontoTotal] = useState(0);
  const [totalFiado, setTotalFiado] = useState(0);
  const [totalPagado, setTotalPagado] = useState(0);

  const fetchResumenMultiple = async () => {
    if (!desde || !hasta) {
      setError("Selecciona las fechas desde y hasta");
      return;
    }
    if (new Date(desde) > new Date(hasta)) {
      setError("'Desde' no puede ser mayor que 'Hasta'");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(
        `${API_BASE}/Ventas/resumen-multiple?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`
      );
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Error: ${res.status} ${text}`);
      }

      const data = await res.json();

      const detalle = data.detalle ?? [];
      const porDia = data.porDia ?? [];
      const porCliente = data.porCliente ?? [];

      setResumenPorDia(porDia);
      setResumenPorCliente(porCliente);
      setDetalleVentas(detalle);

      const totalVentasCount = detalle.length;
      const montoTotalSum = detalle.reduce((acc: number, v: VentaDetalleDTO) => acc + v.totalVentas, 0);

      const totalFiadoSum = detalle
        .filter((v: VentaDetalleDTO) => v.id_cliente !== null)
        .reduce((acc, v) => acc + v.totalVentas, 0);

      const totalPagadoSum = detalle
        .filter((v: VentaDetalleDTO) => v.id_cliente === null)
        .reduce((acc, v) => acc + v.totalVentas, 0);

      setTotalVentas(totalVentasCount);
      setMontoTotal(montoTotalSum);
      setTotalFiado(totalFiadoSum);
      setTotalPagado(totalPagadoSum);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
      setResumenPorDia([]);
      setResumenPorCliente([]);
      setDetalleVentas([]);
    } finally {
      setLoading(false);
    }
  };

  // Función para generar PDF
  function generarPDF() {
    const doc = new jsPDF();


    doc.setFontSize(18);
    doc.text("Reporte de Ventas", 14, 22);

    // Resumen simple
    doc.setFontSize(12);
    doc.text(`Ventas totales: ${totalVentas}`, 14, 32);
    doc.text(`Monto total: $${montoTotal.toFixed(2)}`, 14, 40);
    doc.text(`Total fiado: $${totalFiado.toFixed(2)}`, 14, 48);
    doc.text(`Total pagado: $${totalPagado.toFixed(2)}`, 14, 56);

    // Tabla Ventas por Día
    autoTable(doc, {
      startY: 65,
      head: [["Fecha", "Cant. ventas", "Total recaudado ($)"]],
      body: resumenPorDia.map((r) => [
        r.fecha ? new Date(r.fecha).toLocaleDateString() : "N/A",
        r.cantidadVentas.toString(),
        `$${r.totalVentas.toFixed(2)}`,
      ]),
    });

    // Calculamos startY para la segunda tabla, justo después de la primera
    const lastTable = (doc as any).lastAutoTable;
    const startY = lastTable ? lastTable.finalY + 10 : 65;

    // Tabla Ventas por Cliente
    autoTable(doc, {
      startY,
      head: [["Cliente","Nombre", "apellido", "Cant. ventas", "Total ventas ($)"]],
      body: resumenPorCliente.map((r) => [
        r.id_cliente != null ? r.id_cliente.toString() : "Sin cliente", 
        r.nombreCliente ?? "N/A",r.observacionesCliente ?? "",
        r.cantidadVentas.toString(),
        `$${r.totalVentas.toFixed(2)}`,
      ]),
    });

    doc.save("Reporte_Ventas.pdf");
  };
  return (
    <>
      <Navbar />
      <Box sx={{ display: "flex" }}>
        <Sidebar hideMenuItems />

        <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
          <Paper sx={{ p: 3, mb: 3 }}>

            <Typography variant="h4" gutterBottom>
              Reporte de Ventas
            </Typography>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <TextField
                label="Desde"
                type="date"
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Hasta"
                type="date"
                value={hasta}
                onChange={(e) => setHasta(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <Button
                variant="contained"
                onClick={fetchResumenMultiple}
                disabled={loading}
              >
                {loading ? "Consultando..." : "Consultar"}
              </Button>
            </Box>
          </Paper>

          {error && (
            <Typography color="error" sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}

          {!error && !loading && (
            <>

              {/* Resumen diario */}
              <Box sx={{ mb: 4 }}>
                <Paper elevation={3} sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    🧾 Resumen al periodo
                  </Typography>
                  <Typography>
                    Ventas totales: <strong>{totalVentas}</strong>
                  </Typography>
                  <Typography>
                    Total pendiente (a cuenta): <strong>${totalFiado.toFixed(2)}</strong>
                  </Typography>
                  <Typography>
                    Total pagado (al contado): <strong>${totalPagado.toFixed(2)}</strong>
                  </Typography>
                  <Typography>
                    Monto total (ventas pagadas + fiadas):{" "}
                    <strong>${montoTotal.toFixed(2)}</strong>
                  </Typography>
                </Paper>
              </Box>

              {/* Tabla resumen por día */}
              <Typography variant="h6" sx={{ mb: 1 }}>
                🗓 Ventas agrupadas por día
              </Typography>
              <TableContainer component={Paper} sx={{ mb: 4 }}>
                <Table>
                  <TableHead>
                  <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>

                      <TableCell>Fecha</TableCell>
                      <TableCell align="right">Cant. ventas</TableCell>
                      <TableCell align="right">Total venta por dia ($)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {resumenPorDia.map((r, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          {r.fecha
                            ? new Date(r.fecha).toLocaleDateString()
                            : "N/A"}
                        </TableCell>
                        <TableCell align="right">{r.cantidadVentas}</TableCell>
                        <TableCell align="right">
                          ${r.totalVentas.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Tabla resumen por cliente */}
              <Typography variant="h6" sx={{ mb: 1 }}>
                👥 Ventas agrupadas por cliente
              </Typography>
              <TableContainer component={Paper} sx={{ mb: 4 }}>
                <Table>
                  <TableHead>
                  <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>

                      <TableCell>Nombre y apellido</TableCell>
                      
                      <TableCell align="right">Cant. ventas</TableCell>
                      <TableCell align="right">Total ventas ($)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {resumenPorCliente.map((r, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          {r.nombreCliente?? (r.id_cliente !== null ? r.id_cliente : "Sin cliente")}
                          {r.observacionesCliente ? ` ${r.observacionesCliente}` : ""}
                        </TableCell>
                        
                        <TableCell align="right">{r.cantidadVentas}</TableCell>
                        <TableCell align="right">
                          ${r.totalVentas.toFixed(2)}
                        </TableCell>
                      </TableRow>

                    ))}
                    <TableRow>
                      <TableCell />
                      <TableCell align="right"><strong>Total:</strong></TableCell>
                      <TableCell align="right"><strong>${montoTotal.toFixed(2)}</strong></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <Box sx={{ textAlign: "right", mt: 2 }}>
                  <Button variant="contained" onClick={generarPDF}>
                    Generar Reporte
                  </Button>
                </Box>
              </TableContainer>
            </>
          )}
        </Box>
      </Box>
    </>
  );
}


export default Reportes;