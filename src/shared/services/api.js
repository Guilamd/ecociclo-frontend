import axios from 'axios';
import { toast } from 'react-hot-toast';

const apiUrl = import.meta.env.VITE_API_URL?.trim();

if (!apiUrl) {
  console.error(
    '[EcoCiclo] Variável de ambiente obrigatória ausente: VITE_API_URL. Configure-a no arquivo .env.'
  );
}

// 1. Cria a configuração da API e exporta para o resto do projeto
export const api = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. Interceptor de requisição
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ecoCicloToken');

  if (token && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

// 3. Interceptor de resposta para tratar sessão expirada (401 / 403)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthError = status === 401 || status === 403;
    const isLoginRequest = error.config?.url?.includes('/login');
    const isLoginPage = window.location.pathname === '/login';

    if (isAuthError && !isLoginRequest && !isLoginPage) {
      localStorage.removeItem('ecoCicloToken');
      localStorage.removeItem('ecoCicloUser');
      toast.error('Sua sessão expirou. Entre novamente.');
      window.location.replace('/login');
    }

    return Promise.reject(error);
  }
);