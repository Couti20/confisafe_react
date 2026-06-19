import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../config/constants';
import { authService } from '../services';

/**
 * Página 404 - exibida quando nenhuma rota corresponde à URL.
 * Direciona o usuário de volta para um destino válido conforme o login.
 */
const NotFound = () => {
  const destino = authService.isAuthenticated()
    ? ROUTES.INICIAL
    : ROUTES.SERVICOS;

  return (
    <div className="notfound">
      <div className="notfound-content">
        <span className="notfound-code">404</span>
        <h1 className="notfound-title">Página não encontrada</h1>
        <p className="notfound-text">
          A página que você procura não existe ou foi movida.
        </p>
        <Link to={destino} className="btn-primary">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
