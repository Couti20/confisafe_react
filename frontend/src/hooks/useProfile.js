import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';

const EMPTY_PERFIL = {
  nomeCompleto: '',
  email: '',
  cargo: '',
  departamento: '',
  telefone: '',
  ramal: '',
};

export function useProfile() {
  const [perfil, setPerfil] = useState(EMPTY_PERFIL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/perfil');
      setPerfil(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const updatePerfil = useCallback(async (data) => {
    const res = await api.put('/perfil', data);
    setPerfil(res.data);
    return res.data;
  }, []);

  const changePassword = useCallback(async ({ senhaAtual, novaSenha }) => {
    await api.post('/perfil/senha', { senhaAtual, novaSenha });
  }, []);

  return { perfil, setPerfil, loading, error, refresh: fetch, updatePerfil, changePassword };
}
