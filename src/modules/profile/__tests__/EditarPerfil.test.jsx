import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import EditarPerfil from '../pages/EditarPerfil';

const mockNavigate = vi.fn();
const mockRefreshUser = vi.fn();
const mockLogout = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../../../shared/services/api', () => ({
  api: {
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => {
  const fn = vi.fn();
  fn.success = vi.fn();
  fn.error = vi.fn();
  return { default: fn };
});

const usuarioBase = {
  id: 'user-1',
  nome: 'Laura Mozine',
  email: 'laura@gmail.com',
  cpf: '12345678901',
  telefone: '74999831154',
  perfil: 'DOADOR',
};

function renderEditarPerfil(user = usuarioBase) {
  return render(
    <AuthContext.Provider
      value={{
        user,
        refreshUser: mockRefreshUser,
        logout: mockLogout,
      }}
    >
      <MemoryRouter initialEntries={['/editar-perfil']}>
        <EditarPerfil />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('EditarPerfil (ref-perfil-e-editar)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockRefreshUser.mockResolvedValue(usuarioBase);
  });

  it('exibe Loading enquanto carrega e preenche e-mail e CPF como somente leitura', async () => {
    let resolver;
    api.get.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolver = resolve;
        })
    );

    renderEditarPerfil();

    expect(screen.getByText('Carregando perfil...')).toBeInTheDocument();

    resolver({ data: usuarioBase });

    expect(await screen.findByRole('heading', { level: 1, name: 'Olá, Laura!' })).toBeInTheDocument();
    expect(screen.getByLabelText(/nome completo/i)).toHaveValue('Laura Mozine');
    expect(screen.getByLabelText(/telefone/i)).toHaveValue('(74) 99983-1154');

    const campoEmail = screen.getByLabelText(/e-mail/i);
    const campoCpf = screen.getByLabelText(/cpf/i);
    expect(campoEmail).toHaveValue('laura@gmail.com');
    expect(campoEmail).toHaveAttribute('readonly');
    expect(campoCpf).toHaveValue('123.456.789-01');
    expect(campoCpf).toHaveAttribute('readonly');
  });

  it('aplica máscara (00) 00000-0000 no telefone e valida campos obrigatórios', async () => {
    const user = userEvent.setup();
    api.get.mockResolvedValue({ data: usuarioBase });

    renderEditarPerfil();

    const inputNome = await screen.findByLabelText(/nome completo/i);
    const inputTelefone = screen.getByLabelText(/telefone/i);

    await user.clear(inputNome);
    await user.clear(inputTelefone);
    await user.type(inputTelefone, '74988776655');

    expect(inputTelefone).toHaveValue('(74) 98877-6655');

    await user.click(screen.getByRole('button', { name: /salvar informações/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/mínimo 2 caracteres/i);
    expect(api.put).not.toHaveBeenCalled();
  });

  it('salva com loading, chama refreshUser, exibe toast de sucesso e volta ao Perfil', async () => {
    const user = userEvent.setup();
    let resolverPut;

    api.get.mockResolvedValue({ data: usuarioBase });
    api.put.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolverPut = resolve;
        })
    );

    renderEditarPerfil();

    const inputNome = await screen.findByLabelText(/nome completo/i);
    const inputTelefone = screen.getByLabelText(/telefone/i);

    await user.clear(inputNome);
    await user.type(inputNome, 'Laura Atualizada');
    await user.clear(inputTelefone);
    await user.type(inputTelefone, '74999112233');

    const btnSalvar = screen.getByRole('button', { name: /salvar informações/i });
    await user.click(btnSalvar);

    expect(btnSalvar).toBeDisabled();
    expect(api.put).toHaveBeenCalledWith('/api/usuarios/user-1', {
      nome: 'Laura Atualizada',
      telefone: '74999112233',
    });

    resolverPut({
      data: { ...usuarioBase, nome: 'Laura Atualizada', telefone: '74999112233' },
    });

    await waitFor(() => {
      expect(mockRefreshUser).toHaveBeenCalledTimes(1);
    });
    expect(toast.success).toHaveBeenCalledWith('Perfil atualizado com sucesso!');
    expect(mockNavigate).toHaveBeenCalledWith('/perfil');
  });

  it('cancela e volta ao Perfil sem chamar PUT', async () => {
    const user = userEvent.setup();
    api.get.mockResolvedValue({ data: usuarioBase });

    renderEditarPerfil();

    const inputNome = await screen.findByLabelText(/nome completo/i);
    await user.clear(inputNome);
    await user.type(inputNome, 'Alterado sem salvar');

    await user.click(screen.getByRole('button', { name: /^cancelar$/i }));

    expect(api.put).not.toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/perfil');
  });

  it('bloqueia exclusão de conta quando existem coletas agendadas pendentes', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'ecoCicloAgendamentos:user-1',
      JSON.stringify([{ id: 'ag-1', doadorId: 'user-1', status: 'PENDENTE' }])
    );
    api.get.mockImplementation((url) => {
      if (url === '/api/usuarios/me') {
        return Promise.resolve({ data: usuarioBase });
      }
      return Promise.resolve({ data: [] });
    });

    renderEditarPerfil();

    await user.click(await screen.findByRole('button', { name: /excluir conta/i }));

    expect(
      await screen.findByText(/não é possível excluir esta conta, pois existem coletas agendadas/i)
    ).toBeInTheDocument();
    expect(api.delete).not.toHaveBeenCalled();
  });

  it('confirma exclusão de conta para Administrador, executa DELETE, logout e redireciona para /login', async () => {
    const user = userEvent.setup();
    const admin = { ...usuarioBase, id: 'admin-1', perfil: 'ADMINISTRADOR' };
    api.get.mockResolvedValue({ data: admin });
    api.delete.mockResolvedValue({});

    renderEditarPerfil(admin);

    await user.click(await screen.findByRole('button', { name: /excluir conta/i }));

    expect(
      await screen.findByText(/essa ação é irreversível, deseja mesmo excluir a sua conta\?/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /sim, excluir/i }));

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/api/usuarios/admin-1');
    });
    expect(toast.success).toHaveBeenCalledWith('Conta excluída com sucesso.');
    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true });
  });
});
