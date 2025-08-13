import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./routes/PrivateRoute";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MainLayout from "./layouts/MainLayout";
import { useAuth } from "./context/AuthContext";
import Panel from "./pages/Panel";
import Clientes from "./pages/PageNormal/clientePage";
import Ventas from "./pages/PageNormal/ventaPage";
import Productos from "./pages/PageNormal/productoPage";
import PagoFiado from "./pages/PageNormal/pagoFiadoPage";
import Categoria from "./pages/PageNormal/categoriaPage";
import Proveedor from "./pages/PageNormal/provedorePage";
import MovimientoInterno from "./pages/PageNormal/MovimientoInterno";
import ModificarProducto from "./pages/PageNormal/ModificarProducto"; // importa el componente correcto

import Reportes from "./pages/Reportes";


function App() {
    
    const { isAuthenticated, rol } = useAuth();
    const normalizedRol = (rol || "").toUpperCase();
    
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<MainLayout />}>
                    {/* Redirección inicial */}
                    <Route
                        index
                        element={
                            isAuthenticated ? (
                                rol === "ADMIN"
                                    ? <Navigate to="/panel" replace />
                                    : <Navigate to="/dashboard" replace />
                            ) : (
                                <Navigate to="/login" replace />
                            )
                        }
                    />

                    {/* Rutas públicas */}
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />

                    {/* Rutas */}
                    <Route  path="dashboard" element={ 
                    <PrivateRoute>
                        <Dashboard />
                    </PrivateRoute>}/>

                    <Route  path="panel" element={      
                    <PrivateRoute requiredRole="ADMIN">
                        <Panel />
                    </PrivateRoute>}/>

                
                    <Route path="ventas" element={
                    <PrivateRoute>
                        <Ventas />
                    </PrivateRoute>}/>

                    <Route path="productos" element={
                    <PrivateRoute>
                         <Productos />
                    </PrivateRoute>}/>

                    <Route path="clientes"element={
                    <PrivateRoute>
                            <Clientes />
                    </PrivateRoute> }/>

                    <Route path="pagoFiado" element={
                    <PrivateRoute>
                            <PagoFiado />
                    </PrivateRoute>}/>
                        {/* Rutas  PRIVADA SOLO ADMIN*/}
                    <Route path="AdminDashboard" element={
                     <PrivateRoute requiredRole="ADMIN">
                            <AdminDashboard />
                     </PrivateRoute> }  />

                    <Route path="categorias" element={
                    <PrivateRoute>
                        <Categoria />
                    </PrivateRoute>} />

                    <Route path="provedores" element={
                    <PrivateRoute>
                        <Proveedor />
                    </PrivateRoute>} />
                    
                    <Route path="modificar-producto" element={
                    <PrivateRoute>
                        <ModificarProducto />
                    </PrivateRoute>} />
                    <Route path="movimientoInterno" element={
                    <PrivateRoute>
                        <MovimientoInterno />
                    </PrivateRoute>} />
                    <Route  path="reportes" element={      
                    <PrivateRoute>
                        <Reportes />
                    </PrivateRoute>}/>

                    

                    {/* Página para acceso denegado */}
                    <Route path="unauthorized" element={<h2>No tienes permiso para ver esta página.</h2>} />

                    {/* catch */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;