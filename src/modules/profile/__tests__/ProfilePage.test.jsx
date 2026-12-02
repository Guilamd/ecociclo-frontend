import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { listarAvaliacoes } from '../../feedback/services/avaliacaoService';
import ProfilePage from '../pages/ProfilePage';

const mockNavigate = vi.fn();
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
  },
}));

vi.mock('../../feedback/services/avaliacaoService', () => ({
  listarAvaliacoes: vi.fn(),
}));

function renderProfilePage(user) {
  return render(
    <AuthContext.Provider
      value={{
        user,
        logout: mockLogout,
        refreshUser: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={['/perfil']}>
        <ProfilePage />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('ProfilePage (ref-perfil-e-editar)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('DOADOR: exibe iniciais, dados, pontos acumulados e atalhos sem mostrar avaliação', async () => {
    const doador = {
      id: 'doador-1',
      nome: 'Laura Pereira Mozine',
      email: 'laura@gmail.com',
      telefone: '74999831154',
      perfil: 'DOADOR',
      pontuacao: 240,
    };

    api.get.mockResolvedValue({ data: doador });

    renderProfilePage(doador);

    expect(await screen.findByText('LM')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Laura Pereira Mozine' })).toBeInTheDocument();
    expect(screen.getByText('laura@gmail.com')).toBeInTheDocument();
    expect(screen.getByText('(74) 99983-1154')).toBeInTheDocument();
    expect(screen.getByText('Doador')).toBeInTheDocument();
    expect(screen.getByText('Pontos acumulados')).toBeInTheDocument();
    expect(screen.getByText('240 pts')).toBeInTheDocument();

    expect(screen.queryByText('Avaliação')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^editar perfil$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /gerenciar endereços/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sair da conta/i })).toBeInTheDocument();
  });

  it('COLETOR: exibe avaliação média, coletas concluídas e associação sem mostrar pontos', async () => {
    const coletor = {
      id: 'coletor-1',
      nome: 'Carlos Silva',
      email: 'carlos@ecociclo.com',
      telefone: '74988887777',
      perfil: 'COLETOR',
      associacao: { id: 'assoc-1', nome: 'Coop Irecê' },
    };

    api.get.mockImplementation((url) => {
      if (url === '/api/usuarios/me') {
        return Promise.resolve({ data: coletor });
      }
      if (url.includes('/api/agendamentos')) {
        return Promise.resolve({
          data: [
            { id: 'ag-1', coletorId: 'coletor-1', status: 'CONCLUIDO' },
            { id: 'ag-2', coletorId: 'coletor-1', status: 'CONCLUIDO' },
            { id: 'ag-3', coletorId: 'coletor-1', status: 'PENDENTE' },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });

    listarAvaliacoes.mockResolvedValue([
      { id: 'av-1', coletorId: 'coletor-1', nota: 5, comentario: 'Excelente atendimento', data: '2026-11-20' },
      { id: 'av-2', coletorId: 'coletor-1', nota: 4, comentario: 'Pontual', data: '2026-11-18' },
    ]);

    renderProfilePage(coletor);

    expect(await screen.findByText('CS')).toBeInTheDocument();
    expect(screen.getByText('Coletor')).toBeInTheDocument();
    expect(screen.getByText(/Associação: Coop Irecê/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('4.5')).toBeInTheDocument();
    });
    expect(screen.getByText('2 avaliações')).toBeInTheDocument();
    expect(screen.getByText('2 coletas concluídas')).toBeInTheDocument();
    expect(screen.queryByText('Pontos acumulados')).not.toBeInTheDocument();
  });

  it('ADMINISTRADOR: exibe dados e atalhos sem mostrar pontos nem avaliação', async () => {
    const admin = {
      id: 'admin-1',
      nome: 'Ana Paula',
      email: 'ana@ecociclo.com',
      telefone: '74991112222',
      perfil: 'ADMINISTRADOR',
    };

    api.get.mockResolvedValue({ data: admin });

    renderProfilePage(admin);

    expect(await screen.findByText('AP')).toBeInTheDocument();
    expect(screen.getByText('Administrador')).toBeInTheDocument();
    expect(screen.queryByText('Pontos acumulados')).not.toBeInTheDocument();
    expect(screen.queryByText('Avaliação')).not.toBeInTheDocument();
  });

  it('executa navegação dos atalhos, alterna notificações e realiza logout', async () => {
    const user = userEvent.setup();
    const doador = {
      id: 'doador-1',
      nome: 'Laura Mozine',
      email: 'laura@gmail.com',
      telefone: '74999831154',
      perfil: 'DOADOR',
      pontuacao: 100,
    };

    api.get.mockResolvedValue({ data: doador });

    renderProfilePage(doador);

    await user.click(await screen.findByRole('button', { name: /^editar perfil$/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/editar-perfil');

    await user.click(screen.getByRole('button', { name: /gerenciar endereços/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/meus-enderecos');

    await user.click(screen.getByRole('button', { name: /alterar senha/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/recuperar-senha');

    const switchBtn = screen.getByRole('switch', { name: /ativar ou desativar notificações/i });
    expect(switchBtn).toHaveAttribute('aria-checked', 'true');
    await user.click(switchBtn);
    expect(switchBtn).toHaveAttribute('aria-checked', 'false');
    expect(localStorage.getItem('ecoCicloNotificacoes')).toBe('false');

    await user.click(screen.getByRole('button', { name: /sair da conta/i }));
    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true });
  });
});
