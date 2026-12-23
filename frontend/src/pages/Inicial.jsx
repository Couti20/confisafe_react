import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
import ErroConsulta from '../components/ui/ErroConsulta';
import { useAcesso } from '../hooks/useAcesso';
import { acessoNegado } from '../utils/mensagensDeAcesso';
import Icon from '../components/ui/Icon';
import api from '../services/api';
import '../styles/inicial.css';

const numero = new Intl.NumberFormat('pt-BR');
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const quantidade = (total, singular, plural) => `${numero.format(total)} ${total === 1 ? singular : plural}`;
const proporcaoConformes = (conformes, total) => `${numero.format(conformes)} de ${numero.format(total)} em conformidade`;

const totalValido = (valor) => Number.isSafeInteger(valor) && valor >= 0;
const temTotais = (dados, campos) => campos.every((campo) => totalValido(dados?.[campo]));

const fontes = [
  ['/funcionarios/estatisticas', (dados) => temTotais(dados, ['total', 'ativos', 'bloqueados'])],
  ['/epis/areas', (dados) => Array.isArray(dados) && dados.every((area) =>
    typeof area?.nome === 'string' && temTotais(area, ['funcionarios', 'conformes', 'alertas', 'conformidade']))],
  ['/treinamentos/estatisticas', (dados) => temTotais(dados, ['total', 'vencidos', 'vencendo'])],
];

function Indicador({ icone, titulo, valor, detalhe, cor, destino }) {
  return (
    <Link to={destino} className={`painel-indicador painel-indicador--${cor}`}>
      <span className="painel-indicador-icone"><Icon name={icone} size={21} /></span>
      <span className="painel-indicador-titulo">{titulo}</span>
      <strong>{valor}</strong>
      <span className="painel-indicador-detalhe">{detalhe}</span>
      <Icon name="arrow-right" className="painel-indicador-seta" size={18} />
    </Link>
  );
}

function Pendencia({ destino, icone, titulo, detalhe, quantidade, cor }) {
  return (
    <li>
      <Link to={destino} className={`painel-pendencia painel-pendencia--${cor}`}>
        <span className="painel-pendencia-icone"><Icon name={icone} size={17} /></span>
        <span><strong>{titulo}</strong><small>{detalhe}</small></span>
        <span className="painel-pendencia-total">{numero.format(quantidade)}</span>
        <Icon name="chevron-right" size={16} />
      </Link>
    </li>
  );
}

