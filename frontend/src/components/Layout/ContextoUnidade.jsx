import React from 'react';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '../../config/constants';
import { useAcesso } from '../../hooks/useAcesso';
import { PERFIS } from '../../services/acessoService';
import '../../styles/contexto-unidade.css';

export default function ContextoUnidade() {
  const { empresa, unidade, unidades, perfil, administrador, selecionar } = useAcesso();
  const { pathname } = useLocation();
  const paginaAdministrativa = pathname === ROUTES.GESTAO_ACESSO || pathname === ROUTES.CONFIGURACOES;
  const podeTrocar = administrador && unidade && unidades.length > 1 && !paginaAdministrativa;

  return (
    <section className="contexto-unidade" aria-label="Empresa, unidade ativa e perfil">
      <span className="contexto-unidade-empresa" title={empresa || undefined}>{empresa}</span>
      <div className="contexto-unidade-escopo">
        {podeTrocar ? (
          <label className="contexto-unidade-ativo">
            <span>Unidade ativa</span>
            <select id="contexto-unidade-seletor" value={unidade.id} title={unidade.nome} onChange={(evento) => {
              selecionar(Number(evento.target.value));
              requestAnimationFrame(() => document.getElementById('contexto-unidade-seletor')?.focus());
            }}>
              {unidades.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
            </select>
          </label>
        ) : (
          <p className="contexto-unidade-ativo">
            <span>Unidade ativa</span>
            <strong title={unidade?.nome}>{unidade?.nome ?? 'Sem unidade vinculada'}</strong>
          </p>
        )}
        <p className="contexto-unidade-perfil">
          <span>Perfil</span>
          <strong>{PERFIS[perfil] ?? 'Sem vínculo'}</strong>
        </p>
      </div>
    </section>
  );
}
