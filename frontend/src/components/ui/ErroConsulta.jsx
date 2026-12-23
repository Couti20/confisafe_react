import React from 'react';
import { acessoNegado, mensagemFalha } from '../../utils/mensagensDeAcesso';

export default function ErroConsulta({ erro, recurso, tentarNovamente, mensagem }) {
  return (
    <div className="erro-consulta">
      <p role="alert">
        {mensagemFalha(erro, mensagem ?? `Não foi possível carregar ${recurso}.`, `consultar ${recurso}`)}
      </p>
      {tentarNovamente && !acessoNegado(erro) && (
        <button type="button" className="gestao-botao" onClick={tentarNovamente}>Tentar novamente</button>
      )}
    </div>
  );
}
