import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';

export function useTreinamentos() {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/treinamentos');
      setTrainings(res.data.map(formatarTreinamento));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const createTraining = useCallback(async (req) => {
    const res = await api.post('/treinamentos', req);
    const t = res.data;
    setTrainings((prev) => [...prev, formatarTreinamento(t)]);
    return t;
  }, []);

  const deleteTraining = useCallback(async (id) => {
    await api.delete(`/treinamentos/${id}`);
    setTrainings((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    trainings,
    loading,
    error,
    refresh: fetch,
    createTraining,
    deleteTraining,
  };
}

function formatarTreinamento(treinamento) {
  return {
    ...treinamento,
    dataConclusao: formatarData(treinamento.dataConclusao),
    validade: formatarData(treinamento.validade),
    status: treinamento.status?.toLowerCase() ?? 'valido',
  };
}

function formatarData(iso) {
  if (!iso) return '';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}
