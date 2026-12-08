import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-hot-toast';
import { api, normalizarErro } from '../api';

vi.mock('react-hot-toast', () => ({
  toast: {
    error: vi.fn(),
  },
}));

describe('api interceptors', () => {
  const originalAdapter = api.defaults.adapter;
  let replaceMock;

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    replaceMock = vi.fn();
    vi.stubGlobal('location', { pathname: '/dashboard', replace: replaceMock });
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    vi.unstubAllGlobals();
  });

  it('envia Authorization Bearer usando ecoCicloToken e ignora token legado', async () => {
    localStorage.setItem('token', 'token-legado');
    let capturedHeaders;

    api.defaults.adapter = async (config) => {
      capturedHeaders = config.headers;
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
    };

    await api.get('/api/teste');
    expect(capturedHeaders.Authorization).toBeUndefined();

    localStorage.setItem('ecoCicloToken', 'token-valido');
    await api.get('/api/teste');
    expect(capturedHeaders.Authorization).toBe('Bearer token-valido');
  });

  it('limpa sessão, exibe toast e redireciona em erro 401 fora do login', async () => {
    const status = 401;
    localStorage.setItem('ecoCicloToken', 'token-expirado');
    localStorage.setItem('ecoCicloUser', JSON.stringify({ nome: 'Maria' }));

    api.defaults.adapter = async (config) => {
      const error = new Error('Unauthorized');
      error.config = config;
      error.response = { status };
      throw error;
    };

    await expect(api.get('/api/agendamentos')).rejects.toThrow();

    expect(localStorage.getItem('ecoCicloToken')).toBeNull();
    expect(localStorage.getItem('ecoCicloUser')).toBeNull();
    expect(toast.error).toHaveBeenCalledWith('Sua sessão expirou. Entre novamente.');
    expect(replaceMock).toHaveBeenCalledWith('/login');
  });

  it('não limpa sessão nem exibe toast quando o erro ocorre na rota /login', async () => {
    localStorage.setItem('ecoCicloToken', 'token-atual');
    localStorage.setItem('ecoCicloUser', JSON.stringify({ nome: 'Maria' }));

    api.defaults.adapter = async (config) => {
      const error = new Error('Credenciais inválidas');
      error.config = config;
      error.response = { status: 401 };
      throw error;
    };

    await expect(api.post('/api/usuarios/login', {})).rejects.toThrow();

    expect(localStorage.getItem('ecoCicloToken')).toBe('token-atual');
    expect(localStorage.getItem('ecoCicloUser')).not.toBeNull();
    expect(toast.error).not.toHaveBeenCalled();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it('não limpa sessão nem exibe toast quando o usuário já está em /login', async () => {
    vi.stubGlobal('location', { pathname: '/login', replace: replaceMock });
    localStorage.setItem('ecoCicloToken', 'token-atual');

    api.defaults.adapter = async (config) => {
      const error = new Error('Forbidden');
      error.config = config;
      error.response = { status: 403 };
      throw error;
    };

    await expect(api.get('/api/usuarios/me')).rejects.toThrow();

    expect(localStorage.getItem('ecoCicloToken')).toBe('token-atual');
    expect(toast.error).not.toHaveBeenCalled();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it.each([403, 500])('não limpa sessão em erro %i (sem permissão ou falha do servidor)', async (status) => {
    localStorage.setItem('ecoCicloToken', 'token-atual');
    localStorage.setItem('ecoCicloUser', JSON.stringify({ nome: 'Maria' }));

    api.defaults.adapter = async (config) => {
      const error = new Error('Server error');
      error.config = config;
      error.response = { status };
      throw error;
    };

    await expect(api.get('/api/agendamentos')).rejects.toThrow();

    expect(localStorage.getItem('ecoCicloToken')).toBe('token-atual');
    expect(localStorage.getItem('ecoCicloUser')).not.toBeNull();
    expect(toast.error).not.toHaveBeenCalled();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it('copia o detail do erro do back para message', async () => {
    api.defaults.adapter = async (config) => {
      const error = new Error('Conflito');
      error.config = config;
      error.response = { status: 409, data: { title: 'Conflito de estado', detail: 'Só é possível aceitar agendamentos pendentes' } };
      throw error;
    };

    const erro = await api.put('/api/agendamentos/1/aceitar').catch((e) => e);
    expect(erro.response.data.message).toBe('Só é possível aceitar agendamentos pendentes');
  });
});

describe('normalizarErro', () => {
  it('usa o primeiro erro de campo nos erros de validação', () => {
    const data = { detail: 'Os dados enviados são inválidos.', errors: { nota: 'deve ser menor ou igual a 5' } };
    expect(normalizarErro(data).message).toBe('deve ser menor ou igual a 5');
  });

  it('mantém a message quando ela já existe', () => {
    expect(normalizarErro({ message: 'original', detail: 'outro' }).message).toBe('original');
  });

  it('não quebra com corpo vazio ou texto', () => {
    expect(normalizarErro(undefined)).toBeUndefined();
    expect(normalizarErro('erro')).toBe('erro');
  });
});
