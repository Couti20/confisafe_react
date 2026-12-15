import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import HeaderAuth from './HeaderAuth';
import Sidebar from './Sidebar';
import Footer from './Footer';
import ContextoUnidade from './ContextoUnidade';

/**
 * Layout padrão das páginas autenticadas.
 * Gerencia o toggle da sidebar mobile e fecha ao navegar.
 */
const AppLayout = ({ className = '', children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Fecha a sidebar ao mudar de rota (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className={className}>
      <HeaderAuth onToggleSidebar={() => setSidebarOpen((v) => !v)} sidebarOpen={sidebarOpen} />

      {/* Overlay escuro ao abrir sidebar no mobile */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="main-content">
          <ContextoUnidade />
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default AppLayout;
