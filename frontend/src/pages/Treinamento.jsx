import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAcesso } from '../hooks/useAcesso';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
import ErroConsulta from '../components/ui/ErroConsulta';
import { mensagemFalha } from '../utils/mensagensDeAcesso';
import CelulaRegistro from '../components/ui/CelulaRegistro';
import { Icon, ConfirmDialog, PageSkeleton, EmptyState } from '../components/ui';
import { useTreinamentos } from '../hooks';
import '../styles/treinamento.css';

const FORM_VAZIO = { funcionarioNome: '', funcionarioCargo: '', curso: '', dataConclusao: '', validade: '' };
const CAMPOS = [
  ['funcionarioNome', 'Nome do funcionário', 'text'],
  ['funcionarioCargo', 'Cargo', 'text'],
  ['curso', 'Curso', 'text'],
  ['dataConclusao', 'Data de conclusão', 'date'],
  ['validade', 'Validade', 'date'],
];
const STATUS = {
  valido: { filtro: 'Válidos', rotulo: 'Válido', cor: 'success' },
  vencendo: { filtro: 'A vencer', rotulo: 'A vencer', cor: 'warning' },
  vencido: { filtro: 'Vencidos', rotulo: 'Vencido', cor: 'danger' },
};

const Treinamento = () => {
  const { podeGerir } = useAcesso();
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState('');
  const [treinamentoExcluir, setTreinamentoExcluir] = useState(null);
  const { trainings, createTraining, deleteTraining, loading, error, refresh } = useTreinamentos();

  const statusParam = params.get('status');
  const filtro = Object.hasOwn(STATUS, statusParam) ? statusParam : '';
  const treinamentos = filtro ? trainings.filter((treinamento) => treinamento.status === filtro) : trainings;

  function mudarFiltro(valor) {
    setParams((anteriores) => {
      const novos = new URLSearchParams(anteriores);
      if (valor) novos.set('status', valor);
      else novos.delete('status');
      return novos;
    });
  }

  function abrirFormulario() {
    setErroForm('');
    setForm(FORM_VAZIO);
  }

  async function salvar(event) {
    event.preventDefault();
    if (salvando) return;
    setErroForm('');
    const dados = Object.fromEntries(Object.entries(form).map(([chave, valor]) => [chave, valor.trim()]));
    if (Object.values(dados).some((valor) => !valor)) {
      setErroForm('Preencha todos os campos.');
      return;
    }
    if (dados.validade < dados.dataConclusao) {
      setErroForm('A validade precisa ser igual ou posterior à data de conclusão.');
      return;
    }
    setSalvando(true);
    try {
      await createTraining(dados);
      setForm(null);
      setParams({});
      toast.success('Treinamento cadastrado.');
    } catch (erro) {
      setErroForm(mensagemFalha(erro, 'Não foi possível salvar o treinamento. Tente novamente.', 'registrar treinamentos'));
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    const id = treinamentoExcluir.id;
    setTreinamentoExcluir(null);
    try {
      await deleteTraining(id);
      toast.success('Treinamento excluído.');
    } catch (erro) {
      toast.error(mensagemFalha(erro, 'Não foi possível excluir o treinamento. Tente novamente.', 'excluir treinamentos'));
    }
  }

  return (
    <AppLayout className="page-treinamento">
      <PageHeader title="Treinamentos" description={podeGerir ? "Registre capacitações concluídas e acompanhe sua validade."
        : "Consulte as capacitações registradas nesta unidade e suas validades."}>
        {podeGerir && <button type="button" className="gestao-botao gestao-botao--principal" onClick={abrirFormulario} disabled={loading || Boolean(error) || Boolean(form)}>
          <Icon name="plus" size={17} /> Novo treinamento
        </button>}
      </PageHeader>

      {form && (
        <form className="treinamento-form" onSubmit={salvar}>
          <h3>Novo treinamento</h3>
          <div className="treinamento-campos">
            {CAMPOS.map(([chave, rotulo, tipo]) => (
              <div key={chave}>
                <label htmlFor={chave}>{rotulo}</label>
                <input id={chave} type={tipo} value={form[chave]} required readOnly={salvando}
                  maxLength={tipo === 'text' ? 255 : undefined}
                  min={chave === 'validade' && form.dataConclusao ? form.dataConclusao : undefined}
                  onChange={(event) => setForm({ ...form, [chave]: event.target.value })} />
              </div>
            ))}
          </div>
          {erroForm && <p role="alert">{erroForm}</p>}
          <div className="header-actions">
            <button type="button" className="gestao-botao" disabled={salvando} onClick={() => setForm(null)}>Cancelar</button>
            <button type="submit" className="gestao-botao gestao-botao--principal" disabled={salvando}>{salvando ? 'Salvando…' : 'Cadastrar treinamento'}</button>
          </div>
        </form>
      )}

      {loading ? <PageSkeleton /> : error ? (
        <ErroConsulta erro={error} recurso="os treinamentos" tentarNovamente={refresh} />
      ) : (
        <section className="tabs-section" aria-labelledby="treinamentos-lista">
          <div className="treinamento-filtro">
            <h3 id="treinamentos-lista">Registros de treinamento</h3>
            <div>
              <label htmlFor="treinamento-status">Validade</label>
              <select id="treinamento-status" className="filter-select" value={filtro} onChange={(event) => mudarFiltro(event.target.value)}>
                <option value="">Todos</option>
                {Object.entries(STATUS).map(([id, item]) => <option key={id} value={id}>{item.filtro}</option>)}
              </select>
            </div>
          </div>
          {treinamentos.length ? (
            <div className="table-container">
              <table className="training-table lista-registros" role="table" aria-label="Registros de treinamento">
                <thead>
                  <tr role="row">
                    <th role="columnheader" scope="col">Funcionário</th>
                    <th role="columnheader" scope="col">Situação</th>
                    <th role="columnheader" scope="col">Curso</th>
                    <th role="columnheader" scope="col">Conclusão</th>
                    <th role="columnheader" scope="col">Validade</th>
                    {podeGerir && <th role="columnheader" scope="col">Ações</th>}
                  </tr>
                </thead>
                <tbody>
                  {treinamentos.map((treinamento) => {
                    const status = STATUS[treinamento.status];
                    return (
                      <tr role="row" key={treinamento.id}>
                        <CelulaRegistro tipo="identidade">
                          <div className="employee-cell"><div>
                            <strong>{treinamento.funcionarioNome}</strong><span>{treinamento.funcionarioCargo}</span>
                          </div></div>
                        </CelulaRegistro>
                        <CelulaRegistro tipo="situacao">
                          <span className={`gestao-etiqueta gestao-etiqueta--${status?.cor ?? ''}`}>{status?.rotulo ?? 'Sem status'}</span>
                        </CelulaRegistro>
                        <CelulaRegistro rotulo="Curso">{treinamento.curso}</CelulaRegistro>
                        <CelulaRegistro rotulo="Conclusão">{treinamento.dataConclusao || '—'}</CelulaRegistro>
                        <CelulaRegistro rotulo="Validade">{treinamento.validade || '—'}</CelulaRegistro>
                        {podeGerir && <CelulaRegistro tipo="acoes">
                          <button type="button" className="gestao-botao gestao-botao--perigo"
                            aria-label={`Excluir treinamento de ${treinamento.funcionarioNome}`}
                            onClick={() => setTreinamentoExcluir(treinamento)}><Icon name="trash" size={16} /> Excluir</button>
                        </CelulaRegistro>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon="book-open"
              title={filtro ? 'Nenhum treinamento corresponde ao filtro' : 'Nenhum treinamento cadastrado nesta unidade'}
              message={!filtro && !podeGerir ? 'Os treinamentos aparecerão aqui após o registro pela equipe responsável.' : undefined}
              action={filtro
                ? <button type="button" className="gestao-botao" onClick={() => mudarFiltro('')}>Limpar filtro</button>
                : podeGerir && !form && <button type="button" className="gestao-botao gestao-botao--principal"
                  onClick={abrirFormulario}>Novo treinamento</button>} />
          )}
        </section>
      )}

      <ConfirmDialog open={Boolean(treinamentoExcluir)} title="Excluir treinamento"
        message={treinamentoExcluir && `Excluir o registro de ${treinamentoExcluir.curso} para ${treinamentoExcluir.funcionarioNome}?`}
        confirmLabel="Excluir" onConfirm={excluir} onCancel={() => setTreinamentoExcluir(null)} />
    </AppLayout>
  );
};

export default Treinamento;
