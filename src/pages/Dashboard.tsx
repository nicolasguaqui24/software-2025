import React from "react";
import { Box, Card, CardActionArea, CardContent, Typography, Badge } from "@mui/material";
import { useNavigate } from "react-router-dom";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import InventoryIcon from "@mui/icons-material/Inventory";
import PeopleIcon from "@mui/icons-material/People";
import CategoryIcon from "@mui/icons-material/Category";
import PaymentIcon from "@mui/icons-material/Payment";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import Navbar from "../components/Navbar";
import Sidebar from "../components/ui/SideBar";
import { drawerWidth } from "../layouts/layoutConstant";

// Mapa de iconos por título
const iconMap: Record<string, React.ReactNode> = {
  "Hacer Venta": <ShoppingCartIcon fontSize="large" color="primary" />,
  "Cargar Productos": <InventoryIcon fontSize="large" color="primary" />,
  Clientes: <PeopleIcon fontSize="large" color="primary" />,
  Categoria: <CategoryIcon fontSize="large" color="primary" />,
  PagoFiado: <PaymentIcon fontSize="large" color="primary" />,
  MovimientoInterno: <AccountBalanceWalletIcon fontSize="large" color="primary" />,
  Provedores: <LocalShippingIcon fontSize="large" color="primary" />,
};

type Accion = {
  titulo: string;
  descripcion: string;
  ruta: string;
  badge?: number;
};

const acciones: Accion[] = [
  { titulo: "Hacer Venta", descripcion: "Registrar una venta.", ruta: "/ventas" },
  { titulo: "Cargar Productos", descripcion: "Agregar productos al inventario.", ruta: "/productos" },
  { titulo: "Clientes", descripcion: "Ver y editar clientes frecuentes.", ruta: "/clientes" },
  { titulo: "Categoria", descripcion: "Agregar una categoria de mercaderia.", ruta: "/categorias" },
  { titulo: "PagoFiado", descripcion: "Generar un pago.", ruta: "/pagofiado"},
  { titulo: "Provedores", descripcion: "Agregar un provedor.", ruta: "/provedores" },
  { titulo: "MovimientoInterno", descripcion: "Movimientointerno", ruta: "/movimientoInterno" },
 
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
         
          mt: "0", // Altura del Navbar
        }}
      >
        <Typography variant="h4" gutterBottom>
          Panel Principal 
        </Typography>

        <Box
          sx={{
            mt: 2,
            display: "grid",
            gap: 3,
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          }}
        >
          {acciones.map((accion) => (
            <Card
              key={accion.ruta}
              elevation={6}
              sx={{
                borderRadius: 2,
                transition: "transform .2s, box-shadow .2s",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: 8,
                },
              }}
            >
              <CardActionArea onClick={() => navigate(accion.ruta)} sx={{ p: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Badge
                    badgeContent={accion.badge}
                    color="warning"
                    overlap="circular"
                    invisible={!accion.badge}
                  >
                    {iconMap[accion.titulo] || <ArrowForwardIosIcon />}
                  </Badge>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {accion.titulo}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {accion.descripcion}
                    </Typography>
                  </Box>
                  <ArrowForwardIosIcon fontSize="small" color="action" />
                </Box>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      </Box>
    </>
  );
};

export default Dashboard;