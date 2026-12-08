import React, { useEffect, useState } from 'react';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
import { Icon, PageSkeleton } from '../components/ui';
import { useProfile } from '../hooks';
import '../styles/configuracoes.css';

const SENHAS_VAZIAS = { atual: '', nova: '', confirmacao: '' };

function camposDoPerfil(perfil) {
  return {
    nomeCompleto: perfil.nomeCompleto ?? '',
    departamento: perfil.departamento ?? '',
    telefone: perfil.telefone ?? '',
    ramal: perfil.ramal ?? '',
  };
}

export default function Configuracoes() {
  const { perfil, loading, error, refresh, updatePerfil, changePassword } = useProfile();
  const [secao, setSecao] = useState('perfil');
  const [form, setForm] = useState(() => camposDoPerfil(perfil));
  const [senhas, setSenhas] = useState(SENHAS_VAZIAS);
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [mensagemPerfil, setMensagemPerfil] = useState(null);
  const [mensagemSenha, setMensagemSenha] = useState(null);

  useEffect(() => {
    setForm(camposDoPerfil(perfil));
  }, [perfil]);

  async function salvarPerfil(event) {
    event.preventDefault();
    if (salvandoPerfil) return;
    const dados = Object.fromEntries(Object.entries(form).map(([campo, valor]) => [campo, valor.trim()]));
    if (!dados.nomeCompleto) {
      setMensagemPerfil({ erro: true, texto: 'Informe o nome completo.' });
      return;
    }
    setSalvandoPerfil(true);
    setMensagemPerfil(null);
    try {
      await updatePerfil(dados);
      setMensagemPerfil({ texto: 'Perfil atualizado.' });
    } catch (erro) {
      setMensagemPerfil({ erro: true,
        texto: erro.response?.data?.erro || 'Não foi possível salvar o perfil. Confira os campos e tente novamente.' });
    } finally {
      setSalvandoPerfil(false);
    }
  }

  async function salvarSenha(event) {
    event.preventDefault();
    if (salvandoSenha) return;
    if (senhas.nova !== senhas.confirmacao) {
      setMensagemSenha({ erro: true, texto: 'A confirmação deve ser igual à nova senha.' });
      return;
    }
    setSalvandoSenha(true);
    setMensagemSenha(null);
    try {
      await changePassword({ senhaAtual: senhas.atual, novaSenha: senhas.nova });
      setSenhas(SENHAS_VAZIAS);
      setMensagemSenha({ texto: 'Senha alterada.' });
    } catch (erro) {
      setMensagemSenha({ erro: true,
        texto: erro.response?.data?.erro || 'Não foi possível alterar a senha. Tente novamente.' });
    } finally {
      setSalvandoSenha(false);
    }
  }

  const alterado = Object.entries(camposDoPerfil(perfil)).some(([campo, valor]) => form[campo] !== valor);

  return (
    <AppLayout className="page-configuracoes">
      <div className="configuracoes-gestao">
        <PageHeader title="Configurações" description="Atualize seus dados de perfil ou altere a senha da sua conta." />

        {loading ? <PageSkeleton /> : error ? (
          <div className="configuracoes-cartao">
            <p role="alert">Não foi possível carregar o perfil.</p>
            <button type="button" className="configuracoes-botao" onClick={refresh}>Tentar novamente</button>
          </div>
        ) : (
          <>
            <nav className="configuracoes-navegacao" aria-label="Seções de configuração">
              <button type="button" aria-pressed={secao === 'perfil'} disabled={salvandoSenha}
                onClick={() => {
                  setSecao('perfil');
                  setSenhas(SENHAS_VAZIAS);
                  setMensagemSenha(null);
                }}>
                <Icon name="user" size={18} /> Perfil
              </button>
              <button type="button" aria-pressed={secao === 'seguranca'} disabled={salvandoPerfil} onClick={() => setSecao('seguranca')}>
                <Icon name="lock" size={18} /> Segurança
              </button>
            </nav>

            {secao === 'perfil' ? (
              <section className="configuracoes-cartao" aria-labelledby="configuracoes-perfil">
                <h2 id="configuracoes-perfil">Dados do perfil</h2>
                <dl className="configuracoes-conta">
                  <div><dt>E-mail da conta</dt><dd>{perfil.email || '—'}</dd></div>
                  <div><dt>Cargo</dt><dd>{perfil.cargo || '—'}</dd></div>
                </dl>
                <form onSubmit={salvarPerfil}>
                  <div className="configuracoes-campos">
                    {[
                      ['nomeCompleto', 'Nome completo', 'text', 'name', 255],
                      ['departamento', 'Departamento', 'text', 'off', 255],
                      ['telefone', 'Telefone', 'tel', 'tel', 64],
                      ['ramal', 'Ramal', 'text', 'tel-extension', 32],
                    ].map(([campo, label, type, autoComplete, maxLength]) => (
                      <div key={campo}>
                        <label htmlFor={`perfil-${campo}`}>{label}</label>
                        <input id={`perfil-${campo}`} type={type} autoComplete={autoComplete} maxLength={maxLength}
                          readOnly={salvandoPerfil} required={campo === 'nomeCompleto'} value={form[campo]}
                          onChange={(event) => {
                            setMensagemPerfil(null);
                            setForm((anterior) => ({ ...anterior, [campo]: event.target.value }));
                          }} />
                      </div>
                    ))}
                  </div>
                  {mensagemPerfil && <p className="configuracoes-mensagem" role={mensagemPerfil.erro ? 'alert' : 'status'}>{mensagemPerfil.texto}</p>}
                  <div className="configuracoes-acoes">
                    <button type="button" className="configuracoes-botao" disabled={!alterado || salvandoPerfil}
                      onClick={() => { setMensagemPerfil(null); setForm(camposDoPerfil(perfil)); }}>Descartar alterações</button>
                    <button type="submit" className="configuracoes-botao configuracoes-botao--primario"
                      disabled={!alterado || salvandoPerfil}>{salvandoPerfil ? 'Salvando…' : 'Salvar perfil'}</button>
                  </div>
                </form>
              </section>
            ) : (
              <section className="configuracoes-cartao" aria-labelledby="configuracoes-seguranca">
                <h2 id="configuracoes-seguranca">Alterar senha</h2>
                <p>Escolha uma senha com pelo menos 8 caracteres.</p>
                <form onSubmit={salvarSenha}>
                  <div className="configuracoes-campos configuracoes-campos--senha">
                    {[
                      ['atual', 'Senha atual', 'current-password'],
                      ['nova', 'Nova senha', 'new-password'],
                      ['confirmacao', 'Confirme a nova senha', 'new-password'],
                    ].map(([campo, label, autoComplete]) => (
                      <div key={campo}>
                        <label htmlFor={`senha-${campo}`}>{label}</label>
                        <input id={`senha-${campo}`} type="password" autoComplete={autoComplete} required
                          readOnly={salvandoSenha} minLength={campo === 'atual' ? undefined : 8} value={senhas[campo]}
                          onChange={(event) => {
                            setMensagemSenha(null);
                            setSenhas((anterior) => ({ ...anterior, [campo]: event.target.value }));
                          }} />
                      </div>
                    ))}
                  </div>
                  {mensagemSenha && <p className="configuracoes-mensagem" role={mensagemSenha.erro ? 'alert' : 'status'}>{mensagemSenha.texto}</p>}
                  <div className="configuracoes-acoes">
                    <button type="submit" className="configuracoes-botao configuracoes-botao--primario" disabled={salvandoSenha}>
                      {salvandoSenha ? 'Alterando…' : 'Alterar senha'}
                    </button>
                  </div>
                </form>
              </section>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
