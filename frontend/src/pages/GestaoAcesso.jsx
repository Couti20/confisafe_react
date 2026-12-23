import React, { useEffect, useState } from 'react';
import AppLayout from '../components/Layout/AppLayout';
import PageHeader from '../components/ui/PageHeader';
import ErroConsulta from '../components/ui/ErroConsulta';
import { mensagemFalha } from '../utils/mensagensDeAcesso';
import Modal from '../components/ui/Modal';
import { useAcesso } from '../hooks/useAcesso';
import acessoService, { PERFIS } from '../services/acessoService';
import '../styles/gestao-acesso.css';

const FORMULARIO_VAZIO = { nome: '', email: '', senha: '', unidadeId: 0, perfil: 'CONSULTA' };
const TITULOS = {
  novaUnidade: 'Nova unidade',
  renomearUnidade: 'Renomear unidade',
  novoUsuario: 'Novo usuário',
  editarUsuario: 'Editar acesso',
};

export default function GestaoAcesso() {
  const { unidades, registrarUnidade } = useAcesso();
  const [usuarios, setUsuarios] = useState(null);
  const [tentativa, setTentativa] = useState(0);
  const [erroLista, setErroLista] = useState(null);
  const [dialogo, setDialogo] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VAZIO);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    const requisicao = new AbortController();
    acessoService.usuarios(requisicao.signal).then((dados) => {
      if (!requisicao.signal.aborted) setUsuarios(dados);
    }).catch((falha) => {
      if (!requisicao.signal.aborted) setErroLista(falha);
    });
    return () => requisicao.abort();
  }, [tentativa]);

  function abrir(tipo, registro) {
    setMensagem('');
    setErro('');
    setFormulario({ ...FORMULARIO_VAZIO, ...registro });
    setDialogo({ tipo, id: registro?.id });
  }

  function fechar() {
    if (salvando) return;
    setDialogo(null);
    setFormulario(FORMULARIO_VAZIO);
  }

  function alterar(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  const tipo = dialogo?.tipo;
  const criandoUsuario = tipo === 'novoUsuario';
  const editandoUnidade = tipo === 'novaUnidade' || tipo === 'renomearUnidade';

  async function salvar(evento) {
    evento.preventDefault();
    if (salvando) return;
    setSalvando(true);
    setErro('');
    const { nome, email, senha, unidadeId, perfil } = formulario;
    try {
      if (editandoUnidade) {
        const atualizada = dialogo.id
          ? await acessoService.renomearUnidade(dialogo.id, nome.trim())
          : await acessoService.criarUnidade(nome.trim());
        registrarUnidade(atualizada);
        setMensagem(dialogo.id ? 'Unidade renomeada.' : 'Unidade cadastrada.');
      } else {
        const atribuicao = { unidadeId: Number(unidadeId), perfil };
        const atualizado = criandoUsuario
          ? await acessoService.criarUsuario({ nome: nome.trim(), email: email.trim(), senha, ...atribuicao })
          : await acessoService.editarAcesso(dialogo.id, atribuicao);
        setUsuarios((lista) => [...lista.filter(({ id }) => id !== atualizado.id), atualizado]
          .sort((a, b) => (a.nome || a.email).localeCompare(b.nome || b.email, 'pt-BR')));
        setMensagem(criandoUsuario ? 'Usuário cadastrado.' : 'Acesso atualizado.');
      }
      fechar();
    } catch (falha) {
      const status = falha.response?.status;
      const mensagem = falha.response?.data?.erro ?? (status === 400
        ? 'Confira os campos antes de salvar.'
        : 'Não foi possível salvar. Tente novamente.');
      setErro(mensagemFalha(falha, mensagem, 'gerenciar unidades e acessos'));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <AppLayout className="page-gestao-acesso">
      <PageHeader title="Unidades e acessos" description="Cadastre unidades e defina o acesso de cada usuário." />
      {mensagem && <p className="gestao-acesso-mensagem" role="status">{mensagem}</p>}

      <div className="gestao-acesso-paineis">
        <section className="gestao-acesso-cartao" aria-labelledby="unidades-titulo">
          <div className="gestao-acesso-cabecalho">
            <h2 id="unidades-titulo">Unidades</h2>
            <button className="gestao-acesso-acao" type="button" onClick={() => abrir('novaUnidade')}>Nova unidade</button>
          </div>
          <ul>
            {unidades.map((unidade) => (
              <li key={unidade.id}>
                <strong>{unidade.nome}</strong>
                {unidade.id !== 0 && <button type="button" aria-label={`Renomear ${unidade.nome}`}
                  onClick={() => abrir('renomearUnidade', unidade)}>Renomear</button>}
              </li>
            ))}
          </ul>
        </section>

        <section className="gestao-acesso-cartao" aria-labelledby="usuarios-titulo">
          <div className="gestao-acesso-cabecalho">
            <h2 id="usuarios-titulo">Usuários</h2>
            <button className="gestao-acesso-acao" type="button" disabled={!usuarios}
              onClick={() => abrir('novoUsuario')}>Novo usuário</button>
          </div>
          <p>O gestor pode editar registros e exportar CSV na sua unidade. O perfil Consulta tem acesso de leitura.</p>
          {erroLista ? (
            <ErroConsulta erro={erroLista} recurso="os usuários" tentarNovamente={() => {
              setErroLista(null);
              setTentativa((atual) => atual + 1);
            }} />
          ) : !usuarios ? <p role="status">Carregando usuários…</p> : usuarios.length === 0 ? (
            <p>Nenhum usuário adicional cadastrado.</p>
          ) : (
            <ul>
              {usuarios.map((usuario) => (
                <li key={usuario.id}>
                  <div>
                    <strong>{usuario.nome || usuario.email}</strong>
                    {usuario.nome && <span>{usuario.email}</span>}
                    <span>{unidades.find(({ id }) => id === usuario.unidadeId)?.nome ?? 'Unidade indisponível'} · {PERFIS[usuario.perfil]}</span>
                  </div>
                  <button type="button" aria-label={`Editar acesso de ${usuario.email}`}
                    onClick={() => abrir('editarUsuario', usuario)}>Editar acesso</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {dialogo && (
        <Modal title={TITULOS[tipo]} onClose={fechar} panelClassName="gestao-acesso-modal"
          footer={
            <>
              <button type="button" disabled={salvando} onClick={fechar}>Cancelar</button>
              <button type="submit" form="gestao-acesso-form" className="gestao-acesso-acao" disabled={salvando}>
                {salvando ? 'Salvando…' : 'Salvar'}
              </button>
            </>
          }>
          <form id="gestao-acesso-form" onSubmit={salvar}>
            {editandoUnidade || criandoUsuario ? (
              <label>{editandoUnidade ? 'Nome da unidade' : 'Nome completo'}
                <input name="nome" value={formulario.nome} onChange={alterar} required maxLength={editandoUnidade ? 120 : 255} />
              </label>
            ) : <p>{formulario.email}</p>}
            {criandoUsuario && (
              <>
                <label>E-mail
                  <input name="email" type="email" value={formulario.email} onChange={alterar} required maxLength={254} />
                </label>
                <label>Senha inicial
                  <input name="senha" type="password" value={formulario.senha} onChange={alterar}
                    required minLength={12} maxLength={72} autoComplete="new-password" />
                  <small>Use pelo menos 12 caracteres. O usuário pode alterar a senha em Configurações.</small>
                </label>
              </>
            )}
            {!editandoUnidade && (
              <>
                <label>Unidade
                  <select name="unidadeId" value={formulario.unidadeId} onChange={alterar}>
                    {unidades.map(({ id, nome }) => <option value={id} key={id}>{nome}</option>)}
                  </select>
                </label>
                <label>Perfil de acesso
                  <select name="perfil" value={formulario.perfil} onChange={alterar}>
                    <option value="CONSULTA">{PERFIS.CONSULTA}</option>
                    <option value="GESTOR">{PERFIS.GESTOR}</option>
                  </select>
                </label>
              </>
            )}
            {erro && <p className="gestao-acesso-erro" role="alert">{erro}</p>}
          </form>
        </Modal>
      )}
    </AppLayout>
  );
}
