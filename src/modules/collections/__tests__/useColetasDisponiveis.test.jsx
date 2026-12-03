import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { useColetasDisponiveis } from '../hooks/useColetasDisponiveis';

vi.mock('../../../shared/services/api', () => ({
  api: { get: vi.fn(), put: vi.fn() },
}));

vi.mock('react-hot-toast', () => {
  const fn = vi.fn();
  fn.success = vi.fn();
  fn.error = vi.fn();
  return { default: fn };
});

const pendentes = [
  { id: 'a1', doadorId: 'd1', enderecoId: 'e2', dataColeta: '2026-12-10T09:00:00', doacao: { nome: 'Vidro', peso: 3 } },
  { id: 'a2', doadorId: 'd1', enderecoId: 'e1', dataColeta: '2026-12-05T09:00:00', doacao: { nome: 'Papel', peso: 2 } },
];

const respostas = {
  '/api/agendamentos/pendentes': pendentes,
  '/api/usuarios/d1': { id: 'd1', nome: 'Maria', endereco: { logradouro: 'Endereço principal' } },
  '/api/enderecos/e1': { logradouro: 'Rua A', bairro: 'Centro', cidade: 'Irecê', estado: 'BA' },
  '/api/enderecos/e2': { logradouro: 'Rua B', bairro: 'Alto', cidade: 'Irecê', estado: 'BA' },
};

const wrapper = ({ children }) => (
  <AuthContext.Provider value={{ user: { id: 'c1' } }}>{children}</AuthContext.Provider>
);

async function renderizar() {
  const hook = renderHook(() => useColetasDisponiveis(), { wrapper });
  await waitFor(() => expect(hook.result.current.carregando).toBe(false));
  return hook;
}

describe('useColetasDisponiveis', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    api.get.mockImplementation(async (url) => ({ data: respostas[url] }));
  });

  it('usa o endereço do agendamento, não o endereço principal do doador', async () => {
    const { result } = await renderizar();
    const vidro = result.current.coletas.find((c) => c.id === 'a1');
    expect(vidro.endereco.logradouro).toBe('Rua B');
    expect(vidro.doador.nome).toBe('Maria');
  });

  it('ordena pela coleta mais próxima', async () => {
    const { result } = await renderizar();
    expect(result.current.coletasFiltradas.map((c) => c.id)).toEqual(['a2', 'a1']);
  });

  it('aceita a coleta enviando o coletor logado', async () => {
    api.put.mockResolvedValue({ data: {} });
    const { result } = await renderizar();

    await act(async () => {
      await result.current.aceitar('a1');
    });

    expect(api.put).toHaveBeenCalledWith('/api/agendamentos/a1/aceitar', { coletorId: 'c1' });
  });

  it('recusar esconde a coleta e lembra depois de recarregar a tela', async () => {
    const { result, unmount } = await renderizar();

    act(() => {
      result.current.recusar('a1');
    });

    expect(result.current.coletas.map((c) => c.id)).toEqual(['a2']);
    expect(api.put).not.toHaveBeenCalled();

    unmount();
    const { result: novo } = await renderizar();
    expect(novo.current.coletas.map((c) => c.id)).toEqual(['a2']);
  });
});
