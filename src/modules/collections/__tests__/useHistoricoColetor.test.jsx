import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { useHistoricoColetor } from '../hooks/useHistoricoColetor';

vi.mock('../../../shared/services/api', () => ({
  api: { get: vi.fn(), put: vi.fn() },
}));

vi.mock('react-hot-toast', () => {
  const fn = vi.fn();
  fn.success = vi.fn();
  fn.error = vi.fn();
  return { default: fn };
});

const respostas = {
  '/api/agendamentos/coletor/c1': [
    { id: 'a1', status: 'CONCLUIDO', doadorId: 'd1', enderecoId: 'e1', dataColeta: '2026-11-03T10:00:00', doacao: { nome: 'Vidro' } },
    { id: 'a2', status: 'CONFIRMADO', doadorId: 'd1', enderecoId: 'e1', dataColeta: '2026-11-20T10:00:00', doacao: { nome: 'Papel' } },
  ],
  '/api/usuarios/d1': { nome: 'Maria' },
  '/api/enderecos/e1': { logradouro: 'Rua A', bairro: 'Centro', cidade: 'Irecê', estado: 'BA' },
  '/api/avaliacoes': [
    { coletorId: 'c1', nota: 5 },
    { coletorId: 'c1', nota: 4 },
    { coletorId: 'outro', nota: 1 },
  ],
};

const wrapper = ({ children }) => (
  <AuthContext.Provider value={{ user: { id: 'c1' } }}>{children}</AuthContext.Provider>
);

async function renderizar() {
  const hook = renderHook(() => useHistoricoColetor(), { wrapper });
  await waitFor(() => expect(hook.result.current.carregando).toBe(false));
  return hook;
}

describe('useHistoricoColetor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockImplementation(async (url) => ({ data: respostas[url] }));
  });

  it('carrega as coletas do coletor da mais recente para a mais antiga', async () => {
    const { result } = await renderizar();
    expect(result.current.coletas.map((c) => c.id)).toEqual(['a2', 'a1']);
    expect(result.current.coletas[0].doador.nome).toBe('Maria');
    expect(result.current.coletas[0].endereco.completo).toBe('Rua A - Centro - Irecê/BA');
  });

  it('calcula a média só das avaliações do coletor', async () => {
    const { result } = await renderizar();
    expect(result.current.avaliacao).toBe(4.5);
  });

  it('não tem média quando o coletor ainda não foi avaliado', async () => {
    api.get.mockImplementation(async (url) => ({ data: url === '/api/avaliacoes' ? [] : respostas[url] }));
    const { result } = await renderizar();
    expect(result.current.avaliacao).toBeNull();
  });

  it('cancela a coleta e avisa', async () => {
    api.put.mockResolvedValue({});
    const { result } = await renderizar();

    let ok;
    await act(async () => {
      ok = await result.current.cancelar('a2');
    });

    expect(ok).toBe(true);
    expect(api.put).toHaveBeenCalledWith('/api/agendamentos/a2/cancelar');
    expect(toast.success).toHaveBeenCalledWith('Coleta cancelada.');
  });
});
