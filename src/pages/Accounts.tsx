import React from "react";
import { Box, Typography } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/ui/SideBar";

export default function Accounts() {
    const { user } = useAuth();

    return (
        <>
            <Navbar onlyProfile />
            <Box sx={{ display: "flex" }}>
                <Sidebar hideMenuItems />

                <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
                    <Typography variant="h4" gutterBottom>
                        Hola, {user?.usuario || "Usuario"}!
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 3 }}>
                        Bienvenido a digitalArs
                    </Typography>
                </Box>
            </Box>
        </>
    );
}