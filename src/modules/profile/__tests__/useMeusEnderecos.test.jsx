import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { useMeusEnderecos } from '../hooks/useMeusEnderecos';

vi.mock('../../../shared/services/api', () => ({
  api: { post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

vi.mock('react-hot-toast', () => {
  const fn = vi.fn();
  fn.success = vi.fn();
  fn.error = vi.fn();
  return { default: fn };
});

const casa = { id: 'e1', logradouro: 'Rua A', bairro: 'Centro', cidade: 'Irecê', estado: 'BA', cep: '44900000' };
const trabalho = { ...casa, id: 'e2', logradouro: 'Rua B' };
const form = {
  nome: 'Casa',
  cep: '44900-000',
  logradouro: 'Rua A',
  numero: '10',
  complemento: '',
  bairro: 'Centro',
  cidade: 'Irecê',
  estado: 'BA',
};

const mockRefreshUser = vi.fn();

function renderizar(enderecos) {
  mockRefreshUser.mockResolvedValue({ id: 'u1', enderecos });
  const wrapper = ({ children }) => (
    <AuthContext.Provider value={{ user: { id: 'u1' }, refreshUser: mockRefreshUser }}>
      {children}
    </AuthContext.Provider>
  );
  return renderHook(() => useMeusEnderecos(), { wrapper });
}

describe('useMeusEnderecos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('carrega os endereços do usuário', async () => {
    const { result } = renderizar([casa, trabalho]);
    await waitFor(() => expect(result.current.carregando).toBe(false));
    expect(result.current.enderecos).toEqual([casa, trabalho]);
  });

  it('cadastra com POST enviando o CEP só com dígitos e o usuário', async () => {
    api.post.mockResolvedValue({ data: {} });
    const { result } = renderizar([casa]);
    await waitFor(() => expect(result.current.carregando).toBe(false));

    let ok;
    await act(async () => {
      ok = await result.current.salvar(form);
    });

    expect(ok).toBe(true);
    expect(api.post).toHaveBeenCalledWith('/api/enderecos', { ...form, cep: '44900000', usuarioId: 'u1' });
    expect(toast.success).toHaveBeenCalledWith('Endereço cadastrado.');
  });

  it('edita com PUT no id do endereço', async () => {
    api.put.mockResolvedValue({ data: {} });
    const { result } = renderizar([casa]);
    await waitFor(() => expect(result.current.carregando).toBe(false));

    await act(async () => {
      await result.current.salvar(form, 'e1');
    });

    expect(api.put).toHaveBeenCalledWith('/api/enderecos/e1', expect.objectContaining({ usuarioId: 'u1' }));
    expect(toast.success).toHaveBeenCalledWith('Endereço atualizado.');
  });

  it('avisa quando o salvamento falha', async () => {
    api.post.mockRejectedValue(new Error('falhou'));
    const { result } = renderizar([casa]);
    await waitFor(() => expect(result.current.carregando).toBe(false));

    let ok;
    await act(async () => {
      ok = await result.current.salvar(form);
    });

    expect(ok).toBe(false);
    expect(toast.error).toHaveBeenCalled();
  });

  it('exclui com DELETE quando há mais de um endereço', async () => {
    api.delete.mockResolvedValue({});
    const { result } = renderizar([casa, trabalho]);
    await waitFor(() => expect(result.current.carregando).toBe(false));

    await act(async () => {
      await result.current.excluir('e2');
    });

    expect(api.delete).toHaveBeenCalledWith('/api/enderecos/e2');
  });

  it('não exclui o último endereço', async () => {
    const { result } = renderizar([casa]);
    await waitFor(() => expect(result.current.carregando).toBe(false));

    let ok;
    await act(async () => {
      ok = await result.current.excluir('e1');
    });

    expect(ok).toBe(false);
    expect(api.delete).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith('Você precisa ter pelo menos um endereço cadastrado.');
  });
});
