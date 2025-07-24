import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./routes/PrivateRoute";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MainLayout from "./layouts/MainLayout";
import { useAuth } from "./context/AuthContext";
import Perfil from "./pages/Profile";
import Clientes from "./pages/PageNormal/clientePage";
import Ventas from "./pages/PageNormal/ventaPage";
import Productos from "./pages/PageNormal/productoPage";



function App() {
    const { isAuthenticated, rol } = useAuth();

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<MainLayout />}>
                    {/* Redirecci�n inicial */}
                    <Route
                        index
                        element={
                            isAuthenticated ? (
                                rol === "BANCO" ? (
                                    <Navigate to="/admin" replace />
                                ) : rol === "BILLETERA" ? (
                                    <Navigate to="/cuentas" replace />
                                ) : (
                                    <Navigate to="/dashboard" replace />
                                )
                            ) : (
                                <Navigate to="/login" replace />
                            )
                        }
                    />

                    {/* Rutas p�blicas */}
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />

                    <Route
                        path="dashboard"
                        element={
                            <PrivateRoute>
                                <Dashboard />   
                            </PrivateRoute>
                        }

                    >
                        <Route index element={<Dashboard />} />
                        
                    </Route>
                    <Route
                        path="admin"
                        element={
                            <PrivateRoute requiredRole="BANCO">
                                <AdminDashboard />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="perfil"
                        element={
                            <PrivateRoute>
                                <Perfil />
                            </PrivateRoute>
                        }
                    />
                    
                    <Route
                        path="ventas"
                        element={
                            <PrivateRoute>
                                <Ventas />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="productos"
                        element={
                            <PrivateRoute>
                                <Productos />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="clientes"
                        element={
                            <PrivateRoute>
                                <Clientes />
                            </PrivateRoute>
                        }   
                    />

                    
                    <Route
                        path="unauthorized"
                        element={<h2>No tienes permiso para ver esta p�gina.</h2>}
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
