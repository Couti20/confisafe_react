import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import api from '../services/api';
import '../styles/esqueci-senha.css';

const RedefinirSenha = () => {
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const linkValido = /^[A-Za-z0-9_-]{43}$/.test(token || '');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async (event) => {
    event.preventDefault();
    if (enviando) return;
    if (senha !== confirmacao) {
      setErro('As senhas precisam ser iguais.');
      return;
    }
    if (new TextEncoder().encode(senha).length > 72) {
      setErro('Use uma senha menor. O limite é de 72 bytes.');
      return;
    }

    setErro('');
    setEnviando(true);
    try {
      await api.post('/auth/recuperacao/confirmar', { token, novaSenha: senha });
      sessionStorage.clear();
      setSenha('');
      setConfirmacao('');
      setConcluido(true);
      window.history.replaceState(window.history.state, '', window.location.pathname);
    } catch (erro) {
      setErro(erro.response?.status === 400
        ? 'O link é inválido ou já expirou. Solicite outro link.'
        : 'Não foi possível alterar a senha agora. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="forgot-page">
      <div className="forgot-card">
        <Icon name="lock" size={30} />
        <h1>Criar nova senha</h1>
        {concluido ? (
          <>
            <p role="status">Senha alterada. Entre novamente para acessar sua conta.</p>
            <Link to="/login">Ir para o login</Link>
          </>
        ) : (
          <>
            {linkValido ? (
              <form className="forgot-form" onSubmit={salvar}>
                <p>Use uma senha com pelo menos 8 caracteres.</p>
                <label htmlFor="nova-senha">Nova senha</label>
                <input id="nova-senha" name="novaSenha" type="password" autoComplete="new-password" minLength={8}
                  maxLength={72} required value={senha} onChange={(event) => setSenha(event.target.value)} readOnly={enviando} />
                <label htmlFor="confirmacao-senha">Confirme a nova senha</label>
                <input id="confirmacao-senha" name="confirmacao" type="password" autoComplete="new-password" minLength={8}
                  maxLength={72} required value={confirmacao} onChange={(event) => setConfirmacao(event.target.value)}
                  readOnly={enviando} />
                {erro && <p role="alert">{erro}</p>}
                <button type="submit" disabled={enviando}>{enviando ? 'Salvando…' : 'Alterar senha'}</button>
              </form>
            ) : <p role="alert">O link está incompleto. Solicite um novo link de recuperação.</p>}
            <Link to="/esqueci-senha">Solicitar outro link</Link>
          </>
        )}
      </div>
    </main>
  );
};

export default RedefinirSenha;
