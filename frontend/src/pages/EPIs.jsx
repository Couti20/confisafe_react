import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
import { EmptyState, Icon, PageSkeleton, Pagination } from '../components/ui';
import { useEmployees, useEPIs } from '../hooks';
import '../styles/epis.css';

const EPIS = [
  ['epiCapacete', 'Capacete'], ['epiOculos', 'Óculos'], ['epiLuvas', 'Luvas'], ['epiMascara', 'Máscara'],
];

const ABAS = [
  ['funcionarios', 'Por funcionário'], ['areas', 'Por setor'], ['equipamentos', 'Por equipamento'],
];

const CONFORMIDADE = {
  conforme: ['success', 'Conforme'],
  'nao-conforme': ['warning', 'Não conforme'],
  critico: ['danger', 'Crítico'],
};

const FILTROS_CONFORMIDADE = {
  CONFORME: 'Conformes',
  NAO_CONFORME: 'Não conformes',
  CRITICO: 'Críticos',
};

const EPIs = () => {
  const [params, setParams] = useSearchParams();
  const { episList, areas, loading: loadingEpi, error: errorEpi, refresh: refreshEpi } = useEPIs();
  const aba = params.get('aba') || 'funcionarios';
  const abaAtiva = ABAS.some(([id]) => id === aba) ? aba : 'funcionarios';
  const setores = areas.map((area) => area.nome).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const setor = params.get('setor') ?? '';
  const setorAtivo = setores.includes(setor) ? setor : '';
  const filtroEpis = params.get('conformidade');
  const conformidade = Object.hasOwn(FILTROS_CONFORMIDADE, filtroEpis) ? filtroEpis : '';
  const numeroPagina = Number(params.get('pagina'));
  const pagina = Number.isSafeInteger(numeroPagina) && numeroPagina >= 1 ? numeroPagina : 1;
  const { employees: funcionarios, totalPages, loading: loadingEmp, error: errorEmp, refresh: refreshEmp } = useEmployees({
    setor: setorAtivo, conformidade, pagina, habilitado: abaAtiva === 'funcionarios' && !loadingEpi && !errorEpi,
  });
  const paginaVisivel = Math.min(pagina, Math.max(1, totalPages));
  const buscando = loadingEmp || (!errorEmp && paginaVisivel !== pagina);

  useEffect(() => {
    if (abaAtiva !== 'funcionarios' || loadingEpi || errorEpi || loadingEmp || errorEmp || pagina === paginaVisivel) return;
    setParams((anteriores) => {
      const novos = new URLSearchParams(anteriores);
      novos.set('pagina', String(paginaVisivel));
      return novos;
    }, { replace: true });
  }, [abaAtiva, loadingEpi, errorEpi, loadingEmp, errorEmp, pagina, paginaVisivel, setParams]);

  const conformes = areas.reduce((total, area) => total + area.conformes, 0);
  const avaliados = areas.reduce((total, area) => total + area.funcionarios, 0);
  const carregando = loadingEpi;
  const falha = errorEpi;

  function alterarParametro(chave, valor) {
    setParams((anteriores) => {
      const novos = new URLSearchParams(anteriores);
      if (valor) novos.set(chave, valor);
      else novos.delete(chave);
      if (chave === 'setor' || chave === 'conformidade') novos.delete('pagina');
      return novos;
    });
  }

  function atualizar() {
    refreshEmp();
    refreshEpi();
  }

  return (
    <AppLayout className="page-epis">
      <PageHeader title="Conformidade de EPIs" description="Consulte os EPIs registrados por funcionário e setor.">
        <button type="button" onClick={atualizar} disabled={carregando}>
          <Icon name="refresh" size={17} /> Atualizar
        </button>
      </PageHeader>

      {carregando ? <PageSkeleton /> : falha ? (
        <p className="page-error" role="alert">Não foi possível carregar os dados de EPIs. Tente atualizar a página.</p>
      ) : (
        <>
          {avaliados > 0 && (
            <div className="alert-banner">
              <div className="alert-icon"><Icon name="shield" size={22} /></div>
              <div className="alert-content">
                <strong>{conformes} de {avaliados} registros em conformidade</strong>
                <p>{avaliados - conformes} com EPIs pendentes nos registros.</p>
              </div>
            </div>
          )}

          <div className="tabs-section">
            <nav className="tabs-header" aria-label="Visões de EPIs">
              {ABAS.map(([id, nome]) => (
                <button key={id} type="button" className={`tab-btn ${abaAtiva === id ? 'active' : ''}`}
                  aria-pressed={abaAtiva === id} onClick={() => alterarParametro('aba', id)}>
                  {nome}
                </button>
              ))}
            </nav>

            {abaAtiva === 'funcionarios' && (
              <div className="tab-content active">
                <div className="epis-filtro">
                  <label htmlFor="epis-setor">Setor
                    <select id="epis-setor" className="filter-select" value={setorAtivo}
                      onChange={(event) => alterarParametro('setor', event.target.value)}>
                      <option value="">Todos os setores</option>
                      {setores.map((area) => <option key={area}>{area}</option>)}
                    </select>
                  </label>
                  <label htmlFor="epis-conformidade">Conformidade
                    <select id="epis-conformidade" className="filter-select" value={conformidade}
                      onChange={(event) => alterarParametro('conformidade', event.target.value)}>
                      <option value="">Todas as situações</option>
                      {Object.entries(FILTROS_CONFORMIDADE).map(([valor, nome]) => <option key={valor} value={valor}>{nome}</option>)}
                    </select>
                  </label>
                </div>
                {buscando ? <p role="status">Carregando funcionários…</p> : errorEmp ? (
                  <div>
                    <p role="alert">Não foi possível carregar os funcionários.</p>
                    <button type="button" className="btn-secondary" onClick={refreshEmp}>Tentar novamente</button>
                  </div>
                ) : funcionarios.length ? (
                  <div className="table-container" role="region" tabIndex={0} aria-label="Tabela de funcionários">
                    <table className="monitoring-table">
                      <thead>
                        <tr>
                          <th scope="col">Funcionário</th><th scope="col">Setor</th>
                          {EPIS.map(([id, nome]) => <th key={id} scope="col">{nome}</th>)}
                          <th scope="col">Conformidade</th>
                        </tr>
                      </thead>
                      <tbody>
                        {funcionarios.map((funcionario) => {
                          const [cor, status] = CONFORMIDADE[funcionario.statusEpi] ?? ['warning', 'Sem avaliação'];
                          return (
                            <tr key={funcionario.id}>
                              <td><Link className="epis-link" to={`/controle-acesso?busca=${encodeURIComponent(funcionario.nome)}`}>{funcionario.nome}</Link></td>
                              <td>{funcionario.area}</td>
                              {EPIS.map(([id]) => (
                                <td key={id}><span className={`status-badge status-${funcionario[id] ? 'ok' : 'fail'}`}>
                                  {funcionario[id] ? 'Registrado' : 'Pendente'}
                                </span></td>
                              ))}
                              <td><span className={`badge badge-${cor}`}>{status}</span></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : <EmptyState icon="users"
                  title={conformidade || setorAtivo ? 'Nenhum funcionário corresponde aos filtros' : 'Nenhum funcionário cadastrado'}
                  action={!conformidade && !setorAtivo && <Link className="epis-link" to="/controle-acesso">Ir para Controle de Acesso</Link>} />}
                <Pagination currentPage={paginaVisivel} totalPages={totalPages}
                  onPageChange={(valor) => alterarParametro('pagina', String(valor))} disabled={buscando || Boolean(errorEmp)} />
              </div>
            )}

            {abaAtiva === 'areas' && (
              <div className="tab-content active">
                {areas.length ? (
                  <div className="areas-grid">
                    {areas.map((area) => (
                      <article key={area.nome} className={`area-card ${area.status === 'warning' ? 'area-card--warning' : ''}`}>
                        <div className="area-header">
                          <h3>{area.nome}</h3>
                          <span className={`area-status status-${area.status}`}>{area.conformidade}%</span>
                        </div>
                        <p>{area.conformes} de {area.funcionarios} registros em conformidade</p>
                        <Link className="epis-link" to={`/epis?aba=funcionarios&setor=${encodeURIComponent(area.nome)}`}>
                          Ver funcionários do setor
                        </Link>
                      </article>
                    ))}
                  </div>
                ) : <EmptyState icon="shield" title="Nenhum setor para exibir"
                  message="Os setores aparecem após o cadastro de funcionários no Controle de Acesso." />}
              </div>
            )}

            {abaAtiva === 'equipamentos' && (
              <div className="tab-content active">
                {episList.length ? (
                  <div className="epis-grid">
                    {episList.map((epi) => (
                      <article key={epi.id} className="epi-card-equipment">
                        <div className="epi-card-icon">{epi.imagem}</div>
                        <h4>{epi.nome}</h4>
                        <p className="epi-info">{epi.quantidade} de {epi.total} unidades registradas</p>
                      </article>
                    ))}
                  </div>
                ) : <EmptyState icon="shield" title="Nenhum equipamento cadastrado" />}
              </div>
            )}
          </div>
        </>
      )}
    </AppLayout>
  );
};

export default EPIs;
