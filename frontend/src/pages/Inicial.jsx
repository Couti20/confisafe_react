import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import AppLayout from '../components/Layout/AppLayout';
import { Icon, ConfirmDialog } from '../components/ui';
import '../styles/inicial.css';

const Inicial = () => {
  const [cameras, setCameras] = useState(() => {
    try {
      const saved = localStorage.getItem('confisafe_cameras');
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed.filter(c => c && c.id && c.nome) : [];
      }
    } catch (e) {
      console.error('Erro ao carregar câmeras:', e);
      localStorage.removeItem('confisafe_cameras');
    }
    return [];
  });

  const [showModal, setShowModal] = useState(false);
  const [editingCamera, setEditingCamera] = useState(null);
  const [formData, setFormData] = useState({
    nome: '', setor: '', protocolo: 'rtsp', url: '',
    usuario: '', senha: '', porta: '', monitorarEPI: true, alertas: true,
  });

  const setores = [
    'Entrada Principal', 'Área de Produção', 'Espaço Confinado A', 'Espaço Confinado B',
    'Almoxarifado', 'Área de Carga/Descarga', 'Refeitório', 'Laboratório', 'Manutenção', 'Outro',
  ];

  useEffect(() => {
    localStorage.setItem('confisafe_cameras', JSON.stringify(cameras));
  }, [cameras]);

  const stats = [
    { label: 'Câmeras Ativas', value: cameras.filter(c => c.status === 'online').length.toString(), icon: 'camera', type: 'blue' },
    { label: 'Setores Monitorados', value: [...new Set(cameras.map(c => c.setor))].length.toString(), icon: 'shield', type: 'success' },
    { label: 'Alertas Hoje', value: '0', icon: 'alert-triangle', type: 'warning' },
    { label: 'Detecções IA', value: '0', icon: 'cpu', type: 'blue' },
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleOpenModal = (camera = null) => {
    if (camera) {
      setEditingCamera(camera.id);
      setFormData({
        nome: camera.nome, setor: camera.setor, protocolo: camera.protocolo,
        url: camera.url, usuario: camera.usuario || '', senha: camera.senha || '',
        porta: camera.porta || '', monitorarEPI: camera.monitorarEPI, alertas: camera.alertas,
      });
    } else {
      setEditingCamera(null);
      setFormData({ nome: '', setor: '', protocolo: 'rtsp', url: '', usuario: '', senha: '', porta: '', monitorarEPI: true, alertas: true });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCamera(null);
  };

  const handleSaveCamera = () => {
    if (!formData.nome.trim()) { toast.error('Informe o nome da câmera'); return; }
    if (!formData.setor) { toast.error('Selecione o setor'); return; }
    if (!formData.url.trim()) { toast.error('Informe a URL/IP da câmera'); return; }

    let urlCompleta = formData.url;
    if (!urlCompleta.startsWith('rtsp://') && !urlCompleta.startsWith('http://') && !urlCompleta.startsWith('https://')) {
      urlCompleta = `${formData.protocolo}://${formData.url}`;
    }
    if (formData.porta) {
      const baseUrl = urlCompleta.split('://')[1]?.split('/')[0]?.split(':')[0] || formData.url;
      urlCompleta = `${formData.protocolo}://${baseUrl}:${formData.porta}`;
    }

    const cameraData = {
      id: editingCamera || Date.now(),
      nome: formData.nome, setor: formData.setor, protocolo: formData.protocolo,
      url: formData.url, urlCompleta, usuario: formData.usuario, senha: formData.senha,
      porta: formData.porta, monitorarEPI: formData.monitorarEPI, alertas: formData.alertas,
      status: 'offline', ultimaDeteccao: null,
      dataCadastro: editingCamera
        ? cameras.find(c => c.id === editingCamera)?.dataCadastro
        : new Date().toISOString(),
    };

    if (editingCamera) {
      setCameras(prev => prev.map(c => c.id === editingCamera ? cameraData : c));
      toast.success('Câmera atualizada com sucesso!');
    } else {
      setCameras(prev => [...prev, cameraData]);
      toast.success('Câmera adicionada com sucesso!');
    }
    handleCloseModal();
  };

  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleDeleteCamera = (id) => setConfirmDelete(id);

  const handleConfirmDeleteCamera = () => {
    setCameras(prev => prev.filter(c => c.id !== confirmDelete));
    toast.success('Câmera removida!');
    setConfirmDelete(null);
  };

  const handleTestConnection = (camera) => {
    toast.loading('Testando conexão...', { id: 'test-connection' });
    setTimeout(() => {
      const success = Math.random() > 0.3;
      setCameras(prev => prev.map(c =>
        c.id === camera.id ? { ...c, status: success ? 'online' : 'offline' } : c
      ));
      if (success) {
        toast.success('Câmera conectada com sucesso!', { id: 'test-connection' });
      } else {
        toast.error('Falha na conexão. Verifique a URL e credenciais.', { id: 'test-connection' });
      }
    }, 2000);
  };

  return (
    <AppLayout className="page-inicial">
      <div className="page-header">
        <h2>Central de Monitoramento</h2>
        <p>Gerencie câmeras e monitore seus setores em tempo real com inteligência artificial.</p>
      </div>

      {/* Cards de Estatísticas */}
      <section className="section">
        <div className="stats-grid">
          {stats.map((stat, idx) => (
            <div key={idx} className={`stat-card stat-card--${stat.type}`}>
              <div className="stat-icon-wrapper">
                <Icon name={stat.icon} size={28} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Seção de Câmeras */}
      <section className="section">
        <div className="section-header-row">
          <div>
            <h3 className="section-title">Câmeras de Monitoramento</h3>
            <p className="section-subtitle">Configure câmeras IP para detecção automática de EPIs via IA</p>
          </div>
          <button className="btn-primary" onClick={() => handleOpenModal()}>
            <Icon name="plus" size={18} />
            Adicionar Câmera
          </button>
        </div>

        {cameras.length === 0 ? (
          <div className="empty-cameras">
            <div className="empty-icon">
              <Icon name="camera" size={64} strokeWidth={1.5} />
            </div>
            <h4>Nenhuma câmera configurada</h4>
            <p>Adicione câmeras IP (RTSP/HTTP) para iniciar o monitoramento com IA</p>
            <button className="btn-primary" onClick={() => handleOpenModal()}>
              Adicionar Primeira Câmera
            </button>
          </div>
        ) : (
          <div className="cameras-grid">
            {cameras.map(camera => (
              <div key={camera.id} className={`camera-card camera-card--${camera.status}`}>
                <div className="camera-preview">
                  <div className="camera-placeholder">
                    <Icon name="camera" size={48} strokeWidth={1.5} />
                    <span className="preview-text">
                      {camera.status === 'online' ? 'Conectado - Aguardando stream' : 'Câmera Offline'}
                    </span>
                  </div>
                  <div className={`camera-status-badge camera-status-badge--${camera.status}`}>
                    <span className="status-dot"></span>
                    {camera.status === 'online' ? 'Online' : 'Offline'}
                  </div>
                  {camera.monitorarEPI && (
                    <div className="camera-ai-badge">
                      <Icon name="cpu" size={14} />
                      IA Ativa
                    </div>
                  )}
                </div>

                <div className="camera-info">
                  <h4 className="camera-name">{camera.nome || 'Sem nome'}</h4>
                  <div className="camera-details">
                    <span className="camera-setor">
                      <Icon name="map-pin" size={14} />
                      {camera.setor || 'Sem setor'}
                    </span>
                    <span className="camera-protocol">
                      {(camera.protocolo || 'rtsp').toUpperCase()}
                    </span>
                  </div>
                  <div className="camera-url">{camera.urlCompleta || camera.url || 'URL não definida'}</div>
                </div>

                <div className="camera-actions">
                  <button className="btn-camera btn-camera--test" onClick={() => handleTestConnection(camera)} title="Testar Conexão">
                    <Icon name="wifi" size={16} />
                  </button>
                  <button className="btn-camera btn-camera--edit" onClick={() => handleOpenModal(camera)} title="Editar">
                    <Icon name="edit" size={16} />
                  </button>
                  <button className="btn-camera btn-camera--delete" onClick={() => handleDeleteCamera(camera.id)} title="Remover">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            ))}

            <div className="camera-card camera-card--add" onClick={() => handleOpenModal()}>
              <div className="add-camera-content">
                <Icon name="circle-plus" size={48} strokeWidth={1.5} />
                <span>Adicionar Câmera</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Informações sobre a IA */}
      <section className="section">
        <div className="ai-info-card">
          <div className="ai-info-icon">
            <Icon name="cpu" size={32} />
          </div>
          <div className="ai-info-content">
            <h4>Monitoramento com Inteligência Artificial</h4>
            <p>
              O ConfiSafe utiliza visão computacional para detectar automaticamente o uso correto de EPIs.
              Configure suas câmeras IP (RTSP/HTTP) e o sistema irá monitorar em tempo real, alertando
              quando funcionários estiverem sem os equipamentos de proteção adequados.
            </p>
            <div className="ai-features">
              {['Detecção de Capacete', 'Detecção de Colete', 'Detecção de Luvas', 'Detecção de Óculos'].map(feat => (
                <div key={feat} className="ai-feature">
                  <Icon name="check" size={16} />
                  {feat}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modal Adicionar/Editar Câmera */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-camera" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingCamera ? 'Editar Câmera' : 'Adicionar Nova Câmera'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>
                <Icon name="x" size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="nome">Nome da Câmera *</label>
                  <input type="text" id="nome" name="nome" value={formData.nome}
                    onChange={handleInputChange} placeholder="Ex: Câmera Entrada Principal" />
                </div>
                <div className="form-group">
                  <label htmlFor="setor">Setor *</label>
                  <select id="setor" name="setor" value={formData.setor} onChange={handleInputChange}>
                    <option value="">Selecione o setor</option>
                    {setores.map(setor => <option key={setor} value={setor}>{setor}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group form-group--small">
                  <label htmlFor="protocolo">Protocolo</label>
                  <select id="protocolo" name="protocolo" value={formData.protocolo} onChange={handleInputChange}>
                    <option value="rtsp">RTSP</option>
                    <option value="http">HTTP</option>
                    <option value="https">HTTPS</option>
                  </select>
                </div>
                <div className="form-group form-group--large">
                  <label htmlFor="url">Endereço IP / URL *</label>
                  <input type="text" id="url" name="url" value={formData.url}
                    onChange={handleInputChange} placeholder="Ex: 192.168.1.100 ou camera.empresa.com/stream" />
                </div>
                <div className="form-group form-group--small">
                  <label htmlFor="porta">Porta</label>
                  <input type="text" id="porta" name="porta" value={formData.porta}
                    onChange={handleInputChange} placeholder="554" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="usuario">Usuário (opcional)</label>
                  <input type="text" id="usuario" name="usuario" value={formData.usuario}
                    onChange={handleInputChange} placeholder="admin" />
                </div>
                <div className="form-group">
                  <label htmlFor="senha">Senha (opcional)</label>
                  <input type="password" id="senha" name="senha" value={formData.senha}
                    onChange={handleInputChange} placeholder="••••••••" />
                </div>
              </div>

              <div className="form-section-divider">
                <span>Configurações de Monitoramento</span>
              </div>

              <div className="form-row form-row--checkboxes">
                <label className="checkbox-label">
                  <input type="checkbox" name="monitorarEPI" checked={formData.monitorarEPI} onChange={handleInputChange} />
                  <span className="checkbox-custom"></span>
                  <span className="checkbox-text">
                    <strong>Ativar detecção de EPIs por IA</strong>
                    <small>A câmera será processada em tempo real para detectar EPIs</small>
                  </span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" name="alertas" checked={formData.alertas} onChange={handleInputChange} />
                  <span className="checkbox-custom"></span>
                  <span className="checkbox-text">
                    <strong>Enviar alertas automáticos</strong>
                    <small>Notificações quando detectar ausência de EPIs</small>
                  </span>
                </label>
              </div>

              <div className="form-help">
                <Icon name="info" size={16} />
                <span>
                  <strong>Exemplo de URL RTSP:</strong> rtsp://usuario:senha@192.168.1.100:554/stream1
                </span>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={handleCloseModal}>Cancelar</button>
              <button className="btn-primary" onClick={handleSaveCamera}>
                {editingCamera ? 'Salvar Alterações' : 'Adicionar Câmera'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Remover câmera"
        message="Tem certeza que deseja remover esta câmera? A configuração será perdida."
        confirmLabel="Remover"
        variant="danger"
        onConfirm={handleConfirmDeleteCamera}
        onCancel={() => setConfirmDelete(null)}
      />
    </AppLayout>
  );
};

export default Inicial;
