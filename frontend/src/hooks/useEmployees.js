import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';

const VAZIO = { registros: [], totalRegistros: 0, totalPaginas: 0 };

export function useEmployees({ busca = '', status = '', setor = '', conformidade = '', pagina = 1,
  habilitado = true, comEstatisticas = false } = {}) {
  const [resposta, setResposta] = useState(null);
  const [estatisticas, setEstatisticas] = useState(null);
  const [revisao, setRevisao] = useState(0);
  const chave = JSON.stringify([busca, status, setor, conformidade, pagina, revisao]);
  const atual = resposta?.chave === chave ? resposta : null;
  const dados = atual?.dados ?? VAZIO;

  useEffect(() => {
    if (!habilitado) return;
    const controller = new AbortController();
    api.get('/funcionarios/pagina', { params: { busca, status, setor, pagina, ...(conformidade && { conformidade }) }, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResposta({ chave, dados: data });
      })
      .catch((erro) => {
        if (!controller.signal.aborted) setResposta({ chave, erro });
      });
    return () => controller.abort();
  }, [busca, status, setor, conformidade, pagina, chave, habilitado]);

  useEffect(() => {
    if (!comEstatisticas) return;
    const controller = new AbortController();
    api.get('/funcionarios/estatisticas', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setEstatisticas(data); })
      .catch(() => { if (!controller.signal.aborted) setEstatisticas(null); });
    return () => controller.abort();
  }, [comEstatisticas, revisao]);

  const refresh = useCallback(() => setRevisao((valor) => valor + 1), []);
  const registrarAlteracao = async (method, path, data) => {
    const resposta = await api.request({ method, url: path, data });
    refresh();
    return resposta.data;
  };

  return {
    employees: dados.registros,
    total: dados.totalRegistros,
    totalPages: atual?.dados?.totalPaginas ?? resposta?.dados?.totalPaginas ?? 0,
    estatisticas,
    loading: habilitado && !atual,
    error: atual?.erro,
    refresh,
    addEmployee: (req) => registrarAlteracao('post', '/funcionarios', req),
    updateEmployee: (id, req) => registrarAlteracao('put', `/funcionarios/${id}`, req),
    deleteEmployee: (id) => registrarAlteracao('delete', `/funcionarios/${id}`),
    toggleStatus: (id) => registrarAlteracao('patch', `/funcionarios/${id}/status`),
  };
}
