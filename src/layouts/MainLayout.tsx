import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/ui/SideBar";

const drawerWidth = 240;

const MainLayout = () => {
  const { rol, isAuthenticated } = useAuth();
  const location = useLocation();
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const onToggleAdminPanel = () => setAdminPanelOpen(o => !o);

  const noNavbarRoutes = ["/login", "/register"];
  const showNavbar = isAuthenticated && !noNavbarRoutes.includes(location.pathname);
  const showSidebar = isAuthenticated && !noNavbarRoutes.includes(location.pathname);

  const navbarHeight = 64;
  const adminPanelHeight = 48;
  const paddingTop = navbarHeight + (adminPanelOpen ? adminPanelHeight : 0);

  return (
    <div>
      {showSidebar && <Sidebar />}

      <div
        style={{
          marginLeft: showSidebar ? drawerWidth : 0, // <-- aquí compensamos ancho sidebar
          paddingTop: `${paddingTop}px`, // para no quedar debajo del navbar fijo
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {showNavbar && (
          <Navbar
            adminPanelOpen={adminPanelOpen}
            onToggleAdminPanel={onToggleAdminPanel}
          />
        )}

        <main style={{ flex: 1, padding: '24px' }}>
          <Outlet />
        </main>

        <footer
    style={{
      width: '100%',
      background: 'linear-gradient(to right, #F9FCFD, #7EBDDD)',
      padding: 24,
      boxSizing: 'border-box',
    }}
  >
    {/* Para centrar el contenido dentro del footer */}
    <div style={{ maxWidth: 960, margin: '0 auto', color: 'black' }}>
      <Footer />
    </div>
  </footer>
</div>
</div>
  );
};

export default MainLayout;