import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { Dashboard } from '../pages/Dashboard';

const mockNavigate = vi.fn();
const mockRefreshUser = vi.fn();

const usuarioMock = {
  id: 'doador-1',
  nome: 'Laura Mozine',
  perfil: 'DOADOR',
  pontuacao: 200,
};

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

function renderDashboard(user = usuarioMock) {
  return render(
    <AuthContext.Provider
      value={{
        user,
        refreshUser: mockRefreshUser,
        logout: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={['/dashboard']}>
        <Dashboard />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('Dashboard do Doador (TASK-07)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exibe Loading "Carregando painel...", saudação com primeiro nome e Sidebar do AppLayout', () => {
    api.get.mockImplementation(() => new Promise(() => {}));

    renderDashboard();

    expect(screen.getByText('Doador')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Olá, Laura!' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando painel...');
    expect(screen.getByRole('navigation', { name: 'Menu principal' })).toBeInTheDocument();
  });

  it('renderiza estado vazio com 3 StatCards zerados e EmptyState com botão "Agendar coleta"', async () => {
    const user = userEvent.setup();

    api.get.mockImplementation((url) => {
      if (url === '/api/usuarios/me') {
        return Promise.resolve({
          data: { id: 'doador-1', nome: 'Laura Mozine', pontuacao: 0 },
        });
      }
      if (url === '/api/agendamentos') {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({ data: null });
    });

    renderDashboard({ ...usuarioMock, pontuacao: 0 });

    expect(
      await screen.findByText('Cadastre a primeira coleta e ganhe pontos.')
    ).toBeInTheDocument();
    expect(screen.queryByText(/cadastrar associação/i)).not.toBeInTheDocument();

    const statsSection = screen.getByLabelText('Resumo do doador');
    expect(within(statsSection).getByText('Pontos')).toBeInTheDocument();
    expect(within(statsSection).getByText('Concluídas')).toBeInTheDocument();
    expect(within(statsSection).getByText('Em andamento')).toBeInTheDocument();
    expect(within(statsSection).getAllByText('0')).toHaveLength(3);

    const btnAgendar = screen.getByRole('button', { name: 'Agendar coleta' });
    await user.click(btnAgendar);
    expect(mockNavigate).toHaveBeenCalledWith('/agendar-doacao');
  });

  it('calcula os 3 StatCards e renderiza DataTable com Material, Data, Pontos e StatusBadge', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/api/usuarios/me') {
        return Promise.resolve({
          data: { id: 'doador-1', nome: 'Laura Mozine', pontuacao: 200 },
        });
      }
      if (url === '/api/agendamentos') {
        return Promise.resolve({
          data: [
            {
              id: 'ag-1',
              doadorId: 'doador-1',
              dataColeta: '2026-11-12T10:00:00',
              status: 'CONFIRMADO',
              pontosGerados: null,
              doacao: { nome: 'Plástico e papel' },
            },
            {
              id: 'ag-2',
              doadorId: 'doador-1',
              dataColeta: '2026-11-03T14:00:00',
              status: 'CONCLUIDO',
              pontosGerados: 120,
              doacao: { nome: 'Eletrônicos' },
            },
            {
              id: 'ag-3',
              doadorId: 'doador-1',
              dataColeta: '2026-10-21T09:00:00',
              status: 'CANCELADO',
              pontosGerados: null,
              doacao: { nome: 'Vidro' },
            },
            {
              id: 'ag-4',
              doadorId: 'doador-1',
              dataColeta: '2026-10-05T15:00:00',
              status: 'CONCLUIDO',
              pontosGerados: 80,
              doacao: { nome: 'Óleo de cozinha' },
            },
            {
              id: 'ag-5',
              doadorId: 'doador-1',
              dataColeta: '2026-11-18T11:00:00',
              status: 'PENDENTE',
              pontosGerados: null,
              doacao: { nome: 'Metal' },
            },
            {
              id: 'ag-outro',
              doadorId: 'outro-doador',
              dataColeta: '2026-11-24T11:00:00',
              status: 'CONCLUIDO',
              pontosGerados: 500,
              doacao: { nome: 'Não deve aparecer' },
            },
          ],
        });
      }
      return Promise.resolve({ data: null });
    });

    renderDashboard();

    expect(await screen.findByText('Minhas coletas recentes')).toBeInTheDocument();

    const statsSection = screen.getByLabelText('Resumo do doador');
    expect(within(statsSection).getByText('200')).toBeInTheDocument();
    expect(within(statsSection).getAllByText('2')).toHaveLength(2); // 2 Concluídas e 2 Em andamento (CONFIRMADO + PENDENTE)

    const tabela = screen.getByRole('table');
    expect(within(tabela).getByRole('columnheader', { name: 'Material' })).toBeInTheDocument();
    expect(within(tabela).getByRole('columnheader', { name: 'Data' })).toBeInTheDocument();
    expect(within(tabela).getByRole('columnheader', { name: 'Pontos' })).toBeInTheDocument();
    expect(within(tabela).getByRole('columnheader', { name: 'Status' })).toBeInTheDocument();

    expect(within(tabela).getByText('Plástico e papel')).toBeInTheDocument();
    expect(within(tabela).getByText('12/11/2026')).toBeInTheDocument();
    expect(within(tabela).getByText('+120')).toBeInTheDocument();
    expect(within(tabela).getByText('+80')).toBeInTheDocument();
    expect(within(tabela).getAllByText('Coletada')).toHaveLength(2);
    expect(within(tabela).getByText('Em andamento')).toBeInTheDocument();
    expect(within(tabela).getByText('Pendente')).toBeInTheDocument();
    expect(within(tabela).getByText('Cancelada')).toBeInTheDocument();
    expect(screen.queryByText('Não deve aparecer')).not.toBeInTheDocument();
  });

  it('ordena coletas mais recentes primeiro e exibe no máximo 5 registros na DataTable', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/api/usuarios/me') {
        return Promise.resolve({ data: usuarioMock });
      }
      if (url === '/api/agendamentos') {
        return Promise.resolve({
          data: [
            { id: '1', dataColeta: '2026-08-01T10:00:00', status: 'CONCLUIDO', doacao: { nome: 'Coleta Agosto' } },
            { id: '2', dataColeta: '2026-11-20T10:00:00', status: 'CONCLUIDO', doacao: { nome: 'Coleta 20 Nov' } },
            { id: '3', dataColeta: '2026-09-10T10:00:00', status: 'CONCLUIDO', doacao: { nome: 'Coleta Setembro' } },
            { id: '4', dataColeta: '2026-11-24T10:00:00', status: 'PENDENTE', doacao: { nome: 'Coleta Mais Recente' } },
            { id: '5', dataColeta: '2026-10-05T10:00:00', status: 'CONCLUIDO', doacao: { nome: 'Coleta Outubro' } },
            { id: '6', dataColeta: '2026-11-15T10:00:00', status: 'CONFIRMADO', doacao: { nome: 'Coleta 15 Nov' } },
            { id: '7', dataColeta: '2026-07-01T10:00:00', status: 'CONCLUIDO', doacao: { nome: 'Coleta Julho' } },
          ],
        });
      }
      return Promise.resolve({ data: null });
    });

    renderDashboard();

    const tabela = await screen.findByRole('table');
    const linhas = within(tabela).getAllByRole('row').slice(1); // remove thead

    expect(linhas).toHaveLength(5);
    expect(within(linhas[0]).getByText('Coleta Mais Recente')).toBeInTheDocument();
    expect(within(linhas[0]).getByText('24/11/2026')).toBeInTheDocument();
    expect(within(linhas[4]).getByText('Coleta Setembro')).toBeInTheDocument();
    expect(within(linhas[4]).getByText('10/09/2026')).toBeInTheDocument();

    expect(screen.queryByText('Coleta Agosto')).not.toBeInTheDocument();
    expect(screen.queryByText('Coleta Julho')).not.toBeInTheDocument();
    expect(screen.getByText('Mostrando 5 de 7 doações')).toBeInTheDocument();
  });

  it('aciona recarregamento no botão "Atualizar" e navega para /agendar-doacao em "+ Nova coleta"', async () => {
    const user = userEvent.setup();

    api.get.mockImplementation((url) => {
      if (url === '/api/usuarios/me') {
        return Promise.resolve({ data: usuarioMock });
      }
      if (url === '/api/agendamentos') {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({ data: null });
    });

    renderDashboard();

    await screen.findByText('Cadastre a primeira coleta e ganhe pontos.');

    expect(api.get).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: 'Atualizar' }));

    await waitFor(() => {
      expect(mockRefreshUser).toHaveBeenCalledTimes(1);
      expect(api.get).toHaveBeenCalledTimes(4);
    });

    await user.click(screen.getByRole('button', { name: '+ Nova coleta' }));
    expect(mockNavigate).toHaveBeenCalledWith('/agendar-doacao');
  });
});
