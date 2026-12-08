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

const endereco = { logradouro: 'Rua A', bairro: 'Centro', cidade: 'Irecê', estado: 'BA' };

let respostas;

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
    respostas = {
      '/api/agendamentos/coletor/c1': [
        { id: 'a1', status: 'CONCLUIDO', endereco, dataColeta: '2026-11-03T10:00:00', doacao: { nome: 'Vidro' } },
        { id: 'a2', status: 'CONFIRMADO', endereco, dataColeta: '2026-11-20T10:00:00', doacao: { nome: 'Papel' } },
      ],
      '/api/agendamentos/a1/rota': { contato: { nome: 'Maria', telefone: '74999990001' } },
      '/api/agendamentos/a2/rota': { contato: { nome: 'Maria', telefone: '74999990001' } },
      '/api/usuarios/me': { id: 'c1', avaliacaoMedia: 4.5, totalAvaliacoes: 2 },
    };
    api.get.mockImplementation(async (url) => ({ data: respostas[url] }));
  });

  it('carrega as coletas da mais recente para a mais antiga, com o endereço do agendamento', async () => {
    const { result } = await renderizar();
    expect(result.current.coletas.map((c) => c.id)).toEqual(['a2', 'a1']);
    expect(result.current.coletas[0].endereco.completo).toBe('Rua A - Centro - Irecê/BA');
  });

  it('pega o contato do doador pela rota da coleta', async () => {
    const { result } = await renderizar();
    expect(result.current.coletas[0].doador).toEqual({ nome: 'Maria', telefone: '74999990001' });
  });

  it('segue sem o contato quando a rota falha', async () => {
    api.get.mockImplementation(async (url) => {
      if (url.endsWith('/rota')) throw new Error('403');
      return { data: respostas[url] };
    });
    const { result } = await renderizar();
    expect(result.current.coletas[0].doador).toBeNull();
  });

  it('usa a média de avaliação do /me', async () => {
    const { result } = await renderizar();
    expect(result.current.avaliacao).toBe(4.5);
  });

  it('não tem média quando o coletor ainda não foi avaliado', async () => {
    respostas['/api/usuarios/me'] = { id: 'c1', avaliacaoMedia: 0, totalAvaliacoes: 0 };
    const { result } = await renderizar();
    expect(result.current.avaliacao).toBeNull();
  });

  it('conclui a coleta e avisa', async () => {
    api.put.mockResolvedValue({});
    const { result } = await renderizar();

    let ok;
    await act(async () => {
      ok = await result.current.concluir('a2');
    });

    expect(ok).toBe(true);
    expect(api.put).toHaveBeenCalledWith('/api/agendamentos/a2/concluir');
    expect(toast.success).toHaveBeenCalled();
  });
});
