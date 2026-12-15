import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';
import '../../styles/header-publico.css';

export default function HeaderPublico() {
  return (
    <header className="publico-cabecalho">
      <div className="publico-cabecalho-conteudo">
        <Link to="/servicos" className="publico-marca">
          <span className="publico-marca-icone"><Icon name="shield" size={21} /></span>
          <span>Confi<span>Safe</span></span>
        </Link>
        <nav className="publico-navegacao" aria-label="Navegação principal">
          <NavLink to="/servicos" className="publico-nav-inicio">Início</NavLink>
          <NavLink to="/contato">Contato</NavLink>
        </nav>
        <Link to="/login" className="publico-entrar">Entrar</Link>
      </div>
    </header>
  );
}
