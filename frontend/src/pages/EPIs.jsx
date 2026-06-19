import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import AppLayout from '../components/Layout/AppLayout';
import { Icon, PageSkeleton, EmptyState } from '../components/ui';
import { useEmployees, useEPIs } from '../hooks';
import '../styles/epis.css';

const EPIs = () => {
  const [activeTab, setActiveTab] = useState('employees');
  const [filterArea, setFilterArea] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [confirmAction, setConfirmAction] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const { employees, loading: loadingEmp, error: errorEmp } = useEmployees();
  const { episList, areas, loading: loadingEpi, error: errorEpi } = useEPIs();

  const loading = loadingEmp || loadingEpi;
  const error = errorEmp || errorEpi;

  // Filtrar funcionários por área
  const filteredEmployees = useMemo(() => {
    if (filterArea === 'all') return employees;
    
    const areaMap = {
      'producao': 'Produção',
      'manutencao': 'Manutenção',
      'laboratorio': 'Laboratório',
      'administrativo': 'Administrativo'
    };
    
    return employees.filter(emp => emp.area === areaMap[filterArea]);
  }, [employees, filterArea]);

  // Função auxiliar para cor do progresso
  const getProgressColor = (value) => {
    if (value >= 90) return '';
    if (value >= 75) return 'warning';
    return 'danger';
  };

  const handleRefresh = () => {
    toast.promise(
      Promise.resolve(),
      { loading: 'Atualizando...', success: 'Dados atualizados!', error: 'Erro ao atualizar.' }
    );
  };

  // Funções de modal
  const openDetailsModal = (emp) => {
    setSelectedEmployee(emp);
    setModalType('details');
    setShowModal(true);
  };

  const openNotifyModal = (emp) => {
    setSelectedEmployee(emp);
    setModalType('notify');
    setShowModal(true);
  };

  const openBlockModal = (emp) => {
    setSelectedEmployee(emp);
    setModalType('block');
    setShowModal(true);
  };

  const handleConfirmFromModal = () => {
    if (!selectedEmployee) return;

    if (modalType === 'details') {
      setShowModal(false);
    } else if (modalType === 'notify') {
      setConfirmAction('notify');
      setShowConfirmModal(true);
    } else if (modalType === 'block') {
      setConfirmAction('block');
      setShowConfirmModal(true);
    }
  };

  const handleConfirmAction = () => {
    if (!selectedEmployee) return;

    if (confirmAction === 'notify') {
      toast.success(`Notificação enviada para ${selectedEmployee.nome}!`);
    } else if (confirmAction === 'block') {
      toast.success(`Acesso de ${selectedEmployee.nome} bloqueado.`);
    }
    
    closeModals();
  };

  const closeModals = () => {
    setShowModal(false);
    setShowConfirmModal(false);
    setSelectedEmployee(null);
    setModalType('');
    setConfirmAction('');
  };

  if (loading) return <AppLayout className="page-epis"><PageSkeleton /></AppLayout>;
  if (error) return <AppLayout className="page-epis"><p className="page-error">Erro ao carregar dados: {error}</p></AppLayout>;

  return (
    <AppLayout className="page-epis">
          {/* Page Header */}
          <div className="page-header">
            <div>
              <h2>Monitoramento de EPIs</h2>
              <p>Acompanhe em tempo real o uso de Equipamentos de Proteção Individual</p>
            </div>
            <div className="header-actions">
              <select
                className="filter-select"
                value={filterArea}
                onChange={(e) => setFilterArea(e.target.value)}
              >
                <option value="all">Todas as Áreas</option>
                <option value="producao">Produção</option>
                <option value="manutencao">Manutenção</option>
                <option value="laboratorio">Laboratório</option>
                <option value="administrativo">Administrativo</option>
              </select>
              <button className="btn-primary" onClick={handleRefresh}>
                <Icon name="refresh" size={18} />
                Atualizar
              </button>
            </div>
          </div>

          {/* Alert Banner */}
          <div className="alert-banner">
            <div className="alert-icon">
              <Icon name="alert-triangle" size={24} />
            </div>
            <div className="alert-content">
              <strong>3 funcionários detectados sem EPI adequado</strong>
              <p>Áreas de risco - Ação imediata necessária</p>
            </div>
            <button className="btn-alert" onClick={() => setActiveTab('employees')}>
              <Icon name="arrow-right-circle" size={16} />
              Ver Detalhes
            </button>
          </div>

          {/* Summary Cards */}
          <div className="summary-grid">
            <div className="summary-card">
              <div className="summary-icon summary-icon--blue">
                <Icon name="check-circle" size={28} />
              </div>
              <div className="summary-info">
                <span className="summary-value">94%</span>
                <span className="summary-label">Taxa de Conformidade Geral</span>
                <span className="summary-trend trend-up">
                  <Icon name="trend-up" size={12} strokeWidth={3} />
                  +2%
                </span>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon summary-icon--green">
                <Icon name="users" size={28} />
              </div>
              <div className="summary-info">
                <span className="summary-value">156</span>
                <span className="summary-label">Funcionários Monitorados</span>
                <span className="summary-trend">45 ativos agora</span>
              </div>
            </div>

            <div className="summary-card summary-card--warning">
              <div className="summary-icon summary-icon--orange">
                <Icon name="alert-triangle" size={28} />
              </div>
              <div className="summary-info">
                <span className="summary-value">8</span>
                <span className="summary-label">Não Conformidades Hoje</span>
                <span className="summary-trend trend-down">
                  <Icon name="trend-down" size={12} strokeWidth={3} />
                  +3
                </span>
              </div>
            </div>

            <div className="summary-card summary-card--success">
              <div className="summary-icon summary-icon--success">
                <Icon name="check" size={28} />
              </div>
              <div className="summary-info">
                <span className="summary-value">42</span>
                <span className="summary-label">Verificações Realizadas</span>
                <span className="summary-trend">
                  <Icon name="clock" size={12} />
                  Última: 10:25
                </span>
              </div>
            </div>
          </div>

          {/* Tabs Section */}
          <div className="tabs-section">
            <div className="tabs-header">
              <button
                className={`tab-btn ${activeTab === 'employees' ? 'active' : ''}`}
                onClick={() => setActiveTab('employees')}
              >
                Por Funcionário
              </button>
              <button
                className={`tab-btn ${activeTab === 'areas' ? 'active' : ''}`}
                onClick={() => setActiveTab('areas')}
              >
                Por Área
              </button>
              <button
                className={`tab-btn ${activeTab === 'epis' ? 'active' : ''}`}
                onClick={() => setActiveTab('epis')}
              >
                Por Equipamento
              </button>
            </div>

            {/* Tab: Por Funcionário */}
            {activeTab === 'employees' && (
              <div className="tab-content active">
                <div className="table-container">
                  <table className="monitoring-table">
                    <thead>
                      <tr>
                        <th>Funcionário</th>
                        <th>Área</th>
                        <th>Capacete</th>
                        <th>Óculos</th>
                        <th>Luvas</th>
                        <th>Máscara</th>
                        <th>Status</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEmployees.length > 0 ? (
                        filteredEmployees.map((emp) => (
                          <tr key={emp.id} className={`row-${emp.status}`}>
                            <td>
                              <div className="employee-cell">
                                <div className={`avatar ${emp.avatarColor}`}>{emp.avatar}</div>
                                <div>
                                  <strong>{emp.nome}</strong>
                                  <span>{emp.cargo}</span>
                                </div>
                              </div>
                            </td>
                            <td>{emp.area}</td>
                            <td>
                              <span className={`status-badge ${emp.epis.capacete ? 'status-ok' : 'status-fail'}`}>
                                {emp.epis.capacete ? '✓' : '✗'}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${emp.epis.oculos ? 'status-ok' : 'status-fail'}`}>
                                {emp.epis.oculos ? '✓' : '✗'}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${emp.epis.luvas ? 'status-ok' : 'status-fail'}`}>
                                {emp.epis.luvas ? '✓' : '✗'}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${emp.epis.mascara ? 'status-ok' : 'status-fail'}`}>
                                {emp.epis.mascara ? '✓' : '✗'}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  emp.status === 'conforme'
                                    ? 'badge-success'
                                    : emp.status === 'nao-conforme'
                                    ? 'badge-warning'
                                    : 'badge-danger'
                                }`}
                              >
                                {emp.status === 'conforme'
                                  ? 'Conforme'
                                  : emp.status === 'nao-conforme'
                                  ? 'Não Conforme'
                                  : 'Crítico'}
                              </span>
                            </td>
                            <td>
                              <button
                                className={`btn-icon ${
                                  emp.status === 'critico'
                                    ? 'btn-icon-danger'
                                    : emp.status === 'nao-conforme'
                                    ? 'btn-icon-warning'
                                    : ''
                                }`}
                                title={
                                  emp.status === 'critico'
                                    ? 'Bloquear acesso'
                                    : emp.status === 'nao-conforme'
                                    ? 'Notificar'
                                    : 'Ver detalhes'
                                }
                                onClick={() => {
                                  if (emp.status === 'critico') {
                                    openBlockModal(emp);
                                  } else if (emp.status === 'nao-conforme') {
                                    openNotifyModal(emp);
                                  } else {
                                    openDetailsModal(emp);
                                  }
                                }}
                              >
                                {emp.status === 'critico' ? (
                                  <Icon name="ban" size={18} />
                                ) : emp.status === 'nao-conforme' ? (
                                  <Icon name="bell" size={18} />
                                ) : (
                                  <Icon name="eye" size={18} />
                                )}
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="8">
                            <EmptyState
                              icon="users"
                              title="Nenhum funcionário encontrado"
                              message="Nenhum funcionário cadastrado para esta área."
                            />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab: Por Área */}
            {activeTab === 'areas' && (
              <div className="tab-content active">
                <div className="areas-grid">
                  {areas.map((area) => (
                    <div key={area.id} className={`area-card ${area.status === 'warning' ? 'area-card--warning' : ''}`}>
                      <div className="area-header">
                        <h3>{area.nome}</h3>
                        <span className={`area-status status-${area.status}`}>{area.conformidade}%</span>
                      </div>
                      <div className="area-stats">
                        <div className="stat-item">
                          <span className="stat-label">Funcionários</span>
                          <span className="stat-value">{area.funcionarios}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Conformes</span>
                          <span className="stat-value">{area.conformes}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Alertas</span>
                          <span className="stat-value">{area.alertas}</span>
                        </div>
                      </div>
                      <div className="area-progress">
                        {area.epis.map((epi, idx) => (
                          <div key={idx} className="progress-item">
                            <span>{epi.nome}:</span>
                            <div className="progress-bar">
                              <div
                                className={`progress-fill ${getProgressColor(epi.percentual)}`}
                                style={{ width: `${epi.percentual}%` }}
                              ></div>
                            </div>
                            <span>{epi.percentual}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Por Equipamento */}
            {activeTab === 'epis' && (
              <div className="tab-content active">
                <div className="epis-grid">
                  {episList.map((epi) => (
                    <div key={epi.id} className="epi-card-equipment">
                      <div className="epi-card-icon">{epi.imagem}</div>
                      <h4>{epi.nome}</h4>
                      <div className="epi-stat">
                        <span className={`epi-percent ${getProgressColor(epi.taxaUso)}`}>{epi.taxaUso}%</span>
                        <span>Taxa de uso</span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className={`progress-fill ${getProgressColor(epi.taxaUso)}`}
                          style={{ width: `${epi.taxaUso}%` }}
                        ></div>
                      </div>
                      <p className="epi-info">
                        {epi.quantidade} de {epi.total} funcionários
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

      {/* Modais (renderizados dentro do conteúdo; usam position:fixed) */}
      {showModal && selectedEmployee && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {modalType === 'details' && (
              <>
                <div className="modal-header modal-header--info">
                  <h2>Detalhes do Funcionário</h2>
                  <button className="modal-close" onClick={closeModals} aria-label="Fechar modal">✕</button>
                </div>
                <div className="modal-body">
                  <div className="employee-details">
                    <div className="detail-item">
                      <label>Nome:</label>
                      <span>{selectedEmployee.nome}</span>
                    </div>
                    <div className="detail-item">
                      <label>Cargo:</label>
                      <span>{selectedEmployee.cargo}</span>
                    </div>
                    <div className="detail-item">
                      <label>Área:</label>
                      <span>{selectedEmployee.area}</span>
                    </div>
                    <div className="detail-item">
                      <label>Status:</label>
                      <span className={`badge badge-${selectedEmployee.status === 'conforme' ? 'success' : selectedEmployee.status === 'nao-conforme' ? 'warning' : 'danger'}`}>
                        {selectedEmployee.status === 'conforme' ? 'Conforme' : selectedEmployee.status === 'nao-conforme' ? 'Não Conforme' : 'Crítico'}
                      </span>
                    </div>
                    <div className="detail-epis">
                      <h4>EPIs Utilizados:</h4>
                      <div className="epis-list">
                        <div className={`epi-check ${selectedEmployee.epis.capacete ? 'epi-ok' : 'epi-fail'}`}>
                          <span>{selectedEmployee.epis.capacete ? '✓' : '✗'}</span>
                          <span>Capacete</span>
                        </div>
                        <div className={`epi-check ${selectedEmployee.epis.oculos ? 'epi-ok' : 'epi-fail'}`}>
                          <span>{selectedEmployee.epis.oculos ? '✓' : '✗'}</span>
                          <span>Óculos</span>
                        </div>
                        <div className={`epi-check ${selectedEmployee.epis.luvas ? 'epi-ok' : 'epi-fail'}`}>
                          <span>{selectedEmployee.epis.luvas ? '✓' : '✗'}</span>
                          <span>Luvas</span>
                        </div>
                        <div className={`epi-check ${selectedEmployee.epis.mascara ? 'epi-ok' : 'epi-fail'}`}>
                          <span>{selectedEmployee.epis.mascara ? '✓' : '✗'}</span>
                          <span>Máscara</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-secondary" onClick={closeModals}>Fechar</button>
                  <button className="btn-primary" onClick={handleConfirmFromModal}>Entendido</button>
                </div>
              </>
            )}

            {modalType === 'notify' && (
              <>
                <div className="modal-header modal-header--warning">
                  <h2>Notificar Funcionário</h2>
                  <button className="modal-close" onClick={closeModals} aria-label="Fechar modal">✕</button>
                </div>
                <div className="modal-body">
                  <p className="modal-message">
                    Tem certeza que deseja notificar <strong>{selectedEmployee.nome}</strong> sobre o uso inadequado de EPIs?
                  </p>
                  <div className="notification-preview">
                    <p><strong>Mensagem:</strong></p>
                    <p>Atenção! Você foi detectado sem o uso adequado de EPIs. Por favor, corrija imediatamente.</p>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-secondary" onClick={closeModals}>Cancelar</button>
                  <button className="btn-warning" onClick={handleConfirmFromModal}>Enviar Notificação</button>
                </div>
              </>
            )}

            {modalType === 'block' && (
              <>
                <div className="modal-header modal-header--danger">
                  <h2>Bloquear Acesso</h2>
                  <button className="modal-close" onClick={closeModals} aria-label="Fechar modal">✕</button>
                </div>
                <div className="modal-body">
                  <div className="alert-danger-box">
                    <p>
                      <strong>Aviso Crítico!</strong> Você está prestes a bloquear o acesso de <strong>{selectedEmployee.nome}</strong>.
                    </p>
                    <p>Este funcionário não está usando EPIs adequados nas áreas de risco. Seu acesso será imediatamente revogado por motivos de segurança.</p>
                  </div>
                  <div className="detail-item">
                    <label>EPIs Faltantes:</label>
                    <div className="missing-epis">
                      {!selectedEmployee.epis.capacete && <span className="missing-badge">Capacete</span>}
                      {!selectedEmployee.epis.oculos && <span className="missing-badge">Óculos</span>}
                      {!selectedEmployee.epis.luvas && <span className="missing-badge">Luvas</span>}
                      {!selectedEmployee.epis.mascara && <span className="missing-badge">Máscara</span>}
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-secondary" onClick={closeModals}>Cancelar</button>
                  <button className="btn-danger" onClick={handleConfirmFromModal}>Confirmar Bloqueio</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal de Confirmação */}
      {showConfirmModal && selectedEmployee && (
        <div className="modal-overlay" onClick={() => setShowConfirmModal(false)}>
          <div className="modal-content modal-content--confirm" onClick={(e) => e.stopPropagation()}>
            {confirmAction === 'notify' && (
              <>
                <div className="modal-header modal-header--warning">
                  <h2>Confirmar Notificação</h2>
                  <button className="modal-close" onClick={() => setShowConfirmModal(false)} aria-label="Fechar modal">✕</button>
                </div>
                <div className="modal-body">
                  <p className="confirm-message">
                    Tem certeza que deseja notificar <strong>{selectedEmployee.nome}</strong>?
                  </p>
                  <p className="confirm-detail">
                    Ele receberá uma mensagem alertando sobre o uso inadequado de EPIs.
                  </p>
                </div>
                <div className="modal-footer">
                  <button className="btn-secondary" onClick={() => setShowConfirmModal(false)}>Cancelar</button>
                  <button className="btn-warning" onClick={handleConfirmAction}>Sim, Notificar</button>
                </div>
              </>
            )}

            {confirmAction === 'block' && (
              <>
                <div className="modal-header modal-header--danger">
                  <h2>Confirmar Bloqueio</h2>
                  <button className="modal-close" onClick={() => setShowConfirmModal(false)} aria-label="Fechar modal">✕</button>
                </div>
                <div className="modal-body">
                  <div className="confirm-warning">
                    <p className="confirm-message">
                      ⚠️ Tem certeza que deseja <strong>BLOQUEAR</strong> a entrada de <strong>{selectedEmployee.nome}</strong>?
                    </p>
                    <p className="confirm-detail">
                      Esta ação é permanente até que seja manualmente desbloqueada pelo administrador. O funcionário não poderá acessar a área de risco.
                    </p>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-secondary" onClick={() => setShowConfirmModal(false)}>Cancelar</button>
                  <button className="btn-danger" onClick={handleConfirmAction}>Sim, Bloquear Acesso</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </AppLayout>
  );
};

export default EPIs;