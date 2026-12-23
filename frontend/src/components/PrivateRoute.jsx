import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { STORAGE_KEYS, ROUTES } from '../config/constants';
import acessoService from '../services/acessoService';
import { AcessoContext } from '../hooks/useAcesso';
import AppLayout from './Layout/AppLayout';

function RotaAutenticada({ children, somenteAdministrador }) {
  const location = useLocation();
  const [contexto, setContexto] = useState(null);
  const [unidadeId, setUnidadeId] = useState(null);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  const selecionar = useCallback((id) => {
    if (id == null) sessionStorage.removeItem(STORAGE_KEYS.UNIDADE);
    else sessionStorage.setItem(STORAGE_KEYS.UNIDADE, String(id));
    setUnidadeId(id);
  }, []);

  const atualizar = useCallback(async (signal) => {
    const dados = await acessoService.contexto(signal);
    if (signal?.aborted) return;
    const anterior = sessionStorage.getItem(STORAGE_KEYS.UNIDADE);
    const selecionada = dados.unidades.find((unidade) => String(unidade.id) === anterior) ?? dados.unidades[0];
    selecionar(selecionada?.id ?? null);
    setContexto(dados);
  }, [selecionar]);

  useEffect(() => {
    const requisicao = new AbortController();
    atualizar(requisicao.signal).catch(() => {
      if (!requisicao.signal.aborted) setErro(true);
    });
    return () => requisicao.abort();
  }, [atualizar, tentativa]);

  if (erro || !contexto) {
    return (
      <div className="page-loader">
        {erro ? (
          <>
            <p role="alert">Não foi possível carregar seu acesso.</p>
            <button type="button" className="btn-secondary" onClick={() => {
              setErro(false);
              setTentativa((numero) => numero + 1);
            }}>Tentar novamente</button>
          </>
        ) : <span role="status">Carregando seu acesso…</span>}
      </div>
    );
  }

  const administrador = contexto.perfil === 'ADMINISTRADOR';
  const unidade = contexto.unidades.find(({ id }) => id === unidadeId);
  const podeGerir = administrador || contexto.perfil === 'GESTOR';
  const registrarUnidade = (atualizada) => setContexto((anterior) => {
    const filiais = anterior.unidades.filter(({ id }) => id !== 0 && id !== atualizada.id);
    filiais.push(atualizada);
    filiais.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    return { ...anterior, unidades: [anterior.unidades[0], ...filiais] };
  });
  const valor = { ...contexto, administrador, podeGerir, unidade, selecionar, registrarUnidade };

  return (
    <AcessoContext.Provider value={valor}>
      {!unidade && location.pathname !== ROUTES.CONFIGURACOES ? (
        <AppLayout>
          <div className="erro-consulta">
            <p role="status">Sua conta ainda está sem uma unidade vinculada. Fale com o administrador da sua empresa para acessar os módulos.</p>
            <Link className="gestao-botao" to={ROUTES.CONFIGURACOES}>Abrir Configurações</Link>
          </div>
        </AppLayout>
      ) : somenteAdministrador && !administrador ? (
        <AppLayout>
          <div className="erro-consulta">
            <p role="alert">Apenas administradores podem gerenciar unidades e acessos. Fale com o administrador da sua empresa.</p>
            <Link className="gestao-botao" to={ROUTES.INICIAL}>Voltar ao painel</Link>
          </div>
        </AppLayout>
      ) : <Fragment key={unidadeId}>{children}</Fragment>}
    </AcessoContext.Provider>
  );
}

export default function PrivateRoute({ children, somenteAdministrador = false }) {
  const location = useLocation();
  const token = sessionStorage.getItem(STORAGE_KEYS.TOKEN);

  if (!token) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location.pathname }} replace />;
  }

  return <RotaAutenticada somenteAdministrador={somenteAdministrador}>{children}</RotaAutenticada>;
}
