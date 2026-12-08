import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { useColetorDashboard } from '../hooks/useColetorDashboard';

vi.mock('../../../shared/services/api', () => ({
  api: { get: vi.fn(), put: vi.fn() },
}));

const minhas = [
  { id: 'a1', status: 'CONCLUIDO', dataColeta: '2026-11-01T10:00:00', doacao: { nome: 'Vidro', peso: 2.5 } },
  { id: 'a2', status: 'CONCLUIDO', dataColeta: '2026-11-05T10:00:00', doacao: { nome: 'Papel', peso: 10 } },
  { id: 'a3', status: 'CONFIRMADO', dataColeta: '2026-11-20T10:00:00', doacao: { nome: 'Plástico', peso: 3 } },
  { id: 'a4', status: 'CANCELADO', dataColeta: '2026-10-01T10:00:00', doacao: { nome: 'Metal', peso: 7 } },
  ...['b1', 'b2', 'b3'].map((id, i) => ({
    id,
    status: 'CONCLUIDO',
    dataColeta: `2026-09-0${i + 1}T10:00:00`,
    doacao: { nome: 'Óleo de cozinha' },
  })),
];

const respostas = {
  '/api/agendamentos/coletor/c1': minhas,
  '/api/agendamentos/pendentes': [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }],
  '/api/usuarios/me': { id: 'c1', avaliacaoMedia: 5, totalAvaliacoes: 1 },
};

const wrapper = ({ children }) => (
  <AuthContext.Provider value={{ user: { id: 'c1', nome: 'Artur Lima' } }}>{children}</AuthContext.Provider>
);

async function renderizar() {
  const hook = renderHook(() => useColetorDashboard(), { wrapper });
  await waitFor(() => expect(hook.result.current.carregando).toBe(false));
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/api/agendamentos/pendentes'));
  return hook;
}

describe('useColetorDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockImplementation(async (url) => ({ data: respostas[url] }));
  });

  it('usa o primeiro nome do coletor', async () => {
    const { result } = await renderizar();
    expect(result.current.primeiroNome).toBe('Artur');
  });

  it('conta só as coletas concluídas e soma o peso delas', async () => {
    const { result } = await renderizar();
    expect(result.current.coletasFeitas).toBe(5);
    expect(result.current.pesoTotal).toBe(12.5);
  });

  it('mostra as 5 coletas mais recentes', async () => {
    const { result } = await renderizar();
    expect(result.current.recentes.map((c) => c.id)).toEqual(['a3', 'a2', 'a1', 'a4', 'b3']);
    expect(result.current.total).toBe(7);
  });

  it('conta as coletas disponíveis que o back devolve', async () => {
    const { result } = await renderizar();
    await waitFor(() => expect(result.current.disponiveis).toBe(3));
  });

  it('usa a avaliação do /me', async () => {
    const { result } = await renderizar();
    expect(result.current.avaliacao).toBe(5);
  });
});
