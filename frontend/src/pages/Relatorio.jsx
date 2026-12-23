import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../config/constants';
import ErroConsulta from '../components/ui/ErroConsulta';
import { mensagemFalha } from '../utils/mensagensDeAcesso';
import { useAcesso } from '../hooks/useAcesso';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
import { Icon } from '../components/ui';
import relatorioService from '../services/relatorioService';
import '../styles/relatorio.css';

const RELATORIOS = {
  funcionarios: {
    titulo: 'Funcionários',
    descricao: 'Cadastro por setor, nível de acesso e situação.',
    icone: 'users',
    rota: ROUTES.CONTROLE_ACESSO,
    setor: true,
    data: 'Data de cadastro',
    status: [['ATIVO', 'Ativos'], ['BLOQUEADO', 'Bloqueados']],
  },
  epis: {
    titulo: 'Conformidade de EPIs',
    descricao: 'Equipamentos conferidos por funcionário e setor.',
    icone: 'shield',
    rota: ROUTES.CONTROLE_ACESSO,
    setor: true,
    status: [['CONFORME', 'Conformes'], ['NAO_CONFORME', 'Não conformes'], ['CRITICO', 'Críticos']],
  },
  treinamentos: {
    titulo: 'Treinamentos',
    descricao: 'Registros de conclusão, validade e vencimentos.',
    icone: 'book-open',
    rota: ROUTES.TREINAMENTO,
    data: 'Data de conclusão',
    status: [['VALIDO', 'Válidos'], ['VENCENDO', 'A vencer'], ['VENCIDO', 'Vencidos']],
  },
};

const FILTROS_VAZIOS = { setor: '', status: '', de: '', ate: '' };
const numero = new Intl.NumberFormat('pt-BR');

