import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';

export function useEmployees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/funcionarios');
      setEmployees(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const addEmployee = useCallback(async (req) => {
    const res = await api.post('/funcionarios', req);
    setEmployees((prev) => [...prev, res.data]);
    return res.data;
  }, []);

  const updateEmployee = useCallback(async (id, req) => {
    const res = await api.put(`/funcionarios/${id}`, req);
    setEmployees((prev) => prev.map((e) => (e.id === id ? res.data : e)));
    return res.data;
  }, []);

  const deleteEmployee = useCallback(async (id) => {
    await api.delete(`/funcionarios/${id}`);
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const toggleStatus = useCallback(async (id) => {
    const res = await api.patch(`/funcionarios/${id}/status`);
    setEmployees((prev) => prev.map((e) => (e.id === id ? res.data : e)));
    return res.data;
  }, []);

  return {
    employees,
    setEmployees,
    loading,
    error,
    refresh: fetch,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    toggleStatus,
  };
}
