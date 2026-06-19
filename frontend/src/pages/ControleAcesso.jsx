// ============================================================================
// CONTROLE DE ACESSO - Página principal para gerenciamento de acessos
// ============================================================================
import React, { useState } from 'react';
import toast from 'react-hot-toast';

import AppLayout from '../components/Layout/AppLayout';
import { Icon, Modal, StatCard, Pagination, ConfirmDialog, PageSkeleton, EmptyState } from '../components/ui';
import { useEmployees, useDebounce } from '../hooks';

import '../styles/controle-acesso.css';

const ControleAcesso = () => {
  // ==========================================================================
  // ESTADOS DO COMPONENTE
  // ==========================================================================
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    nome: '',
    cargo: '',
    area: '',
    nivelAcesso: 'Nível 2',
    status: 'ativo',
  });
  const [confirm, setConfirm] = useState({ open: false, title: '', message: '', onConfirm: null, variant: 'danger' });
  const [formErrors, setFormErrors] = useState({});

  // ==========================================================================
  // DADOS
  // ==========================================================================
  const { employees, setEmployees, addEmployee, updateEmployee, deleteEmployee, toggleStatus, loading, error } = useEmployees();
  const debouncedSearch = useDebounce(searchTerm, 300);

  const [securityAlerts, setSecurityAlerts] = useState([
    {
      id: 1,
      icon: <Icon name="alert-triangle" size={20} />,
      title: 'Tentativa de Acesso Não Autorizado',
      desc: 'Usuário tentou acessar área restrita sem permissão adequada',
      time: 'Há 15 minutos',
      location: 'Portão Principal',
      type: 'high',
      resolved: false,
    },
    {
      id: 2,
      icon: <Icon name="clock" size={20} />,
      title: 'Horário de Acesso Incomum',
      desc: 'Acesso detectado fora do horário comercial estabelecido',
      time: 'Há 2 horas',
      location: 'Setor Administrativo',
      type: 'medium',
      resolved: false,
    },
    {
      id: 3,
      icon: <Icon name="info" size={20} />,
      title: 'Credencial Próxima do Vencimento',
      desc: '3 credenciais de acesso expiram nos próximos 7 dias',
      time: 'Hoje',
      location: 'Sistema Principal',
      type: 'info',
      resolved: false,
    },
  ]);

  // ==========================================================================
  // CARDS DE ESTATÍSTICAS
  // ==========================================================================
  const stats = [
    {
      label: 'Usuários Ativos',
      value: employees.filter((e) => e.status === 'ativo').length,
      icon: <Icon name="users" size={24} />,
      trend: '+5%',
      trendType: 'up',
      color: 'blue',
    },
    {
      label: 'Acessos Hoje',
      value: 42,
      icon: <Icon name="login" size={24} />,
      trend: '0%',
      trendType: 'neutral',
      color: 'green',
    },
    {
      label: 'Tentativas Bloqueadas',
      value: 3,
      icon: <Icon name="shield" size={24} />,
      trend: '+50%',
      trendType: 'down',
      color: 'orange',
    },
    {
      label: 'Conformidade',
      value: '98%',
      icon: <Icon name="check" size={24} />,
      trend: '+2%',
      trendType: 'up',
      color: 'success',
    },
  ];

  // ==========================================================================
  // PAGINAÇÃO E FILTROS
  // ==========================================================================
  const itemsPerPage = 5;

  const filteredEmployees = employees.filter((emp) => {
    const termo = debouncedSearch.toLowerCase();
    const matchSearch =
      emp.nome.toLowerCase().includes(termo) ||
      emp.cargo.toLowerCase().includes(termo) ||
      emp.area.toLowerCase().includes(termo);
    const matchFilter = filterType === 'all' || emp.status === filterType;
    return matchSearch && matchFilter;
  });

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEmployees = filteredEmployees.slice(startIndex, startIndex + itemsPerPage);

  // ==========================================================================
  // HELPERS
  // ==========================================================================
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const getInitials = (name) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);

  const getTimestamp = () => {
    const now = new Date();
    return `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  };

  const getChanges = (oldData, newData) => {
    const changes = [];
    if (oldData.nome !== newData.nome) changes.push(`Nome: ${oldData.nome} → ${newData.nome}`);
    if (oldData.cargo !== newData.cargo) changes.push(`Cargo: ${oldData.cargo} → ${newData.cargo}`);
    if (oldData.area !== newData.area) changes.push(`Área: ${oldData.area} → ${newData.area}`);
    if (oldData.nivelAcesso !== newData.nivelAcesso)
      changes.push(`Nível: ${oldData.nivelAcesso} → ${newData.nivelAcesso}`);
    if (oldData.status !== newData.status)
      changes.push(`Status: ${oldData.status} → ${newData.status}`);
    return changes;
  };

  // ==========================================================================
  // HANDLERS
  // ==========================================================================
  const closeConfirm = () => setConfirm({ open: false, title: '', message: '', onConfirm: null, variant: 'danger' });

  const handleDelete = (id) => {
    const emp = employees.find((e) => e.id === id);
    setConfirm({
      open: true,
      title: 'Remover acesso',
      message: `Tem certeza que deseja remover o acesso de ${emp?.nome ?? 'este funcionário'}? Esta ação não pode ser desfeita.`,
      variant: 'danger',
      onConfirm: async () => {
        closeConfirm();
        try {
          await deleteEmployee(id);
          toast.success('Acesso removido com sucesso.');
        } catch {
          toast.error('Erro ao remover funcionário. Tente novamente.');
        }
      },
    });
  };

  const handleAllowAccess = (id) => {
    const emp = employees.find((e) => e.id === id);
    setConfirm({
      open: true,
      title: 'Liberar acesso',
      message: `Deseja reativar o acesso de ${emp?.nome ?? 'este funcionário'}?`,
      variant: 'info',
      onConfirm: async () => {
        closeConfirm();
        try {
          await toggleStatus(id);
          toast.success('Acesso liberado com sucesso.');
        } catch {
          toast.error('Erro ao alterar status. Tente novamente.');
        }
      },
    });
  };

  const handleResolveAlert = (alertId) => {
    setSecurityAlerts(
      securityAlerts.map((alert) =>
        alert.id === alertId ? { ...alert, resolved: true } : alert
      )
    );
  };

  const handleViewDetails = (employee) => {
    setViewingEmployee(employee);
    setShowDetailsModal(true);
  };

  const handleOpenModal = (employee) => {
    if (employee) {
      setEditingId(employee.id);
      setFormData({
        nome: employee.nome,
        cargo: employee.cargo,
        area: employee.area,
        nivelAcesso: employee.nivelAcesso,
        status: employee.status,
      });
    } else {
      setEditingId(null);
      setFormData({ nome: '', cargo: '', area: '', nivelAcesso: 'Nível 2', status: 'ativo' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({ nome: '', cargo: '', area: '', nivelAcesso: 'Nível 2', status: 'ativo' });
    setFormErrors({});
  };

  const validateField = (name, value) => {
    if (!value.trim()) return 'Campo obrigatório';
    if (name === 'nome' && value.trim().split(' ').length < 2) return 'Informe nome e sobrenome';
    return '';
  };

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const validateForm = () => {
    const required = ['nome', 'cargo', 'area'];
    const errors = {};
    required.forEach((f) => { errors[f] = validateField(f, formData[f] || ''); });
    setFormErrors(errors);
    return Object.values(errors).every((e) => !e);
  };

  const handleCloseDetailsModal = () => {
    setShowDetailsModal(false);
    setViewingEmployee(null);
  };

  const handleSaveEmployee = async () => {
    if (!validateForm()) return;

    const req = {
      nome: formData.nome,
      cargo: formData.cargo,
      area: formData.area,
      nivelAcesso: formData.nivelAcesso,
      status: formData.status ? formData.status.toUpperCase() : 'ATIVO',
    };

    const toastId = toast.loading(editingId ? 'Atualizando...' : 'Cadastrando...');
    try {
      if (editingId) {
        await updateEmployee(editingId, req);
        toast.success('Funcionário atualizado!', { id: toastId });
      } else {
        await addEmployee(req);
        toast.success('Funcionário cadastrado!', { id: toastId });
      }
      handleCloseModal();
    } catch {
      toast.error('Erro ao salvar. Tente novamente.', { id: toastId });
    }
  };

  const alertsNaoResolvidos = securityAlerts.filter((a) => !a.resolved).length;

  // ==========================================================================
  // RENDER
  // ==========================================================================
  if (loading) return <AppLayout className="page-controle-acesso"><PageSkeleton /></AppLayout>;
  if (error) return <AppLayout className="page-controle-acesso"><p className="page-error">Erro ao carregar dados: {error}</p></AppLayout>;

  return (
    <AppLayout className="page-controle-acesso">
      {/* Cabeçalho da página */}
      <div className="page-header">
        <div className="header-info">
          <h1 className="page-title">Controle de Acesso</h1>
          <p className="page-subtitle">
            Gerencie e monitore os acessos aos sistemas e áreas restritas
          </p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <Icon name="download" size={18} />
            Exportar
          </button>
          <button className="btn btn-primary" onClick={() => handleOpenModal(null)}>
            <Icon name="plus" size={18} />
            Adicionar Funcionário
          </button>
        </div>
      </div>

      {/* Cards de estatísticas */}
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <StatCard key={idx} {...stat} />
        ))}
      </div>

      {/* Barra de busca e filtros */}
      <div className="control-bar">
        <div className="search-wrapper">
          <Icon name="search" size={20} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por nome, cargo ou área..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <button
            className={`filter-chip ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            Todos<span className="chip-count">{employees.length}</span>
          </button>
          <button
            className={`filter-chip ${filterType === 'ativo' ? 'active' : ''}`}
            onClick={() => setFilterType('ativo')}
          >
            Ativos
            <span className="chip-count">
              {employees.filter((e) => e.status === 'ativo').length}
            </span>
          </button>
          <button
            className={`filter-chip ${filterType === 'bloqueado' ? 'active' : ''}`}
            onClick={() => setFilterType('bloqueado')}
          >
            Bloqueados
            <span className="chip-count">
              {employees.filter((e) => e.status === 'bloqueado').length}
            </span>
          </button>
        </div>
      </div>

      {/* Tabela de funcionários */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Funcionários Cadastrados</h2>
          <span className="result-count">{filteredEmployees.length} resultado(s)</span>
        </div>
        <div className="card-body">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Funcionário</th>
                  <th>Área</th>
                  <th>Data Cadastro</th>
                  <th>Nível Acesso</th>
                  <th>Status</th>
                  <th className="text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEmployees.length > 0 ? (
                  paginatedEmployees.map((emp) => (
                    <tr key={emp.id} className="table-row">
                      <td>
                        <div className="employee-info">
                          <div className="employee-avatar">{getInitials(emp.nome)}</div>
                          <div className="employee-details">
                            <span className="employee-name">{emp.nome}</span>
                            <span className="employee-role">{emp.cargo}</span>
                          </div>
                        </div>
                      </td>
                      <td><span className="text-secondary">{emp.area}</span></td>
                      <td><span className="text-secondary">{emp.dataCadastro}</span></td>
                      <td><span className="badge badge-blue">{emp.nivelAcesso}</span></td>
                      <td>
                        <span className={`status-badge status-${emp.status}`}>
                          <span className="status-dot"></span>
                          {emp.status === 'ativo' ? 'Ativo' : 'Bloqueado'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn action-btn-view"
                            title="Ver detalhes"
                            onClick={() => handleViewDetails(emp)}
                          >
                            <Icon name="eye" size={16} />
                          </button>
                          {emp.status === 'bloqueado' ? (
                            <button
                              className="action-btn action-btn-success"
                              title="Liberar"
                              onClick={() => handleAllowAccess(emp.id)}
                            >
                              <Icon name="check" size={16} />
                            </button>
                          ) : (
                            <button
                              className="action-btn action-btn-edit"
                              title="Editar"
                              onClick={() => handleOpenModal(emp)}
                            >
                              <Icon name="edit" size={16} />
                            </button>
                          )}
                          <button
                            className="action-btn action-btn-delete"
                            title="Excluir"
                            onClick={() => handleDelete(emp.id)}
                          >
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">
                      <EmptyState
                        icon="users"
                        title="Nenhum funcionário encontrado"
                        message={searchTerm || filterType !== 'all' ? 'Tente ajustar os filtros de busca.' : 'Cadastre o primeiro funcionário clicando em "+ Novo Acesso".'}
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      {/* Alertas de segurança */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Alertas de Segurança</h2>
          {alertsNaoResolvidos > 0 && (
            <span className="alert-badge">{alertsNaoResolvidos} novo(s)</span>
          )}
        </div>
        <div className="card-body">
          <div className="alerts-container">
            {securityAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`alert-item alert-${alert.type} ${alert.resolved ? 'alert-resolved' : ''}`}
              >
                <div className="alert-icon-wrapper">
                  <span className="alert-emoji">{alert.icon}</span>
                </div>
                <div className="alert-content">
                  <h4 className="alert-title">{alert.title}</h4>
                  <p className="alert-description">{alert.desc}</p>
                  <div className="alert-metadata">
                    <span className="metadata-item">
                      <Icon name="clock" size={14} />
                      {alert.time}
                    </span>
                    <span className="metadata-divider">•</span>
                    <span className="metadata-item">
                      <Icon name="map-pin" size={14} />
                      {alert.location}
                    </span>
                  </div>
                </div>
                <button
                  className={`alert-action-btn ${alert.resolved ? 'resolved' : ''}`}
                  onClick={() => handleResolveAlert(alert.id)}
                  disabled={alert.resolved}
                >
                  {alert.resolved ? (
                    <>
                      <Icon name="check" size={16} />
                      Resolvido
                    </>
                  ) : (
                    'Resolver'
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===================== MODAL: ADICIONAR/EDITAR ===================== */}
      {showModal && (
        <Modal
          panelClassName="modal-edit"
          title={editingId ? 'Editar Funcionário' : 'Adicionar Funcionário'}
          subtitle={editingId ? 'Atualize as informações' : 'Preencha os dados do novo funcionário'}
          onClose={handleCloseModal}
          footer={
            <>
              <button className="btn btn-secondary" onClick={handleCloseModal}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={handleSaveEmployee}>
                <Icon name="check" size={16} />
                {editingId ? 'Atualizar' : 'Adicionar'}
              </button>
            </>
          }
        >
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Nome Completo <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-input ${formErrors.nome ? 'form-input--error' : ''}`}
                value={formData.nome}
                onChange={(e) => handleFieldChange('nome', e.target.value)}
                placeholder="Ex: João Silva"
              />
              {formErrors.nome && <span className="form-error">{formErrors.nome}</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Cargo <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-input ${formErrors.cargo ? 'form-input--error' : ''}`}
                value={formData.cargo}
                onChange={(e) => handleFieldChange('cargo', e.target.value)}
                placeholder="Ex: Operador de Máquinas"
              />
              {formErrors.cargo && <span className="form-error">{formErrors.cargo}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">
                Área/Departamento <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-input ${formErrors.area ? 'form-input--error' : ''}`}
                value={formData.area}
                onChange={(e) => handleFieldChange('area', e.target.value)}
                placeholder="Ex: Setor de Produção"
              />
              {formErrors.area && <span className="form-error">{formErrors.area}</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nível de Acesso</label>
              <select
                className="form-select"
                value={formData.nivelAcesso}
                onChange={(e) => setFormData({ ...formData, nivelAcesso: e.target.value })}
              >
                <option value="Nível 1">Nível 1 - Básico</option>
                <option value="Nível 2">Nível 2 - Intermediário</option>
                <option value="Nível 3">Nível 3 - Avançado</option>
                <option value="Nível 4">Nível 4 - Administrador</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="ativo">Ativo</option>
                <option value="bloqueado">Bloqueado</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* ===================== MODAL: DETALHES ===================== */}
      {showDetailsModal && viewingEmployee && (
        <Modal
          panelClassName="modal-details"
          title="Detalhes do Funcionário"
          subtitle="Informações completas e histórico"
          onClose={handleCloseDetailsModal}
          footer={
            <>
              <button className="btn btn-secondary" onClick={handleCloseDetailsModal}>
                Fechar
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  handleCloseDetailsModal();
                  handleOpenModal(viewingEmployee);
                }}
              >
                <Icon name="edit" size={16} />
                Editar
              </button>
            </>
          }
        >
          <div className="details-header">
            <div className="details-avatar-large">{getInitials(viewingEmployee.nome)}</div>
            <div className="details-main-info">
              <h2 className="details-name">{viewingEmployee.nome}</h2>
              <p className="details-role">{viewingEmployee.cargo}</p>
              <span className={`status-badge status-${viewingEmployee.status}`}>
                <span className="status-dot"></span>
                {viewingEmployee.status === 'ativo' ? 'Ativo' : 'Bloqueado'}
              </span>
            </div>
          </div>

          <div className="details-grid">
            <div className="detail-item">
              <Icon name="user" size={18} />
              <div>
                <span className="detail-label">Nome Completo</span>
                <span className="detail-value">{viewingEmployee.nome}</span>
              </div>
            </div>
            <div className="detail-item">
              <Icon name="briefcase" size={18} />
              <div>
                <span className="detail-label">Cargo</span>
                <span className="detail-value">{viewingEmployee.cargo}</span>
              </div>
            </div>
            <div className="detail-item">
              <Icon name="home" size={18} />
              <div>
                <span className="detail-label">Área</span>
                <span className="detail-value">{viewingEmployee.area}</span>
              </div>
            </div>
            <div className="detail-item">
              <Icon name="calendar" size={18} />
              <div>
                <span className="detail-label">Data Cadastro</span>
                <span className="detail-value">{viewingEmployee.dataCadastro}</span>
              </div>
            </div>
            <div className="detail-item">
              <Icon name="lock" size={18} />
              <div>
                <span className="detail-label">Nível Acesso</span>
                <span className="detail-value">
                  <span className="badge badge-blue">{viewingEmployee.nivelAcesso}</span>
                </span>
              </div>
            </div>
            <div className="detail-item">
              <Icon name="clock" size={18} />
              <div>
                <span className="detail-label">Status</span>
                <span className="detail-value">
                  {viewingEmployee.status === 'ativo' ? '✓ Ativo' : '✕ Bloqueado'}
                </span>
              </div>
            </div>
          </div>

          <div className="history-section">
            <h4 className="history-title">
              <Icon name="clock" size={18} />
              Histórico de Alterações
            </h4>
            <div className="timeline">
              {viewingEmployee.historico.map((item, idx) => (
                <div key={idx} className="timeline-item">
                  <div className="timeline-dot"></div>
                  <div className="timeline-content">
                    <p className="timeline-action">{item.acao}</p>
                    <div className="timeline-meta">
                      <span className="timeline-date">{item.data}</span>
                      <span className="timeline-divider">•</span>
                      <span className="timeline-user">por {item.usuario}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        open={confirm.open}
        title={confirm.title}
        message={confirm.message}
        variant={confirm.variant}
        onConfirm={confirm.onConfirm}
        onCancel={closeConfirm}
      />
    </AppLayout>
  );
};

export default ControleAcesso;