function baixarArquivo(blob, tipo) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `confisafe-${tipo}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const Relatorio = () => {
  const { podeGerir } = useAcesso();
  const requisicaoCsv = useRef(null);
  useEffect(() => () => requisicaoCsv.current?.abort(), []);

  const [consulta, setConsulta] = useState({ tipo: 'funcionarios', filtros: {}, pagina: 1 });
  const [filtros, setFiltros] = useState(FILTROS_VAZIOS);
  const [resultado, setResultado] = useState(null);
  const [setores, setSetores] = useState(null);
  const [exportando, setExportando] = useState(false);
  const [erroExportacao, setErroExportacao] = useState('');
  const [erroFiltro, setErroFiltro] = useState('');

  const relatorio = RELATORIOS[consulta.tipo];
  const resposta = resultado?.consulta === consulta ? resultado : null;
  const dados = resposta?.dados;
  const carregando = !resposta;
  const temFiltros = Object.keys(consulta.filtros).length > 0;
  const filtrosPendentes = Object.entries(filtros).some(([chave, valor]) => valor !== (consulta.filtros[chave] || ''));

  useEffect(() => {
    const controller = new AbortController();
    relatorioService.setores(controller.signal)
      .then((lista) => { if (!controller.signal.aborted && Array.isArray(lista)) setSetores(lista); })
      .catch(() => { if (!controller.signal.aborted) setSetores(null); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    relatorioService.consultar(consulta.tipo, consulta.filtros, consulta.pagina, controller.signal)
      .then((dados) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(dados?.colunas) || !Array.isArray(dados.registros)
            || !Number.isSafeInteger(dados.totalRegistros) || !Number.isSafeInteger(dados.totalPaginas)) {
          throw new Error('Resposta inválida.');
        }
        if (consulta.pagina > 1 && dados.totalPaginas < consulta.pagina) {
          setConsulta({ ...consulta, pagina: Math.max(1, dados.totalPaginas) });
          return;
        }
        setResultado({ consulta, dados });
      })
      .catch((erro) => {
        if (controller.signal.aborted) return;
        setResultado({ consulta, erro });
      });
    return () => controller.abort();
  }, [consulta]);

  function trocarTipo(tipo) {
    if (tipo === consulta.tipo) return;
    setFiltros(FILTROS_VAZIOS);
    setErroFiltro('');
    setErroExportacao('');
    setConsulta({ tipo, filtros: {}, pagina: 1 });
  }

  function alterarFiltro(event) {
    setErroFiltro('');
    const { name, value } = event.target;
    setFiltros((anteriores) => ({ ...anteriores, [name]: value }));
  }

  function aplicarFiltros(event) {
    event.preventDefault();
    if (filtros.de && filtros.ate && filtros.de > filtros.ate) {
      setErroFiltro('A data inicial deve ser igual ou anterior à data final.');
      return;
    }
    const ativos = Object.fromEntries(Object.entries(filtros)
      .map(([chave, valor]) => [chave, valor.trim()]).filter(([, valor]) => valor));
    setFiltros({ ...FILTROS_VAZIOS, ...ativos });
    setErroExportacao('');
    setConsulta({ tipo: consulta.tipo, filtros: ativos, pagina: 1 });
  }

  function limparFiltros() {
    setFiltros(FILTROS_VAZIOS);
    setErroFiltro('');
    setErroExportacao('');
    setConsulta({ tipo: consulta.tipo, filtros: {}, pagina: 1 });
  }

  async function exportar() {
    if (!podeGerir || exportando || carregando || filtrosPendentes || !dados?.totalRegistros) return;
    setExportando(true);
    setErroExportacao('');
    const requisicao = new AbortController();
    requisicaoCsv.current = requisicao;
    try {
      const arquivo = await relatorioService.exportarCsv(consulta.tipo, consulta.filtros, requisicao.signal);
      if (!requisicao.signal.aborted) baixarArquivo(arquivo, consulta.tipo);
    } catch (erro) {
      if (!requisicao.signal.aborted) {
        setErroExportacao(mensagemFalha(erro, 'Não foi possível baixar o CSV. Tente novamente.', 'exportar este relatório'));
      }
    } finally {
      if (!requisicao.signal.aborted) setExportando(false);
    }
  }

  return (
    <AppLayout className="page-relatorio">
      <div className="relatorios-gestao">
        <PageHeader title="Relatórios de gestão" description={podeGerir ? "Consulte os registros desta unidade e baixe os resultados em CSV."
          : "Consulte os registros desta unidade."} />

        <nav className="relatorios-tipos" aria-label="Tipos de relatório">
          {Object.entries(RELATORIOS).map(([tipo, item]) => (
            <button key={tipo} type="button" aria-pressed={consulta.tipo === tipo} onClick={() => trocarTipo(tipo)}>
              <span className="relatorios-tipo-icone"><Icon name={item.icone} size={22} /></span>
              <span><strong>{item.titulo}</strong><small>{item.descricao}</small></span>
            </button>
          ))}
        </nav>

        <section className="relatorios-cartao" aria-labelledby="relatorios-filtros">
          <h3 id="relatorios-filtros">Filtros</h3>
          <form onSubmit={aplicarFiltros}>
            <div className="relatorios-campos">
              {relatorio.setor && (
                <div>
                  <label htmlFor="filtro-setor">Setor</label>
                  {setores === null ? (
                    <input id="filtro-setor" name="setor" maxLength={255} value={filtros.setor}
                      onChange={alterarFiltro} placeholder="Nome do setor" />
                  ) : (
                    <select id="filtro-setor" name="setor" value={filtros.setor} onChange={alterarFiltro}>
                      <option value="">Todos os setores</option>
                      {setores.map((setor) => <option key={setor}>{setor}</option>)}
                    </select>
                  )}
                </div>
              )}
              <div>
                <label htmlFor="filtro-status">Situação</label>
                <select id="filtro-status" name="status" value={filtros.status} onChange={alterarFiltro}>
                  <option value="">Todas</option>
                  {relatorio.status.map(([status, titulo]) => <option key={status} value={status}>{titulo}</option>)}
                </select>
              </div>
              {relatorio.data && (
                <>
                  <div>
                    <label htmlFor="filtro-de">{relatorio.data} inicial</label>
                    <input id="filtro-de" name="de" type="date" max="9999-12-31"
                      value={filtros.de} onChange={alterarFiltro} />
                  </div>
                  <div>
                    <label htmlFor="filtro-ate">{relatorio.data} final</label>
                    <input id="filtro-ate" name="ate" type="date" max="9999-12-31"
                      value={filtros.ate} onChange={alterarFiltro} />
                  </div>
                </>
              )}
            </div>
            {erroFiltro && <p className="relatorios-erro" role="alert">{erroFiltro}</p>}
            <div className="relatorios-acoes">
              <button type="submit" className="relatorios-primario">Aplicar filtros</button>
              <button type="button" className="relatorios-secundario" onClick={limparFiltros}
                disabled={!filtrosPendentes && !temFiltros}>Limpar</button>
            </div>
          </form>
        </section>

        <section className="relatorios-cartao relatorios-resultados" aria-labelledby="relatorios-resultados" aria-busy={carregando}>
          <header className="relatorios-tabela-cabecalho">
            <div>
              <h3 id="relatorios-resultados">{relatorio.titulo}</h3>
              {dados && <p role="status">{numero.format(dados.totalRegistros)} {dados.totalRegistros === 1 ? 'registro encontrado' : 'registros encontrados'}</p>}
            </div>
            {podeGerir && <button type="button" className="relatorios-secundario" onClick={exportar}
              disabled={exportando || carregando || filtrosPendentes || !dados?.totalRegistros}>
              <Icon name="download" size={17} /> {exportando ? 'Preparando…' : 'Baixar CSV'}
            </button>}
          </header>

          {filtrosPendentes && <p className="relatorios-nota" role="status">Aplique os filtros para atualizar os resultados.</p>}
          {erroExportacao && <p className="relatorios-erro" role="alert">{erroExportacao}</p>}

          {carregando ? <p className="relatorios-nota" role="status">Carregando registros…</p> : resposta.erro ? (
            <ErroConsulta erro={resposta.erro} recurso="os registros do relatório"
              mensagem={resposta.erro.response?.status === 400 ? resposta.erro.response.data?.erro : undefined}
              tentarNovamente={() => setConsulta({ ...consulta })} />
          ) : dados.registros.length === 0 ? (
            <div className="relatorios-vazio">
              <p>{temFiltros ? 'Nenhum registro corresponde aos filtros aplicados.' : 'Ainda não há registros para este relatório na unidade ativa.'}</p>
              {temFiltros ? (
                <button type="button" className="relatorios-secundario" onClick={limparFiltros}>Limpar filtros</button>
              ) : podeGerir && (
                <div>
                  <p>Registre os dados no módulo correspondente para gerar o relatório.</p>
                  <Link className="relatorios-secundario" to={relatorio.rota}>Abrir módulo de origem</Link>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="relatorios-tabela" role="region" tabIndex={0} aria-label="Registros do relatório">
                <table>
                  <thead><tr>{dados.colunas.map((coluna) => <th key={coluna} scope="col">{coluna}</th>)}</tr></thead>
                  <tbody>
                    {dados.registros.map((registro, indice) => (
                      <tr key={indice}>
                        {registro.map((valor, posicao) => <td key={posicao}>{valor || '—'}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {dados.totalPaginas > 1 && (
                <nav className="relatorios-paginacao" aria-label="Páginas do relatório">
                  <button type="button" className="relatorios-secundario" disabled={consulta.pagina <= 1}
                    onClick={() => setConsulta({ ...consulta, pagina: consulta.pagina - 1 })}>Anterior</button>
                  <span>Página {numero.format(consulta.pagina)} de {numero.format(dados.totalPaginas)}</span>
                  <button type="button" className="relatorios-secundario" disabled={consulta.pagina >= dados.totalPaginas}
                    onClick={() => setConsulta({ ...consulta, pagina: consulta.pagina + 1 })}>Próxima</button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

export default Relatorio;
