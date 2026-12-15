import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAcesso } from '../hooks/useAcesso';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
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

  function mudarFiltro(event) {
    const valor = event.target.value;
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
    } catch {
      setErroForm('Não foi possível salvar o treinamento. Tente novamente.');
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
    } catch {
      toast.error('Não foi possível excluir o treinamento.');
    }
  }

  return (
    <AppLayout className="page-treinamento">
      <PageHeader title="Treinamentos" description={podeGerir ? "Registre capacitações concluídas e acompanhe sua validade."
        : "Consulte as capacitações registradas nesta unidade e suas validades."}>
        {podeGerir && <button type="button" onClick={abrirFormulario} disabled={loading || Boolean(error) || Boolean(form)}>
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
            <button type="button" className="btn-secondary" disabled={salvando} onClick={() => setForm(null)}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={salvando}>{salvando ? 'Salvando…' : 'Cadastrar treinamento'}</button>
          </div>
        </form>
      )}

      {loading ? <PageSkeleton /> : error ? (
        <div>
          <p className="page-error" role="alert">Não foi possível carregar os treinamentos.</p>
          <button type="button" className="btn-secondary" onClick={refresh}>Tentar novamente</button>
        </div>
      ) : (
        <section className="tabs-section" aria-labelledby="treinamentos-lista">
          <div className="treinamento-filtro">
            <h3 id="treinamentos-lista">Registros de treinamento</h3>
            <div>
              <label htmlFor="treinamento-status">Validade</label>
              <select id="treinamento-status" className="filter-select" value={filtro} onChange={mudarFiltro}>
                <option value="">Todos</option>
                {Object.entries(STATUS).map(([id, item]) => <option key={id} value={id}>{item.filtro}</option>)}
              </select>
            </div>
          </div>
          {treinamentos.length ? (
            <div className="table-container">
              <table className="training-table">
                <thead>
                  <tr>
                    <th scope="col">Funcionário</th><th scope="col">Curso</th><th scope="col">Conclusão</th>
                    <th scope="col">Validade</th><th scope="col">Status</th>{podeGerir && <th scope="col">Ações</th>}
                  </tr>
                </thead>
                <tbody>
                  {treinamentos.map((treinamento) => {
                    const status = STATUS[treinamento.status];
                    return (
                      <tr key={treinamento.id}>
                        <td><div className="employee-cell"><div>
                          <strong>{treinamento.funcionarioNome}</strong><span>{treinamento.funcionarioCargo}</span>
                        </div></div></td>
                        <td>{treinamento.curso}</td>
                        <td>{treinamento.dataConclusao || '—'}</td>
                        <td>{treinamento.validade || '—'}</td>
                        <td><span className={`badge badge-${status?.cor ?? 'warning'}`}>{status?.rotulo ?? 'Sem status'}</span></td>
                        {podeGerir && <td><button type="button" className="btn-icon btn-icon-danger"
                          aria-label={`Excluir treinamento de ${treinamento.funcionarioNome}`}
                          onClick={() => setTreinamentoExcluir(treinamento)}><Icon name="trash" size={16} /></button></td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon="book-open" title={filtro ? 'Nenhum registro com esse status' : 'Nenhum treinamento cadastrado'}
              message={filtro ? 'Selecione outro filtro para consultar os registros.' : 'Use Novo treinamento para registrar uma capacitação concluída.'} />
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
