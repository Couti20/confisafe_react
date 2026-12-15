import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ConfirmDialog } from '../ui';
import ContextoUnidade from './ContextoUnidade';

const HeaderAuth = ({ onToggleSidebar, sidebarOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/login');
  };

  return (
    <>
      <header className="navbar navbar--app">
        <div className="logo">
          <Link to="/inicial">
            <span className="conf">Confi</span>
            <span className="safe">Safe</span>
          </Link>
        </div>

        <ContextoUnidade />

        <nav className="menu" aria-label="Menu da conta">
          <Link
            to="/inicial"
            className={location.pathname === '/inicial' ? 'active' : ''}
          >
            Início
          </Link>
          <Link
            to="/configuracoes"
            className={location.pathname === '/configuracoes' ? 'active' : ''}
          >
            Configurações
          </Link>
          <button className="btn-logout" onClick={() => setShowLogoutConfirm(true)}>
            Sair
          </button>
        </nav>

        <button
          className={`menu-toggle ${sidebarOpen ? 'open' : ''}`}
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-controls="app-sidebar"
          aria-expanded={sidebarOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </header>

      <ConfirmDialog
        open={showLogoutConfirm}
        title="Sair do sistema"
        message="Deseja realmente encerrar sua sessão?"
        confirmLabel="Sair"
        cancelLabel="Cancelar"
        variant="warning"
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </>
  );
};

export default HeaderAuth;
