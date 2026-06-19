import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';

// Cursos e agenda são estáticos por enquanto (não há endpoint no backend)
const MOCK_COURSES = [
  {
    id: 1,
    nome: 'NR-33 Trabalhador Autorizado',
    cargaHoraria: '16 horas',
    treinados: 8,
    validos: 6,
    vencendo: 1,
    vencidos: 1,
    descricao: 'Capacitação para trabalho em espaços confinados',
  },
  {
    id: 2,
    nome: 'NR-33 Vigias',
    cargaHoraria: '16 horas',
    treinados: 4,
    validos: 2,
    vencendo: 1,
    vencidos: 1,
    descricao: 'Treinamento para vigias de espaços confinados',
  },
  {
    id: 3,
    nome: 'NR-33 Supervisor de Entrada',
    cargaHoraria: '40 horas',
    treinados: 3,
    validos: 1,
    vencendo: 0,
    vencidos: 2,
    descricao: 'Formação para supervisores de entrada',
  },
];

const MOCK_SCHEDULED = [
  {
    id: 1,
    curso: 'NR-33 Trabalhador Autorizado',
    data: '18/12/2024',
    horario: '08:00 - 17:00',
    local: 'Sala de Treinamento A',
    instrutor: 'Prof. Ricardo Almeida',
    vagas: 15,
    inscritos: 12,
    status: 'confirmado',
  },
  {
    id: 2,
    curso: 'NR-33 Vigias',
    data: '20/12/2024',
    horario: '08:00 - 17:00',
    local: 'Sala de Treinamento B',
    instrutor: 'Prof. Ricardo Almeida',
    vagas: 10,
    inscritos: 8,
    status: 'confirmado',
  },
  {
    id: 3,
    curso: 'NR-33 Supervisor de Entrada',
    data: '08/01/2025',
    horario: '08:00 - 18:00',
    local: 'Auditório Principal',
    instrutor: 'Prof. Fernanda Costa',
    vagas: 20,
    inscritos: 5,
    status: 'inscricoes_abertas',
  },
];

export function useTreinamentos() {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const courses = MOCK_COURSES;
  const scheduledTrainings = MOCK_SCHEDULED;

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/treinamentos');
      // Backend retorna LocalDate (yyyy-MM-dd); formata para exibição dd/MM/yyyy
      const formatados = res.data.map((t) => ({
        ...t,
        iniciais: t.iniciais || gerarIniciais(t.funcionarioNome),
        dataConclusao: formatarData(t.dataConclusao),
        validade: formatarData(t.validade),
        status: t.status ? t.status.toLowerCase() : 'valido',
      }));
      setTrainings(formatados);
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
    setTrainings((prev) => [
      ...prev,
      {
        ...t,
        iniciais: gerarIniciais(t.funcionarioNome),
        dataConclusao: formatarData(t.dataConclusao),
        validade: formatarData(t.validade),
        status: t.status ? t.status.toLowerCase() : 'valido',
      },
    ]);
    return t;
  }, []);

  const deleteTraining = useCallback(async (id) => {
    await api.delete(`/treinamentos/${id}`);
    setTrainings((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    trainings,
    setTrainings,
    courses,
    scheduledTrainings,
    loading,
    error,
    refresh: fetch,
    createTraining,
    deleteTraining,
  };
}

function gerarIniciais(nome) {
  if (!nome) return '?';
  const partes = nome.trim().split(/\s+/);
  if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function formatarData(iso) {
  if (!iso) return '';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}
