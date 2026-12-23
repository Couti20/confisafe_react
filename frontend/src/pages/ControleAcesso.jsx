// ============================================================================
// CONTROLE DE ACESSO - Página principal para gerenciamento de acessos
// ============================================================================
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

import { useAcesso } from '../hooks/useAcesso';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
import ErroConsulta from '../components/ui/ErroConsulta';
import { mensagemFalha } from '../utils/mensagensDeAcesso';
import AcoesRegistro from '../components/ui/AcoesRegistro';
import CelulaRegistro from '../components/ui/CelulaRegistro';
import { Icon, Modal, StatCard, Pagination, ConfirmDialog, EmptyState } from '../components/ui';
import { useEmployees, useDebounce } from '../hooks';

import '../styles/controle-acesso.css';

const CAMPOS_EPI = [
  ['epiCapacete', 'Capacete'], ['epiOculos', 'Óculos'],
  ['epiLuvas', 'Luvas'], ['epiMascara', 'Máscara'],
];
const FUNCIONARIO_VAZIO = {
  nome: '', cargo: '', area: '', nivelAcesso: 'Nível 2', status: 'ativo',
  epiCapacete: false, epiOculos: false, epiLuvas: false, epiMascara: false,
};

const ControleAcesso = () => {
  const { podeGerir } = useAcesso();
  // ==========================================================================
  // ESTADOS DO COMPONENTE
  // ==========================================================================
  const [params, setParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(() => params.get('busca') ?? '');
  const statusParam = params.get('status');
  const filterType = ['ativo', 'bloqueado'].includes(statusParam) ? statusParam : 'all';
  const [salvando, setSalvando] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState(FUNCIONARIO_VAZIO);
  const [confirm, setConfirm] = useState({ open: false, title: '', message: '', onConfirm: null, variant: 'danger' });
  const [formErrors, setFormErrors] = useState({});

  // ==========================================================================
  // DADOS
  // ==========================================================================
  const debouncedSearch = useDebounce(searchTerm.trim(), 300);
  const { employees, total, totalPages, estatisticas, addEmployee, updateEmployee, deleteEmployee, toggleStatus,
    loading, error, refresh } = useEmployees({
    busca: debouncedSearch, status: filterType === 'all' ? '' : filterType, pagina: currentPage, comEstatisticas: true,
  });
  const paginaVisivel = Math.min(currentPage, Math.max(1, totalPages));
  const temFiltro = Boolean(searchTerm.trim()) || filterType !== 'all';
  const buscando = searchTerm.trim() !== debouncedSearch || loading || (!error && paginaVisivel !== currentPage);

  useEffect(() => {
    if (!loading && !error && currentPage > paginaVisivel) setCurrentPage(paginaVisivel);
  }, [currentPage, paginaVisivel, loading, error]);

  const stats = [
    { label: 'Funcionários cadastrados', value: estatisticas?.total ?? '—',
      icon: <Icon name="users" size={24} />, color: 'blue' },
    { label: 'Funcionários ativos', value: estatisticas?.ativos ?? '—',
      icon: <Icon name="check" size={24} />, color: 'success' },
    { label: 'Funcionários bloqueados', value: estatisticas?.bloqueados ?? '—',
      icon: <Icon name="lock" size={24} />, color: 'danger' },
  ];

  const getInitials = (name) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);

  const setFilterType = (status) => {
    setCurrentPage(1);
    setParams((anteriores) => {
      const novos = new URLSearchParams(anteriores);
      if (status === 'all') novos.delete('status');
      else novos.set('status', status);
      return novos;
    });
  };

  function limparFiltros() {
    setSearchTerm('');
    setCurrentPage(1);
    setParams((anteriores) => {
      const novos = new URLSearchParams(anteriores);
      novos.delete('busca');
      novos.delete('status');
      return novos;
    });
  }

  const closeConfirm = () => setConfirm({ open: false, title: '', message: '', onConfirm: null, variant: 'danger' });

  const handleDelete = (id) => {
    const emp = employees.find((e) => e.id === id);
    setConfirm({
      open: true,
      title: 'Excluir funcionário',
      message: `Deseja excluir o cadastro de ${emp?.nome ?? 'este funcionário'}? A exclusão é permanente.`,
      variant: 'danger',
      onConfirm: async () => {
        closeConfirm();
        try {
          await deleteEmployee(id);
          toast.success('Funcionário excluído.');
        } catch (erro) {
          toast.error(mensagemFalha(erro, 'Não foi possível excluir o funcionário. Tente novamente.', 'excluir funcionários'));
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
        } catch (erro) {
          toast.error(mensagemFalha(erro, 'Não foi possível liberar o acesso. Tente novamente.', 'liberar o acesso de funcionários'));
        }
      },
    });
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
        epiCapacete: Boolean(employee.epiCapacete),
        epiOculos: Boolean(employee.epiOculos),
        epiLuvas: Boolean(employee.epiLuvas),
        epiMascara: Boolean(employee.epiMascara),
      });
    } else {
      setEditingId(null);
      setFormData(FUNCIONARIO_VAZIO);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData(FUNCIONARIO_VAZIO);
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
    if (salvando || !validateForm()) return;
    setSalvando(true);

    const req = {
      ...formData,
      nome: formData.nome.trim(),
      cargo: formData.cargo.trim(),
      area: formData.area.trim(),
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
    } catch (erro) {
      toast.error(mensagemFalha(erro, 'Não foi possível salvar o funcionário. Tente novamente.', 'salvar cadastros de funcionários'), { id: toastId });
    } finally {
      setSalvando(false);
    }
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <AppLayout className="page-controle-acesso">
      <PageHeader title="Controle de Acesso" description={podeGerir
        ? "Cadastre funcionários, confira seus EPIs e gerencie permissões de acesso."
        : "Consulte os funcionários cadastrados nesta unidade."}>
        {podeGerir && <button type="button" className="gestao-botao gestao-botao--principal" onClick={() => handleOpenModal(null)}>
          <Icon name="plus" size={18} /> Adicionar Funcionário
        </button>}
      </PageHeader>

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
            aria-label="Buscar funcionários por nome, cargo ou área"
            placeholder="Buscar por nome, cargo ou área..."
            maxLength={255}
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <div className="filter-group">
          <button
            className={`filter-chip ${filterType === 'all' ? 'active' : ''}`}
            aria-pressed={filterType === 'all'}
            onClick={() => setFilterType('all')}
          >
            Todos<span className="chip-count">{estatisticas?.total ?? '—'}</span>
          </button>
          <button
            className={`filter-chip ${filterType === 'ativo' ? 'active' : ''}`}
            aria-pressed={filterType === 'ativo'}
            onClick={() => setFilterType('ativo')}
          >
            Ativos
            <span className="chip-count">
              {estatisticas?.ativos ?? '—'}
            </span>
          </button>
          <button
            className={`filter-chip ${filterType === 'bloqueado' ? 'active' : ''}`}
            aria-pressed={filterType === 'bloqueado'}
            onClick={() => setFilterType('bloqueado')}
          >
            Bloqueados
            <span className="chip-count">
              {estatisticas?.bloqueados ?? '—'}
            </span>
          </button>
        </div>
      </div>

      {/* Tabela de funcionários */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Funcionários Cadastrados</h2>
          <span className="result-count" role="status">{buscando ? 'Buscando…' : error ? 'Consulta indisponível' : `${total} resultado(s)`}</span>
        </div>
        <div className="card-body">
          <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabela de funcionários">
            <table className="data-table lista-registros" role="table" aria-label="Funcionários cadastrados">
              <thead>
                <tr role="row">
                  <th role="columnheader" scope="col">Funcionário</th>
                  <th role="columnheader" scope="col">Situação</th>
                  <th role="columnheader" scope="col">Área</th>
                  <th role="columnheader" scope="col">Data de cadastro</th>
                  <th role="columnheader" scope="col">Nível de acesso</th>
                  <th role="columnheader" scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {buscando ? (
                  <tr role="row"><td role="cell" className="registro-mensagem" colSpan="6"><span role="status">Carregando funcionários…</span></td></tr>
                ) : error ? (
                  <tr role="row"><td role="cell" className="registro-mensagem" colSpan="6">
                    <ErroConsulta erro={error} recurso="os funcionários" tentarNovamente={refresh} />
                  </td></tr>
                ) : employees.length > 0 ? (
                  employees.map((emp) => {
                    const ativo = emp.status === 'ativo';
                    const acoes = [{ rotulo: 'Ver detalhes', icone: 'eye', executar: () => handleViewDetails(emp) }];
                    if (podeGerir) {
                      acoes.push(ativo
                        ? { rotulo: 'Editar', icone: 'edit', executar: () => handleOpenModal(emp) }
                        : { rotulo: 'Liberar acesso', icone: 'check', executar: () => handleAllowAccess(emp.id) });
                      acoes.push({ rotulo: 'Excluir', icone: 'trash', executar: () => handleDelete(emp.id), destrutiva: true });
                    }
                    return (
                      <tr role="row" key={emp.id} className="table-row">
                        <CelulaRegistro tipo="identidade">
                          <div className="employee-info">
                            <div className="employee-avatar" aria-hidden="true">{getInitials(emp.nome)}</div>
                            <div className="employee-details">
                              <span className="employee-name">{emp.nome}</span>
                              <span className="employee-role">{emp.cargo}</span>
                            </div>
                          </div>
                        </CelulaRegistro>
                        <CelulaRegistro tipo="situacao">
                          <span className={`gestao-etiqueta gestao-etiqueta--${ativo ? 'success' : 'danger'}`}>
                            {ativo ? 'Ativo' : 'Bloqueado'}
                          </span>
                        </CelulaRegistro>
                        <CelulaRegistro rotulo="Área">{emp.area}</CelulaRegistro>
                        <CelulaRegistro rotulo="Data de cadastro">{emp.dataCadastro}</CelulaRegistro>
                        <CelulaRegistro rotulo="Nível de acesso">{emp.nivelAcesso}</CelulaRegistro>
                        <CelulaRegistro tipo="acoes"><AcoesRegistro nome={emp.nome} acoes={acoes} /></CelulaRegistro>
                      </tr>
                    );
                  })
                ) : (
                  <tr role="row">
                    <td role="cell" className="registro-mensagem" colSpan="6">
                      <EmptyState
                        icon="users"
                        title={temFiltro ? 'Nenhum funcionário corresponde aos filtros' : 'Nenhum funcionário cadastrado nesta unidade'}
                        message={!temFiltro && !podeGerir ? 'Os funcionários aparecerão aqui após o cadastro pela equipe responsável.' : undefined}
                        action={temFiltro
                          ? <button type="button" className="gestao-botao" onClick={limparFiltros}>Limpar filtros</button>
                          : podeGerir && <button type="button" className="gestao-botao gestao-botao--principal"
                            onClick={() => handleOpenModal(null)}>Adicionar funcionário</button>}
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={paginaVisivel}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            disabled={buscando || Boolean(error)}
          />
        </div>
      </div>

      {/* ===================== MODAL: ADICIONAR/EDITAR ===================== */}
      {showModal && (
        <Modal
          panelClassName="modal-edit"
          title={editingId ? 'Editar Funcionário' : 'Adicionar Funcionário'}
          subtitle={editingId ? 'Atualize as informações' : 'Preencha os dados do novo funcionário'}
          onClose={() => { if (!salvando) handleCloseModal(); }}
          footer={
            <>
              <button className="gestao-botao" onClick={handleCloseModal} disabled={salvando}>
                Cancelar
              </button>
              <button className="gestao-botao gestao-botao--principal" onClick={handleSaveEmployee} disabled={salvando}>
                <Icon name="check" size={16} />
                {salvando ? 'Salvando…' : editingId ? 'Atualizar' : 'Adicionar'}
              </button>
            </>
          }
        >
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="acesso-nome">
                Nome Completo <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-input ${formErrors.nome ? 'form-input--error' : ''}`}
                id="acesso-nome"
                value={formData.nome}
                onChange={(e) => handleFieldChange('nome', e.target.value)}
                placeholder="Ex: João Silva"
              />
              {formErrors.nome && <span className="form-error">{formErrors.nome}</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="acesso-cargo">
                Cargo <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-input ${formErrors.cargo ? 'form-input--error' : ''}`}
                id="acesso-cargo"
                value={formData.cargo}
                onChange={(e) => handleFieldChange('cargo', e.target.value)}
                placeholder="Ex: Operador de Máquinas"
              />
              {formErrors.cargo && <span className="form-error">{formErrors.cargo}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="acesso-area">
                Área/Departamento <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-input ${formErrors.area ? 'form-input--error' : ''}`}
                id="acesso-area"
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
          <fieldset className="acesso-epis-form">
            <legend>EPIs conferidos</legend>
            {CAMPOS_EPI.map(([campo, rotulo]) => (
              <label key={campo}>
                <input type="checkbox" checked={formData[campo]} disabled={salvando}
                  onChange={(event) => setFormData((dados) => ({ ...dados, [campo]: event.target.checked }))} />
                {rotulo}
              </label>
            ))}
          </fieldset>
        </Modal>
      )}

      {/* ===================== MODAL: DETALHES ===================== */}
      {showDetailsModal && viewingEmployee && (
        <Modal
          panelClassName="modal-details"
          title="Detalhes do Funcionário"
          onClose={handleCloseDetailsModal}
          footer={
            <>
              <button className="gestao-botao" onClick={handleCloseDetailsModal}>
                Fechar
              </button>
              {podeGerir && <button
                className="gestao-botao gestao-botao--principal"
                onClick={() => {
                  handleCloseDetailsModal();
                  handleOpenModal(viewingEmployee);
                }}
              >
                <Icon name="edit" size={16} />
                Editar
              </button>}
            </>
          }
        >
          <div className="details-header">
            <div className="details-avatar-large">{getInitials(viewingEmployee.nome)}</div>
            <div className="details-main-info">
              <h2 className="details-name">{viewingEmployee.nome}</h2>
              <p className="details-role">{viewingEmployee.cargo}</p>
              <span className={`gestao-etiqueta gestao-etiqueta--${viewingEmployee.status === 'ativo' ? 'success' : 'danger'}`}>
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
              Cadastro inicial
            </h4>
            <div className="timeline">
              {(viewingEmployee.historico ?? []).map((item, idx) => (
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
