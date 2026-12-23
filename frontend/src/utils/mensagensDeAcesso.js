export function acessoNegado(erro) {
  return erro?.response?.status === 403;
}

export function mensagemFalha(erro, mensagem, acao) {
  return acessoNegado(erro)
    ? `Você não tem permissão para ${acao}. Fale com o administrador da sua empresa.`
    : mensagem;
}
