import api from './api';

const relatorioService = {
  setores: async (signal) => (await api.get('/relatorios/setores', { signal })).data,

  consultar: async (tipo, filtros, pagina, signal) => (
    await api.get(`/relatorios/${tipo}`, { params: { ...filtros, pagina }, signal })
  ).data,

  exportarCsv: async (tipo, filtros, signal) => (
    await api.get(`/relatorios/${tipo}/csv`, { params: filtros, responseType: 'blob', signal })
  ).data,
};

export default relatorioService;
