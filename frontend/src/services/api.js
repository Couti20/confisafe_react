import axios from 'axios';
import { API_BASE_URL, STORAGE_KEYS, ROUTES } from '../config/constants';

// Cria instância do axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token JWT nas requisições
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const unidade = sessionStorage.getItem(STORAGE_KEYS.UNIDADE);
    if (unidade !== null && /^\/(funcionarios|epis|treinamentos|relatorios)(\/|$)/.test(config.url ?? '')) {
      config.headers['X-Unidade-Id'] = unidade;
    }
    return config;
  },
  undefined,
  { synchronous: true }
);

// Interceptor para tratar respostas de erro
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado ou inválido - limpa sessão e volta ao login.
      // Evita loop de redirect se a falha 401 vier da própria tela de login.
      sessionStorage.clear();
      if (window.location.pathname !== ROUTES.LOGIN) {
        window.location.href = ROUTES.LOGIN;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
