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

// O back responde erros no formato ProblemDetail: a mensagem vem em `detail`
// e os erros de validação em `errors`. Copia para `message`, que é o que as telas leem.
export function normalizarErro(data) {
  if (!data || typeof data !== 'object' || data.message) return data;
  const primeiroErroDeCampo = data.errors && Object.values(data.errors)[0];
  const message = primeiroErroDeCampo || data.detail;
  return message ? { ...data, message } : data;
}

// 3. Interceptor de resposta: só o 401 encerra a sessão. O 403 é falta de permissão
// para um recurso específico e não deve deslogar o usuário.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      error.response.data = normalizarErro(error.response.data);
    }

    const status = error.response?.status;
    const isLoginRequest = error.config?.url?.includes('/login');
    const isLoginPage = window.location.pathname === '/login';

    if (status === 401 && !isLoginRequest && !isLoginPage) {
      localStorage.removeItem('ecoCicloToken');
      localStorage.removeItem('ecoCicloUser');
      toast.error('Sua sessão expirou. Entre novamente.');
      window.location.replace('/login');
    }

    return Promise.reject(error);
  }
);