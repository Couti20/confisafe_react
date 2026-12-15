import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ROUTES, STORAGE_KEYS } from '../../config/constants';
import { Icon } from '../ui';
import { useAcesso } from '../../hooks/useAcesso';

const NAV_LINKS = [
  { path: '/inicial',         label: 'Painel Inicial',      icon: 'home'      },
  { path: '/controle-acesso', label: 'Controle de Acesso',  icon: 'lock'      },
  { path: '/epis',            label: 'Conformidade de EPIs',  icon: 'shield'    },
  { path: '/treinamento',     label: 'Treinamentos',        icon: 'book-open' },
  { path: '/relatorio',       label: 'Relatórios',          icon: 'activity'  },
  { path: ROUTES.GESTAO_ACESSO, label: 'Unidades e acessos',  icon: 'users', administrador: true },
  { path: '/configuracoes',   label: 'Configurações',      icon: 'user', mobile: true },
];

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { administrador, unidade } = useAcesso();
  const links = NAV_LINKS.filter((link) => (unidade || link.path === ROUTES.CONFIGURACOES)
    && (!link.administrador || administrador));
  const userEmail = sessionStorage.getItem(STORAGE_KEYS.USER_EMAIL) || '';
  const userName = userEmail.split('@')[0] || 'Usuário';
  const initials = userName.split('.').map((p) => p[0]?.toUpperCase() ?? '').join('').slice(0, 2) || 'U';

  return (
    <aside id="app-sidebar" className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Menu de navegação">
      <div className="user-info">
        <div className="user-avatar-initials">{initials}</div>
        <h2 className="user-name">{userName}</h2>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`nav-link ${location.pathname === link.path ? 'active' : ''} ${link.mobile ? 'nav-link--mobile' : ''}`}
            aria-current={location.pathname === link.path ? 'page' : undefined}
            onClick={onClose}
          >
            <Icon name={link.icon} size={20} />
            <span>{link.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
