import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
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
  {
    id: 'a1',
    dataColeta: '2026-12-10T09:00:00',
    doacao: { nome: 'Vidro', peso: 3 },
    endereco: { logradouro: 'Rua B', numero: '10', bairro: 'Alto', cidade: 'Irecê', estado: 'BA' },
  },
  {
    id: 'a2',
    dataColeta: '2026-12-05T09:00:00',
    doacao: { nome: 'Papel', peso: 2 },
    endereco: { logradouro: 'Rua A', bairro: 'Centro', cidade: 'Irecê', estado: 'BA' },
  },
];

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
    api.get.mockResolvedValue({ data: pendentes });
  });

  it('usa o endereço que vem dentro do agendamento', async () => {
    const { result } = await renderizar();
    const vidro = result.current.coletas.find((c) => c.id === 'a1');
    expect(vidro.endereco.completo).toBe('Rua B, 10 - Alto - Irecê/BA');
    expect(api.get).toHaveBeenCalledTimes(1);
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

  it('recusa pela API e recarrega a lista', async () => {
    api.put.mockResolvedValue({});
    const { result } = await renderizar();

    let ok;
    await act(async () => {
      ok = await result.current.recusar('a1');
    });

    expect(ok).toBe(true);
    expect(api.put).toHaveBeenCalledWith('/api/agendamentos/a1/recusar', { coletorId: 'c1' });
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  it('mostra a mensagem do back quando a ação falha', async () => {
    api.put.mockRejectedValue({ response: { data: { message: 'Só é possível recusar agendamentos pendentes' } } });
    const { result } = await renderizar();

    await act(async () => {
      await result.current.recusar('a1');
    });

    expect(toast.error).toHaveBeenCalledWith('Só é possível recusar agendamentos pendentes');
  });
});