const Inicial = () => {
  const { podeGerir } = useAcesso();
  const [atualizacao, setAtualizacao] = useState(0);
  const [estado, setEstado] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.allSettled(fontes.map(async ([url, validar]) => {
      const { data } = await api.get(url, { signal: controller.signal });
      if (!validar(data)) throw new Error('Resposta inválida para o painel.');
      return data;
    }))
      .then((resultados) => {
        if (!controller.signal.aborted) setEstado({ resultados, hora: new Date() });
      });
    return () => controller.abort();
  }, [atualizacao]);

  const resultados = estado?.resultados ?? [];
  const [equipe, areas, treinamentos] = resultados.map((resultado) => resultado.value);
  const carregando = estado === null;
  const erros = resultados.filter((resultado) => resultado.status === 'rejected');
  const painelBloqueado = erros.length === fontes.length && erros.every(({ reason }) => acessoNegado(reason));
  const acessoParcial = erros.some(({ reason }) => acessoNegado(reason));
  const totalAvaliados = areas?.reduce((total, area) => total + area.funcionarios, 0) ?? 0;
  const totalConformes = areas?.reduce((total, area) => total + area.conformes, 0) ?? 0;
  const criticosDisponiveis = areas?.every((area) => totalValido(area.criticos)) ?? false;
  const totalCriticos = criticosDisponiveis ? areas.reduce((total, area) => total + area.criticos, 0) : null;
  const percentual = totalAvaliados ? Math.round(totalConformes * 100 / totalAvaliados) : null;
  let detalheEpis = 'Dados indisponíveis';
  if (areas) {
    detalheEpis = totalAvaliados
      ? proporcaoConformes(totalConformes, totalAvaliados)
      : 'Sem funcionários cadastrados';
  }
  let textoPendencias = 'Não foi possível verificar todas as pendências.';
  if (equipe && treinamentos && criticosDisponiveis) {
    textoPendencias = equipe.total || treinamentos.total
      ? 'Nenhum registro crítico de EPI, treinamento vencido ou a vencer, ou funcionário bloqueado.'
      : 'As pendências aparecem após o cadastro de funcionários e treinamentos.';
  }
  const setores = [...(areas ?? [])].sort((a, b) =>
    a.conformidade - b.conformidade || b.alertas - a.alertas || a.nome.localeCompare(b.nome, 'pt-BR'));
  const pendencias = [
    { destino: '/epis?aba=funcionarios&conformidade=CRITICO', icone: 'shield', titulo: 'EPIs em situação crítica',
      detalhe: 'Conferir funcionários com registros críticos de EPI', quantidade: totalCriticos, cor: 'vermelho' },
    { destino: '/treinamento?status=vencido', icone: 'alert-circle', titulo: 'Treinamentos vencidos',
      detalhe: 'Revisar registros com validade expirada', quantidade: treinamentos?.vencidos, cor: 'vermelho' },
    { destino: '/treinamento?status=vencendo', icone: 'clock', titulo: 'Treinamentos a vencer',
      detalhe: 'Programar a renovação com antecedência', quantidade: treinamentos?.vencendo, cor: 'ambar' },
    { destino: '/controle-acesso?status=bloqueado', icone: 'lock', titulo: 'Funcionários bloqueados',
      detalhe: 'Conferir a situação dos acessos', quantidade: equipe?.bloqueados, cor: 'azul' },
  ].filter(({ quantidade }) => quantidade > 0);

  function atualizar() {
    setEstado(null);
    setAtualizacao((valor) => valor + 1);
  }

  return (
    <AppLayout className="page-inicial">
      <div className="painel-gestao">
        <PageHeader title="Painel de gestão" description="Acompanhe a equipe, a conformidade de EPIs e as capacitações da unidade ativa.">
          {estado && erros.length === 0 && <span>Atualizado às {hora.format(estado.hora)}</span>}
          {!painelBloqueado && <button type="button" onClick={atualizar} disabled={carregando}>
            <Icon name="refresh" size={16} /> Atualizar dados
          </button>}
        </PageHeader>

        {carregando ? (
          <div className="painel-aviso" role="status"><Icon name="refresh" size={20} /> Carregando o painel…</div>
        ) : painelBloqueado ? (
          <ErroConsulta erro={erros[0].reason} recurso="os indicadores desta unidade" />
        ) : (
          <>
            {erros.length > 0 && (
              <div className="painel-aviso" role="alert">
                <Icon name="alert-circle" size={20} />
                {erros.length === fontes.length
                  ? 'Não foi possível carregar o painel. Tente atualizar os dados.'
                  : 'Parte dos indicadores está indisponível. Tente atualizar os dados.'}
                {acessoParcial && ' Se o acesso continuar indisponível, fale com o administrador da sua empresa.'}
              </div>
            )}
            <section aria-label="Indicadores da unidade ativa" className="painel-indicadores">
              <Indicador icone="users" titulo="Funcionários cadastrados" cor="azul" destino="/controle-acesso"
                valor={equipe ? numero.format(equipe.total) : '—'}
                detalhe={equipe ? `${quantidade(equipe.ativos, 'ativo', 'ativos')} · ${quantidade(equipe.bloqueados, 'bloqueado', 'bloqueados')}` : 'Dados indisponíveis'} />
              <Indicador icone="shield" titulo="Conformidade de EPIs" cor="verde" destino="/epis?aba=areas"
                valor={percentual === null ? '—' : `${percentual}%`}
                detalhe={detalheEpis} />
              <Indicador icone="book-open" titulo="Treinamentos cadastrados" cor="azul" destino="/treinamento"
                valor={treinamentos ? numero.format(treinamentos.total) : '—'}
                detalhe={treinamentos ? `${quantidade(treinamentos.vencidos, 'vencido', 'vencidos')} · ${numero.format(treinamentos.vencendo)} a vencer` : 'Dados indisponíveis'} />
            </section>

            <div className="painel-detalhes">
              <section className="painel-cartao" aria-labelledby="painel-pendencias">
                <header>
                  <h3 id="painel-pendencias">Pendências para revisar</h3>
                  <p>Acesse a lista filtrada de cada item.</p>
                </header>
                {pendencias.length > 0 ? (
                  <ul className="painel-pendencias">
                    {pendencias.map((pendencia) => <Pendencia key={pendencia.destino} {...pendencia} />)}
                  </ul>
                ) : (
                  <p className="painel-vazio">{textoPendencias}</p>
                )}
              </section>

              <section className="painel-cartao" aria-labelledby="painel-setores">
                <header>
                  <h3 id="painel-setores">Conformidade por setor</h3>
                  <p>Calculada a partir dos EPIs registrados por funcionário.</p>
                </header>
                {!areas ? <p className="painel-vazio">Não foi possível consultar os setores.</p> : setores.length === 0 ? (
                  <p className="painel-vazio">{podeGerir
                    ? 'Cadastre funcionários e registre seus EPIs no Controle de Acesso para acompanhar os setores.'
                    : 'Os setores aparecerão aqui após o registro de funcionários e EPIs pela equipe responsável.'}</p>
                ) : (
                  <ul className="painel-setores">
                    {setores.slice(0, 6).map((setor) => (
                      <li key={setor.nome}>
                        <div className="painel-setor-rotulo">
                          <strong>{setor.nome}</strong>
                          <span>{setor.conformidade}%</span>
                        </div>
                        <div className="painel-setor-trilho" aria-hidden="true">
                          <span className={setor.conformidade < 90 ? 'painel-setor-atencao' : ''}
                            style={{ width: `${setor.conformidade}%` }} />
                        </div>
                        <small>{proporcaoConformes(setor.conformes, setor.funcionarios)}</small>
                      </li>
                    ))}
                  </ul>
                )}
                <Link className="painel-link" to="/epis?aba=areas">Ver todos os setores <Icon name="arrow-right" size={16} /></Link>
              </section>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default Inicial;
