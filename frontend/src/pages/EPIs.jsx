import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
import { useAcesso } from '../hooks/useAcesso';
import { ROUTES } from '../config/constants';
import ErroConsulta from '../components/ui/ErroConsulta';
import { acessoNegado } from '../utils/mensagensDeAcesso';
import CelulaRegistro from '../components/ui/CelulaRegistro';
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
  const { podeGerir } = useAcesso();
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
  const temFiltro = Boolean(conformidade || setorAtivo);

  function alterarParametro(chave, valor) {
    setParams((anteriores) => {
      const novos = new URLSearchParams(anteriores);
      if (valor) novos.set(chave, valor);
      else novos.delete(chave);
      if (chave === 'setor' || chave === 'conformidade') novos.delete('pagina');
      return novos;
    });
  }

  function limparFiltros() {
    setParams((anteriores) => {
      const novos = new URLSearchParams(anteriores);
      novos.delete('setor');
      novos.delete('conformidade');
      novos.delete('pagina');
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
        {!acessoNegado(errorEpi) && <button type="button" onClick={atualizar} disabled={carregando}>
          <Icon name="refresh" size={17} /> Atualizar
        </button>}
      </PageHeader>

      {carregando ? <PageSkeleton /> : errorEpi ? (
        <ErroConsulta erro={errorEpi} recurso="os dados de EPIs" tentarNovamente={atualizar} />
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
                  <ErroConsulta erro={errorEmp} recurso="os funcionários" tentarNovamente={refreshEmp} />
                ) : funcionarios.length ? (
                  <div className="table-container" role="region" tabIndex={0} aria-label="Tabela de funcionários">
                    <table className="monitoring-table lista-registros" role="table" aria-label="Conformidade por funcionário">
                      <thead>
                        <tr role="row">
                          <th role="columnheader" scope="col">Funcionário</th>
                          <th role="columnheader" scope="col">Conformidade</th>
                          <th role="columnheader" scope="col">Setor</th>
                          {EPIS.map(([id, nome]) => <th role="columnheader" key={id} scope="col">{nome}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {funcionarios.map((funcionario) => {
                          const [cor, status] = CONFORMIDADE[funcionario.statusEpi] ?? ['', 'Sem avaliação'];
                          return (
                            <tr role="row" key={funcionario.id}>
                              <CelulaRegistro tipo="identidade">
                                <Link className="epis-link" to={`/controle-acesso?busca=${encodeURIComponent(funcionario.nome)}`}>
                                  {funcionario.nome}
                                </Link>
                              </CelulaRegistro>
                              <CelulaRegistro tipo="situacao">
                                <span className={`gestao-etiqueta gestao-etiqueta--${cor}`}>{status}</span>
                              </CelulaRegistro>
                              <CelulaRegistro rotulo="Setor">{funcionario.area}</CelulaRegistro>
                              {EPIS.map(([id, nome]) => (
                                <CelulaRegistro key={id} rotulo={nome}>
                                  <span className={`gestao-etiqueta gestao-etiqueta--${funcionario[id] ? 'success' : 'warning'}`}>
                                    {funcionario[id] ? 'Registrado' : 'Pendente'}
                                  </span>
                                </CelulaRegistro>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : <EmptyState icon="users"
                  title={temFiltro ? 'Nenhum funcionário corresponde aos filtros' : 'Nenhum funcionário cadastrado nesta unidade'}
                  message={!temFiltro && !podeGerir ? 'Os registros de EPIs por funcionário aparecerão aqui após o cadastro pela equipe responsável.' : undefined}
                  action={temFiltro
                    ? <button type="button" className="gestao-botao" onClick={limparFiltros}>Limpar filtros</button>
                    : podeGerir && <Link className="gestao-botao gestao-botao--principal" to={ROUTES.CONTROLE_ACESSO}>Ir para Controle de Acesso</Link>} />}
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
                          <span className={`gestao-etiqueta gestao-etiqueta--${area.status === 'ok' ? 'success' : 'warning'}`}>
                            {area.conformidade}% em conformidade
                          </span>
                        </div>
                        <p>{area.conformes} de {area.funcionarios} registros em conformidade</p>
                        <Link className="epis-link" to={`/epis?aba=funcionarios&setor=${encodeURIComponent(area.nome)}`}>
                          Ver funcionários do setor
                        </Link>
                      </article>
                    ))}
                  </div>
                ) : <EmptyState icon="shield" title="Nenhum setor para exibir"
                  message={podeGerir ? 'Cadastre os funcionários e seus setores em Controle de Acesso.'
                    : 'Os setores aparecerão aqui após o cadastro dos funcionários pela equipe responsável.'}
                  action={podeGerir && <Link className="gestao-botao" to={ROUTES.CONTROLE_ACESSO}>Ir para Controle de Acesso</Link>} />}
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
