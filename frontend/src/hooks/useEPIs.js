import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';

export function useEPIs() {
  const [episList, setEpisList] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [episRes, areasRes] = await Promise.all([
        api.get('/epis'),
        api.get('/epis/areas'),
      ]);
      setEpisList(episRes.data);
      setAreas(areasRes.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const createEpi = useCallback(async (req) => {
    const res = await api.post('/epis', req);
    setEpisList((prev) => [...prev, res.data]);
    return res.data;
  }, []);

  const updateEpi = useCallback(async (id, req) => {
    const res = await api.put(`/epis/${id}`, req);
    setEpisList((prev) => prev.map((e) => (e.id === id ? res.data : e)));
    return res.data;
  }, []);

  const deleteEpi = useCallback(async (id) => {
    await api.delete(`/epis/${id}`);
    setEpisList((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return {
    episList,
    setEpisList,
    areas,
    setAreas,
    loading,
    error,
    refresh: fetch,
    createEpi,
    updateEpi,
    deleteEpi,
  };
}
