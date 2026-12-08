import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import authService from '../services/authService';
import '../styles/login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    setError('');
    setLoading(true);

    try {
      await authService.login(email.trim(), senha);
      navigate(location.state?.from || '/inicial', { replace: true });
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-branding">
        <Link to="/servicos" className="login-wordmark">
          <span className="login-mark"><Icon name="shield" size={24} /></span>
          <span>Confi<span>Safe</span></span>
        </Link>

        <div className="login-brand-intro">
          <h2>Gestão de segurança em espaços confinados</h2>
          <p>Acompanhe o controle de acesso, os EPIs e os treinamentos da sua equipe.</p>
        </div>
      </div>

      <div className="login-form-section">
        <div className="login-card">
          <h1>Entrar no ConfiSafe</h1>
          <p className="login-subtitle">Use o e-mail e a senha da sua conta corporativa.</p>

          <form onSubmit={handleSubmit} className="login-form" aria-busy={loading}>
            <div className="login-field">
              <label htmlFor="login-email">E-mail corporativo</label>
              <input
                type="email"
                id="login-email"
                name="email"
                autoComplete="username"
                value={email}
                onChange={(event) => { setEmail(event.target.value); setError(''); }}
                placeholder="nome@empresa.com.br"
                required
                readOnly={loading}
              />
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Senha</label>
              <div className="login-password">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  name="senha"
                  autoComplete="current-password"
                  value={senha}
                  onChange={(event) => { setSenha(event.target.value); setError(''); }}
                  required
                  readOnly={loading}
                />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                  <span className="login-visually-hidden"> senha</span>
                </button>
              </div>
              <Link to="/esqueci-senha" className="login-help">Esqueci minha senha</Link>
            </div>

            {error && <p className="login-error" role="alert">{error}</p>}

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? 'Entrando…' : 'Entrar'}
              <Icon name="login" size={18} />
            </button>
          </form>

          <p className="login-register">
            Primeira vez aqui? <Link to="/cadastro">Criar conta empresarial</Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Login;
