import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import { Grid, useTheme } from "@mui/material";
import Card from "@mui/material/Card";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/ui/SideBar";
import { drawerWidth } from "../layouts/layoutConstant";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  const acciones = [
    { titulo: "Hacer Venta", descripcion: "Registrar una venta al instante.", ruta: "/ventas" },
    { titulo: "Cargar Productos", descripcion: "Agregar productos al inventario.", ruta: "/productos" },
    { titulo: "Clientes", descripcion: "Ver y editar clientes frecuentes.", ruta: "/clientes" },
    { titulo: "Historial de Ventas", descripcion: "Consultar ventas anteriores.", ruta: "/historial" },
    { titulo: "Estadísticas", descripcion: "Visualizar estadísticas del negocio.", ruta: "/estadisticas" },
    { titulo: "MovimientoInterno", descripcion: "Movimiento interno ", ruta: "/movimientoInterno" },
    { titulo: "Configuración", descripcion: "Modificar ajustes generales.", ruta: "/configuracion" },
  ];  

  return (
    <>
      <Navbar />
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          minHeight: "100vh",
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Typography variant="h4" gutterBottom>
          Panel Principal del Kiosco
        </Typography>

        <Grid container spacing={3}>
          {acciones.map((accion, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  p: 2,
                  boxShadow: 3,
                  borderRadius: 2,
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    {accion.titulo}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {accion.descripcion}
                  </Typography>
                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    onClick={() => navigate(accion.ruta)}
                  >
                    Ir
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </>
  );
};

export default Dashboard;