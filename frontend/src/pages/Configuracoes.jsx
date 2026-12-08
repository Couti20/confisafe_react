import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AppLayout from '../components/Layout/AppLayout';
import { ConfirmDialog, PageSkeleton } from '../components/ui';
import { useProfile } from '../hooks';
import '../styles/configuracoes.css';

const Configuracoes = () => {
  const navigate = useNavigate();
  const { perfil, loading, error, updatePerfil, changePassword } = useProfile();

  const [activeTab, setActiveTab] = useState('perfil');
  const [confirm, setConfirm] = useState({ open: false, type: null });

  // Form local — inicializado quando o perfil carrega
  const [form, setForm] = useState({
    nomeCompleto: '',
    telefone: '',
    ramal: '',
    departamento: '',
  });

  const [senhaForm, setSenhaForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [senhaErrors, setSenhaErrors] = useState({});

  const [notificacoes, setNotificacoes] = useState({
    emailAlertas: true,
    emailRelatorios: true,
    emailTreinamentos: true,
    pushNotifications: true,
    soundAlerts: false,
  });

  const [sistema, setSistema] = useState({
    theme: 'light',
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
  });

  const [sessions] = useState([
    { id: 1, name: 'Navegador Atual', device: 'Chrome - Desktop', location: 'Brasil', time: 'Agora', status: 'Ativa', icon: '💻' },
    { id: 2, name: 'Dispositivo Móvel', device: 'Safari - iPhone', location: 'Brasil', time: 'Há 2 horas', status: 'Ativa', icon: '📱' },
  ]);

  // Sincroniza form local quando o perfil API carrega
  useEffect(() => {
    if (perfil.nomeCompleto) {
      setForm({
        nomeCompleto: perfil.nomeCompleto,
        telefone: perfil.telefone || '',
        ramal: perfil.ramal || '',
        departamento: perfil.departamento || '',
      });
    }
  }, [perfil]);

  // -----------------------------------------------------------------------
  // Perfil
  // -----------------------------------------------------------------------
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSavePerfil = async () => {
    if (!form.nomeCompleto.trim()) {
      toast.error('O nome não pode estar vazio.');
      return;
    }
    const toastId = toast.loading('Salvando perfil...');
    try {
      await updatePerfil(form);
      toast.success('Perfil salvo com sucesso!', { id: toastId });
    } catch (e) {
      toast.error('Erro ao salvar perfil. Tente novamente.', { id: toastId });
    }
  };

  const handleCancelPerfil = () => {
    setForm({
      nomeCompleto: perfil.nomeCompleto || '',
      telefone: perfil.telefone || '',
      ramal: perfil.ramal || '',
      departamento: perfil.departamento || '',
    });
    toast('Alterações descartadas.', { icon: '↩️' });
  };

  // Avatar com iniciais
  const initials = (form.nomeCompleto || perfil.nomeCompleto || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // -----------------------------------------------------------------------
  // Senha
  // -----------------------------------------------------------------------
  const validateSenha = () => {
    const errors = {};
    if (!senhaForm.currentPassword) errors.currentPassword = 'Informe a senha atual';
    if (!senhaForm.newPassword) errors.newPassword = 'Informe a nova senha';
    else if (senhaForm.newPassword.length < 8) errors.newPassword = 'Mínimo 8 caracteres';
    if (!senhaForm.confirmPassword) errors.confirmPassword = 'Confirme a nova senha';
    else if (senhaForm.newPassword !== senhaForm.confirmPassword) errors.confirmPassword = 'As senhas não conferem';
    return errors;
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const errors = validateSenha();
    if (Object.keys(errors).length > 0) {
      setSenhaErrors(errors);
      return;
    }
    setSenhaErrors({});
    const toastId = toast.loading('Alterando senha...');
    try {
      await changePassword({ senhaAtual: senhaForm.currentPassword, novaSenha: senhaForm.newPassword });
      toast.success('Senha alterada. Entre com a nova senha.', { id: toastId });
      sessionStorage.clear();
      navigate('/login', { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.erro || 'Erro ao alterar senha. Tente novamente.';
      toast.error(msg, { id: toastId });
    }
  };

  const handleSenhaChange = (e) => {
    const { name, value } = e.target;
    setSenhaForm((prev) => ({ ...prev, [name]: value }));
    setSenhaErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // -----------------------------------------------------------------------
  // Notificações e Sistema
  // -----------------------------------------------------------------------
  const handleToggleNotificacao = (key) => setNotificacoes((prev) => ({ ...prev, [key]: !prev[key] }));
  const handleSaveNotificacoes = () => toast.success('Preferências de notificação salvas!');
  const handleSistemaChange = (e) => setSistema((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSaveSistema = () => toast.success('Preferências do sistema salvas!');
  const handleExportData = () => toast.success('Seus dados foram exportados para download!');
  const handleRevokeSession = (id) => toast.success(`Sessão #${id} encerrada!`);
  const handleEnable2FA = () => toast('Funcionalidade de 2FA em breve.', { icon: '🔐' });

  // -----------------------------------------------------------------------
  // Conta
  // -----------------------------------------------------------------------
  const handleDeactivateAccount = () => setConfirm({ open: true, type: 'deactivate' });
  const handleDeleteAccount = () => setConfirm({ open: true, type: 'delete' });

  const handleConfirmAction = () => {
    if (confirm.type === 'deactivate') {
      setConfirm({ open: false, type: null });
      toast.success('Conta desativada com sucesso!');
    } else if (confirm.type === 'delete') {
      setConfirm({ open: false, type: null });
      toast.success('Conta excluída permanentemente.');
      navigate('/login');
    }
  };

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  if (loading) return <AppLayout className="page-configuracoes"><PageSkeleton /></AppLayout>;
  if (error) return <AppLayout className="page-configuracoes"><p className="page-error">Erro ao carregar perfil: {error}</p></AppLayout>;

  return (
    <AppLayout className="page-configuracoes">
      <div className="page-header">
        <h2>Configurações do Sistema</h2>
        <p>Personalize suas preferências e gerencie sua conta</p>
      </div>

      <div className="tabs-section">
        <div className="tabs-header">
          {['perfil', 'notificacoes', 'seguranca', 'sistema'].map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {{ perfil: 'Perfil', notificacoes: 'Notificações', seguranca: 'Segurança', sistema: 'Sistema' }[tab]}
            </button>
          ))}
        </div>

        {/* ── Perfil ── */}
        {activeTab === 'perfil' && (
          <div className="tab-content active">
            <div className="config-section">
              <h3 className="section-title">Informações Pessoais</h3>
              <form className="config-form" onSubmit={(e) => e.preventDefault()}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="nomeCompleto">Nome Completo</label>
                    <input type="text" id="nomeCompleto" name="nomeCompleto" value={form.nomeCompleto} onChange={handleFormChange} />
                  </div>
                  <div className="form-group">
                    <label>E-mail</label>
                    <input type="email" value={perfil.email} readOnly className="input-readonly" />
                    <small>O e-mail não pode ser alterado.</small>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Cargo</label>
                    <input type="text" value={perfil.cargo || '—'} readOnly className="input-readonly" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="departamento">Departamento</label>
                    <select id="departamento" name="departamento" value={form.departamento} onChange={handleFormChange}>
                      <option value="">— Selecione —</option>
                      <option value="seguranca">Segurança do Trabalho</option>
                      <option value="producao">Produção</option>
                      <option value="manutencao">Manutenção</option>
                      <option value="administrativo">Administrativo</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="telefone">Telefone</label>
                    <input type="tel" id="telefone" name="telefone" value={form.telefone} onChange={handleFormChange} placeholder="(11) 98765-4321" maxLength="15" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="ramal">Ramal</label>
                    <input type="text" id="ramal" name="ramal" value={form.ramal} onChange={handleFormChange} placeholder="2345" />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={handleCancelPerfil}>Cancelar</button>
                  <button type="button" className="btn-primary" onClick={handleSavePerfil}>Salvar Alterações</button>
                </div>
              </form>
            </div>

            {/* Avatar */}
            <div className="config-section">
              <h3 className="section-title">Foto de Perfil</h3>
              <div className="avatar-upload">
                <div className="avatar-preview avatar-preview--initials">{initials}</div>
                <div className="avatar-actions">
                  <label htmlFor="avatarInput" className="btn-secondary">Escolher Imagem</label>
                  <input type="file" id="avatarInput" accept="image/*" style={{ display: 'none' }} />
                  <p className="avatar-hint">PNG, JPG ou JPEG. Máximo 2MB.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Notificações ── */}
        {activeTab === 'notificacoes' && (
          <div className="tab-content active">
            <div className="config-section">
              <h3 className="section-title">Preferências de Notificação</h3>
              <div className="notification-group">
                <h4>📧 E-mail</h4>
                {[
                  { key: 'emailAlertas', label: 'Alertas de Segurança', desc: 'Notificações sobre alertas críticos de EPIs e acessos' },
                  { key: 'emailRelatorios', label: 'Relatórios Semanais', desc: 'Resumo semanal das atividades e conformidade' },
                  { key: 'emailTreinamentos', label: 'Vencimento de Treinamentos', desc: 'Avisos sobre certificados próximos do vencimento' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="notification-item">
                    <div className="notification-info"><strong>{label}</strong><p>{desc}</p></div>
                    <label className="toggle">
                      <input type="checkbox" checked={notificacoes[key]} onChange={() => handleToggleNotificacao(key)} />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                ))}
              </div>
              <div className="notification-group">
                <h4>🔔 Sistema</h4>
                {[
                  { key: 'pushNotifications', label: 'Notificações Push', desc: 'Alertas em tempo real no navegador' },
                  { key: 'soundAlerts', label: 'Sons de Alerta', desc: 'Reproduzir som ao receber notificações importantes' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="notification-item">
                    <div className="notification-info"><strong>{label}</strong><p>{desc}</p></div>
                    <label className="toggle">
                      <input type="checkbox" checked={notificacoes[key]} onChange={() => handleToggleNotificacao(key)} />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                ))}
              </div>
              <div className="form-actions">
                <button type="button" className="btn-primary" onClick={handleSaveNotificacoes}>Salvar Preferências</button>
              </div>
            </div>
          </div>
        )}

        {/* ── Segurança ── */}
        {activeTab === 'seguranca' && (
          <div className="tab-content active">
            <div className="config-section">
              <h3 className="section-title">Alterar Senha</h3>
              <form className="config-form" onSubmit={handleChangePassword}>
                {[
                  { name: 'currentPassword', label: 'Senha Atual', placeholder: 'Digite sua senha atual' },
                  { name: 'newPassword', label: 'Nova Senha', placeholder: 'Mínimo 8 caracteres' },
                  { name: 'confirmPassword', label: 'Confirmar Nova Senha', placeholder: 'Repita a nova senha' },
                ].map(({ name, label, placeholder }) => (
                  <div key={name} className="form-group">
                    <label htmlFor={name}>{label}</label>
                    <input
                      type="password"
                      id={name}
                      name={name}
                      placeholder={placeholder}
                      value={senhaForm[name]}
                      onChange={handleSenhaChange}
                      className={senhaErrors[name] ? 'form-input--error' : ''}
                    />
                    {senhaErrors[name] && <span className="form-error">{senhaErrors[name]}</span>}
                  </div>
                ))}
                <div className="form-actions">
                  <button type="submit" className="btn-primary">Alterar Senha</button>
                </div>
              </form>
            </div>

            <div className="config-section">
              <h3 className="section-title">Sessões Ativas</h3>
              <div className="sessions-list">
                {sessions.map((session) => (
                  <div className="session-item" key={session.id}>
                    <div className="session-icon">{session.icon}</div>
                    <div className="session-info">
                      <strong>{session.name}</strong>
                      <p>{session.device}</p>
                      <small>{session.location} · {session.time}</small>
                    </div>
                    <span className="session-badge">{session.status}</span>
                    {session.id !== 1 && (
                      <button type="button" className="btn-danger btn-small" onClick={() => handleRevokeSession(session.id)}>
                        Encerrar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="config-section">
              <h3 className="section-title">Autenticação em Dois Fatores</h3>
              <div className="security-feature">
                <div className="feature-info">
                  <strong>2FA não ativado</strong>
                  <p>Adicione uma camada extra de segurança à sua conta</p>
                </div>
                <button type="button" className="btn-secondary" onClick={handleEnable2FA}>Ativar 2FA</button>
              </div>
            </div>
          </div>
        )}

        {/* ── Sistema ── */}
        {activeTab === 'sistema' && (
          <div className="tab-content active">
            <div className="config-section">
              <h3 className="section-title">Preferências de Exibição</h3>
              <div className="system-options">
                {[
                  { name: 'theme', label: 'Tema', desc: 'Escolha o tema da interface', options: [['light', 'Claro'], ['dark', 'Escuro'], ['auto', 'Automático']] },
                  { name: 'language', label: 'Idioma', desc: 'Idioma do sistema', options: [['pt-BR', 'Português (Brasil)'], ['en-US', 'English (US)'], ['es-ES', 'Español']] },
                  { name: 'timezone', label: 'Fuso Horário', desc: 'Ajuste automático de horários', options: [['America/Sao_Paulo', 'Brasília (GMT-3)'], ['America/New_York', 'Nova York (GMT-5)'], ['Europe/London', 'Londres (GMT+0)']] },
                ].map(({ name, label, desc, options }) => (
                  <div key={name} className="system-item">
                    <div className="system-info"><strong>{label}</strong><p>{desc}</p></div>
                    <select name={name} className="system-select" value={sistema[name]} onChange={handleSistemaChange}>
                      {options.map(([val, txt]) => <option key={val} value={val}>{txt}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div className="form-actions">
                <button type="button" className="btn-primary" onClick={handleSaveSistema}>Salvar Alterações</button>
              </div>
            </div>

            <div className="config-section">
              <h3 className="section-title">Exportação de Dados</h3>
              <div className="export-options">
                <div className="export-item">
                  <div className="export-info"><strong>Exportar Dados Pessoais</strong><p>Baixe uma cópia de todos os seus dados</p></div>
                  <button type="button" className="btn-secondary" onClick={handleExportData}>Exportar</button>
                </div>
              </div>
            </div>

            <div className="config-section danger-zone">
              <h3 className="section-title">⚠️ Zona de Perigo</h3>
              <div className="danger-item">
                <div className="danger-info"><strong>Desativar Conta</strong><p>Desative temporariamente sua conta. Você poderá reativá-la a qualquer momento.</p></div>
                <button type="button" className="btn-danger" onClick={handleDeactivateAccount}>Desativar</button>
              </div>
              <div className="danger-item">
                <div className="danger-info"><strong>Excluir Conta</strong><p>Exclua permanentemente sua conta e todos os dados associados. Esta ação não pode ser desfeita.</p></div>
                <button type="button" className="btn-danger" onClick={handleDeleteAccount}>Excluir Permanentemente</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirm.open}
        title={confirm.type === 'delete' ? 'Excluir conta permanentemente' : 'Desativar conta'}
        message={
          confirm.type === 'delete'
            ? 'Esta ação é irreversível. Todos os seus dados serão excluídos permanentemente.'
            : 'Sua conta será desativada. Você poderá reativá-la a qualquer momento.'
        }
        confirmLabel={confirm.type === 'delete' ? 'Sim, excluir' : 'Sim, desativar'}
        variant={confirm.type === 'delete' ? 'danger' : 'warning'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirm({ open: false, type: null })}
      />
    </AppLayout>
  );
};

export default Configuracoes;
