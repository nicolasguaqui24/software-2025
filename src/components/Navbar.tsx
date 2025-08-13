import React from 'react';
import { AppBar, Toolbar, Button, Typography, Box } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { drawerWidth } from "../layouts/layoutConstant";
import Avatar from '@mui/material/Avatar';


const gradient = "linear-gradient(to right, #F9FCFD, #7EBDDD)"
type NavbarProps = {
    adminPanelOpen?: boolean;
    onToggleAdminPanel?: () => void;
    onlyProfile?: boolean;
};

export default function Navbar({ adminPanelOpen = false, onToggleAdminPanel = () => { }, onlyProfile = false }: NavbarProps) {
    const navigate = useNavigate();
    const { rol, logout } = useAuth();

        
    return (
        <AppBar
            position="fixed"
            color="inherit"

            elevation={2}
            sx={{
                width: `calc(100% - ${drawerWidth}px)`,
                ml: `${drawerWidth}px`,
                zIndex: (theme) => theme.zIndex.drawer + 1,
                background: gradient,
                backgroundBlendMode: "normal", 
            }}
        >
            <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
                {/* Izquierda: botones de navegación, ocultos si onlyProfile */}
                <Box sx={{ display: "flex", gap: 2 }}>
                    {!onlyProfile && (
                        <>
                            
                           
                        </>
                    )}
                </Box>

                {/* Derecha: botón salir + rol */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Button onClick={logout} variant="contained" color="warning" disableElevation>
  Cerrar Sesión
</Button>

                    {rol && (
                        <Typography variant="body2" sx={{ fontStyle: "italic", color: "black" }}>
                            
                            Rol: {(rol)}
                        </Typography>
                    )}
                </Box>
            </Toolbar>
        </AppBar>
    );
}