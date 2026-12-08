import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import api from '../services/api';
import '../styles/esqueci-senha.css';

const EsqueciSenha = () => {
  const [disponivel, setDisponivel] = useState(null);
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    api.get('/auth/recuperacao/status')
      .then(({ data }) => { if (ativo) setDisponivel(data.disponivel === true); })
      .catch(() => { if (ativo) setDisponivel(false); });
    return () => { ativo = false; };
  }, []);

  const solicitar = async (event) => {
    event.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErro('');
    try {
      await api.post('/auth/recuperacao/solicitar', { email: email.trim() });
      setEnviado(true);
    } catch {
      setErro('Não foi possível fazer a solicitação. Tente novamente em instantes.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="forgot-page">
      <div className="forgot-card">
        <Icon name="lock" size={30} />
        <h1>Recuperar acesso</h1>
        {disponivel === null && <p role="status">Verificando disponibilidade…</p>}
        {disponivel === false && (
          <p>A recuperação por e-mail está indisponível. Procure a equipe responsável pelo ConfiSafe na sua empresa.</p>
        )}
        {disponivel && (enviado ? (
          <p role="status">Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha. Confira também a caixa de spam.</p>
        ) : (
          <form className="forgot-form" onSubmit={solicitar}>
            <p>Informe o e-mail da sua conta para receber o link de recuperação.</p>
            <label htmlFor="recuperacao-email">E-mail da conta</label>
            <input id="recuperacao-email" name="email" type="email" autoComplete="email" maxLength={254}
              required value={email} onChange={(event) => setEmail(event.target.value)} readOnly={enviando} />
            {erro && <p role="alert">{erro}</p>}
            <button type="submit" disabled={enviando}>{enviando ? 'Solicitando…' : 'Solicitar link'}</button>
          </form>
        ))}
        <Link to="/login">Voltar para o login</Link>
      </div>
    </main>
  );
};

export default EsqueciSenha;
