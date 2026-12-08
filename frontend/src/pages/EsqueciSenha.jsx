import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import '../styles/esqueci-senha.css';

const EsqueciSenha = () => (
  <main className="forgot-page">
    <div className="forgot-card">
      <Icon name="lock" size={30} />
      <h1>Recuperar acesso</h1>
      <p>A recuperação automática está indisponível. Procure a equipe responsável pelo ConfiSafe na sua empresa para recuperar o acesso à sua conta.</p>
      <Link to="/login">Voltar para o login</Link>
    </div>
  </main>
);

export default EsqueciSenha;
