import api from './api';

export const PERFIS = {
  ADMINISTRADOR: 'Administrador',
  GESTOR: 'Gestor',
  CONSULTA: 'Consulta',
};

const acessoService = {
  contexto: async (signal) => (await api.get('/acesso/contexto', { signal })).data,
  usuarios: async (signal) => (await api.get('/acesso/usuarios', { signal })).data,
  criarUnidade: async (nome) => (await api.post('/acesso/unidades', { nome })).data,
  renomearUnidade: async (id, nome) => (await api.put(`/acesso/unidades/${id}`, { nome })).data,
  criarUsuario: async (dados) => (await api.post('/acesso/usuarios', dados)).data,
  editarAcesso: async (id, dados) => (await api.put(`/acesso/usuarios/${id}`, dados)).data,
};

export default acessoService;
