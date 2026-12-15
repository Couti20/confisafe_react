import React from 'react';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '../../config/constants';
import { useAcesso } from '../../hooks/useAcesso';
import { PERFIS } from '../../services/acessoService';
import '../../styles/contexto-unidade.css';

export default function ContextoUnidade() {
  const { empresa, unidade, unidades, perfil, administrador, selecionar } = useAcesso();
  const { pathname } = useLocation();
  if (!unidade) return null;

  const areaAdministrativa = pathname === ROUTES.GESTAO_ACESSO || pathname === ROUTES.CONFIGURACOES;

  return (
    <section className="contexto-unidade" aria-label="Empresa, unidade e perfil">
      <div className="contexto-unidade-identidade">
        <strong>{empresa}</strong>
        <span>Perfil {PERFIS[perfil]}</span>
      </div>
      {administrador && unidades.length > 1 && !areaAdministrativa ? (
        <label>
          Unidade
          <select id="contexto-unidade-seletor" value={unidade.id} onChange={(evento) => {
            selecionar(Number(evento.target.value));
            requestAnimationFrame(() => document.getElementById('contexto-unidade-seletor')?.focus());
          }}>
            {unidades.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
          </select>
        </label>
      ) : !areaAdministrativa && <p>Unidade <strong>{unidade.nome}</strong></p>}
    </section>
  );
}
