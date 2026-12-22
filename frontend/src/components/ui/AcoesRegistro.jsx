import React, { useRef } from 'react';
import Icon from './Icon';

export default function AcoesRegistro({ nome, acoes }) {
  const painel = useRef(null);
  const botao = useRef(null);

  function fechar() {
    painel.current.open = false;
    botao.current.focus();
  }

  return (
    <details ref={painel} className="registro-acoes-lista" onKeyDown={(event) => {
      if (event.key === 'Escape' && painel.current.open) {
        event.preventDefault();
        event.stopPropagation();
        fechar();
      }
    }}>
      <summary ref={botao} className="gestao-botao" aria-label={`Ações de ${nome}`}>
        Ações <Icon name="chevron-right" size={14} />
      </summary>
      <div className="registro-acoes-opcoes">
        {acoes.map(({ rotulo, icone, executar, destrutiva }) => (
          <button key={rotulo} type="button" className={`gestao-botao${destrutiva ? ' gestao-botao--perigo' : ''}`}
            onClick={() => { fechar(); executar(); }}>
            <Icon name={icone} size={16} /> {rotulo}
          </button>
        ))}
      </div>
    </details>
  );
}
