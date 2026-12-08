import api from './api';
import { STORAGE_KEYS, ROUTES } from '../config/constants';

/**
 * Serviço de autenticação
 */
const authService = {
  /**
   * Login de usuário
   * @param {string} email
   * @param {string} senha
   * @returns {Promise} Retorna token JWT e dados do usuário
   */
  login: async (email, senha) => {
    try {
      const response = await api.post('/auth/login', { email, senha });

      // Salva token e dados do usuário
      if (response.data.token) {
        sessionStorage.setItem(STORAGE_KEYS.TOKEN, response.data.token);
        sessionStorage.setItem(STORAGE_KEYS.USER_EMAIL, email);

        if (response.data.usuario) {
          sessionStorage.setItem(
            STORAGE_KEYS.USER_DATA,
            JSON.stringify(response.data.usuario)
          );
        }
      }

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        throw new Error('E-mail ou senha inválidos.');
      }
      throw new Error('Não foi possível entrar agora. Tente novamente.');
    }
  },

  /**
   * Logout do usuário
   */
  logout: () => {
    sessionStorage.clear();
    window.location.href = ROUTES.LOGIN;
  },

  /**
   * Verifica se usuário está autenticado
   * @returns {boolean}
   */
  isAuthenticated: () => {
    return !!sessionStorage.getItem(STORAGE_KEYS.TOKEN);
  },

  /**
   * Obtém dados do usuário logado
   * @returns {object|null}
   */
  getCurrentUser: () => {
    const userData = sessionStorage.getItem(STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  },

  /**
   * Valida token atual
   * @returns {Promise<boolean>}
   */
  validateToken: async () => {
    try {
      await api.get('/auth/validate');
      return true;
    } catch (error) {
      return false;
    }
  },
};

export default authService;
