import React, {useContext} from 'react';

import { Drawer, List, ListItem, ListItemButton, ListItemText, Toolbar, Divider, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { drawerWidth } from "../../layouts/layoutConstant";
import { AuthContext } from "../../context/AuthContext";
import { useAuth } from '../../context/AuthContext';


type SidebarProps = {
    hideMenuItems?: boolean;
};

export default function Sidebar({ hideMenuItems = false }: SidebarProps) {
    const navigate = useNavigate();
    const { token, rol } = useAuth();
    const esAdmin = rol === "ADMIN";

    return (
        <Drawer
            variant="permanent"
            anchor="left"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: {
                    width: drawerWidth,
                    boxSizing: "border-box",
                    background: "linear-gradient(to left, #F9FCFD, #7EBDDD)"
                },
            }}
        >
            <Toolbar />

            <Box sx={{ p: 2, textAlign: "center" }}>
                <img src="/logoCent.png" alt="Logo" style={{ width: "80%", height: "auto" }} />
            </Box>

            <Divider />

            <List>
        <ListItem disablePadding>
          <ListItemButton onClick={() => navigate("/dashboard")}>
            <ListItemText primary="Volver al Dashboard" />
          </ListItemButton>
        </ListItem>

        {esAdmin && (
          <>
            <ListItem disablePadding>
              <ListItemButton onClick={() => navigate("/AdminDashboard")}>
                <ListItemText primary="Ver Usuarios" />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding>
              <ListItemButton onClick={() => navigate("/panel")}>
                <ListItemText primary="Panel Administrador" />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding>
              <ListItemButton onClick={() => navigate("/reportes")}>
                <ListItemText primary="Reportes" />
              </ListItemButton>
            </ListItem>
            

            <ListItem disablePadding>
  <ListItemButton>
    <ListItemText primary="Backup BD" />
  </ListItemButton>
</ListItem>
          </>
        )}
      </List>
        </Drawer>
    );
}