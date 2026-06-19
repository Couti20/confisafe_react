import React, { useState } from 'react';
import toast from 'react-hot-toast';
import AppLayout from '../components/Layout/AppLayout';
import { Icon, ConfirmDialog, PageSkeleton, EmptyState } from '../components/ui';
import { useTreinamentos } from '../hooks';
import '../styles/treinamento.css';

const Treinamento = () => {
  const [activeTab, setActiveTab] = useState('employees');
  const [filterStatus, setFilterStatus] = useState('all');
  const [confirm, setConfirm] = useState({ open: false, id: null });

  const { trainings, courses, scheduledTrainings, deleteTraining, loading, error } = useTreinamentos();

  const stats = [
    {
      label: 'Funcionários Treinados',
      value: trainings.length,
      icon: <Icon name="users" size={24} />,
      trend: '+8 este mês',
      trendType: 'up',
    },
    {
      label: 'Certificados Válidos',
      value: trainings.filter(t => t.status === 'valido').length,
      icon: <Icon name="check" size={24} />,
      trend: '87.5%',
      trendType: '',
      type: 'success',
    },
    {
      label: 'Vencendo em Breve',
      value: trainings.filter(t => t.status === 'vencendo').length,
      icon: <Icon name="clock" size={24} />,
      trend: 'Próximos 30 dias',
      trendType: 'down',
      type: 'warning',
    },
    {
      label: 'Agendados',
      value: scheduledTrainings.length,
      icon: <Icon name="calendar" size={24} />,
      trend: 'Próxima semana',
      trendType: '',
    },
  ];

  const filteredTrainings = filterStatus === 'all'
    ? trainings
    : trainings.filter(t => t.status === filterStatus);

  const getAvatarClass = (status) => {
    if (status === 'valido') return 'avatar-blue';
    if (status === 'vencendo') return 'avatar-orange';
    return 'avatar-red';
  };

  const getBadgeClass = (status) => {
    if (status === 'valido') return 'badge-success';
    if (status === 'vencendo') return 'badge-warning';
    return 'badge-danger';
  };

  const getStatusLabel = (status) => {
    if (status === 'valido') return (
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
        <Icon name="check" size={14} strokeWidth={3} />
        Válido
      </span>
    );
    if (status === 'vencendo') return (
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
        <Icon name="clock" size={14} />
        Vence em breve
      </span>
    );
    return (
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
        <Icon name="x" size={14} strokeWidth={3} />
        Vencido
      </span>
    );
  };

  const handleDelete = (id) => setConfirm({ open: true, id });

  const handleConfirmDelete = async () => {
    const id = confirm.id;
    setConfirm({ open: false, id: null });
    try {
      await deleteTraining(id);
      toast.success('Treinamento excluído.');
    } catch {
      toast.error('Erro ao excluir. Tente novamente.');
    }
  };

  if (loading) return <AppLayout className="page-treinamento"><PageSkeleton /></AppLayout>;
  if (error) return <AppLayout className="page-treinamento"><p className="page-error">Erro ao carregar dados: {error}</p></AppLayout>;

  return (
    <AppLayout className="page-treinamento">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2>Treinamentos NR-33</h2>
          <p>Gerencie capacitações para trabalho em espaços confinados</p>
        </div>
        <div className="header-actions">
          <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">Todos os Status</option>
            <option value="valido">Válidos</option>
            <option value="vencendo">Vencendo (30 dias)</option>
            <option value="vencido">Vencidos</option>
          </select>
          <button className="btn-primary">
            + Novo Treinamento
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      <div className="alert-banner">
        <div className="alert-icon-wrapper">
          <Icon name="alert-triangle" size={24} />
        </div>
        <div className="alert-content">
          <strong>5 treinamentos vencerão nos próximos 30 dias</strong>
          <p>Agende reciclagens para manter a conformidade</p>
        </div>
        <button className="btn-alert">Ver Detalhes</button>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className={`summary-card ${stat.type ? `summary-card--${stat.type}` : ''}`}>
            <div className="summary-icon">{stat.icon}</div>
            <div className="summary-info">
              <span className="summary-value">{stat.value}</span>
              <span className="summary-label">{stat.label}</span>
              <span className={`summary-trend ${stat.trendType ? `trend-${stat.trendType}` : ''}`}>
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs-section">
        <div className="tabs-header">
          <button
            className={`tab-btn ${activeTab === 'employees' ? 'active' : ''}`}
            onClick={() => setActiveTab('employees')}
          >
            Por Funcionário
          </button>
          <button
            className={`tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            Por Curso
          </button>
          <button
            className={`tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}
            onClick={() => setActiveTab('schedule')}
          >
            Agenda
          </button>
        </div>

        {/* Tab: Por Funcionário */}
        <div className={`tab-content ${activeTab === 'employees' ? 'active' : ''}`} id="employees-tab">
          <div className="table-container">
            <table className="training-table">
              <thead>
                <tr>
                  <th>Funcionário</th>
                  <th>Curso NR-33</th>
                  <th>Data Conclusão</th>
                  <th>Validade</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrainings.length === 0 ? (
                  <tr><td colSpan="6">
                    <EmptyState
                      icon="file-text"
                      title="Nenhum treinamento encontrado"
                      message={filterStatus !== 'all' ? 'Nenhum resultado para o filtro selecionado.' : 'Cadastre o primeiro treinamento clicando em "+ Novo Treinamento".'}
                    />
                  </td></tr>
                ) : filteredTrainings.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="employee-cell">
                        <div className={`avatar ${getAvatarClass(t.status)}`}>
                          {t.iniciais}
                        </div>
                        <div>
                          <strong>{t.funcionario}</strong>
                          <span>{t.cargo}</span>
                        </div>
                      </div>
                    </td>
                    <td>{t.curso}</td>
                    <td>{t.dataConclusao}</td>
                    <td>{t.validade}</td>
                    <td>
                      <span className={`badge ${getBadgeClass(t.status)}`}>
                        {getStatusLabel(t.status)}
                      </span>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-icon" title="Ver certificado">
                          <Icon name="file-text" size={16} />
                        </button>
                        <button className="btn-icon btn-icon-warning" title="Agendar reciclagem">
                          <Icon name="calendar" size={16} />
                        </button>
                        <button
                          className="btn-icon btn-icon-danger"
                          title="Excluir"
                          onClick={() => handleDelete(t.id)}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tab: Por Curso */}
        <div className={`tab-content ${activeTab === 'courses' ? 'active' : ''}`}>
          <div className="courses-grid">
            {courses.map((course) => (
              <div key={course.id} className="course-card">
                <div className="course-header">
                  <div className="course-icon">
                    <Icon name="book-open" size={24} />
                  </div>
                  <div className="course-info">
                    <h3>{course.nome}</h3>
                    <p>{course.descricao}</p>
                    <span className="course-duration">
                      <Icon name="clock" size={14} />
                      {course.cargaHoraria}
                    </span>
                  </div>
                </div>
                <div className="course-stats">
                  <div className="stat-item">
                    <span className="stat-value">{course.treinados}</span>
                    <span className="stat-label">Total Treinados</span>
                  </div>
                  <div className="stat-item stat-success">
                    <span className="stat-value">{course.validos}</span>
                    <span className="stat-label">Válidos</span>
                  </div>
                  <div className="stat-item stat-warning">
                    <span className="stat-value">{course.vencendo}</span>
                    <span className="stat-label">Vencendo</span>
                  </div>
                  <div className="stat-item stat-danger">
                    <span className="stat-value">{course.vencidos}</span>
                    <span className="stat-label">Vencidos</span>
                  </div>
                </div>
                <div className="course-actions">
                  <button className="btn-secondary">Ver Detalhes</button>
                  <button className="btn-primary-small">Agendar Turma</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tab: Agenda */}
        <div className={`tab-content ${activeTab === 'schedule' ? 'active' : ''}`}>
          <div className="schedule-list">
            {scheduledTrainings.map((training) => (
              <div key={training.id} className="schedule-card">
                <div className="schedule-date">
                  <div className="date-badge">
                    <span className="date-day">{training.data.split('/')[0]}</span>
                    <span className="date-month">DEZ</span>
                  </div>
                  <span className={`status-badge ${training.status === 'confirmado' ? 'status-confirmed' : 'status-open'}`}>
                    {training.status === 'confirmado' ? 'Confirmado' : 'Inscrições Abertas'}
                  </span>
                </div>
                <div className="schedule-info">
                  <h3>{training.curso}</h3>
                  <div className="schedule-details">
                    <div className="detail-item">
                      <Icon name="clock" size={16} />
                      <span>{training.horario}</span>
                    </div>
                    <div className="detail-item">
                      <Icon name="map-pin" size={16} />
                      <span>{training.local}</span>
                    </div>
                    <div className="detail-item">
                      <Icon name="user" size={16} />
                      <span>{training.instrutor}</span>
                    </div>
                  </div>
                </div>
                <div className="schedule-capacity">
                  <div className="capacity-bar">
                    <div
                      className="capacity-fill"
                      style={{ width: `${(training.inscritos / training.vagas) * 100}%` }}
                    ></div>
                  </div>
                  <span className="capacity-text">
                    {training.inscritos} / {training.vagas} vagas preenchidas
                  </span>
                  <button className="btn-enroll">
                    <Icon name="user-plus" size={16} />
                    Inscrever Funcionário
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirm.open}
        title="Excluir treinamento"
        message="Tem certeza que deseja excluir este registro de treinamento? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, id: null })}
      />
    </AppLayout>
  );
};

export default Treinamento;
