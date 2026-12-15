// =============================================================================
// CONFIGURAÇÃO CENTRAL DA APLICAÇÃO
// Constantes usadas em vários pontos do app ficam aqui, evitando "strings
// mágicas" espalhadas (chaves de storage, URL da API, rotas, etc.).
// =============================================================================

// URL base da API (sobrescrevível por variável de ambiente).
export const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const emailConfigurado = process.env.REACT_APP_CONTACT_EMAIL?.trim() || '';
export const CONTACT_EMAIL = /^[^\s@<>?#]+@[^\s@<>?#]+\.[^\s@<>?#]+$/.test(emailConfigurado) ? emailConfigurado : '';

// Chaves usadas no sessionStorage. Sempre importar daqui — nunca digitar a
// string literal direto no código.
export const STORAGE_KEYS = {
  TOKEN: 'confisafe_token',
  USER_EMAIL: 'confisafe_logged_email',
  USER_DATA: 'confisafe_user_data',
  UNIDADE: 'confisafe_unidade',
};

// Rotas da aplicação em um só lugar, para navegação consistente.
export const ROUTES = {
  // Públicas
  LOGIN: '/login',
  CADASTRO: '/cadastro',
  CONTATO: '/contato',
  ESQUECI_SENHA: '/esqueci-senha',
  SERVICOS: '/servicos',
  // Protegidas
  INICIAL: '/inicial',
  EPIS: '/epis',
  CONTROLE_ACESSO: '/controle-acesso',
  TREINAMENTO: '/treinamento',
  RELATORIO: '/relatorio',
  CONFIGURACOES: '/configuracoes',
  GESTAO_ACESSO: '/gestao-acesso',
};
