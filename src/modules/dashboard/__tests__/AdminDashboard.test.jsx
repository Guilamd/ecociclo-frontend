import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import AdminDashboard from '../pages/AdminDashboard';

const adminMock = {
  id: 'admin-1',
  nome: 'Márcio Silva',
  perfil: 'ADMINISTRADOR',
};

vi.mock('../../../shared/services/api', () => ({
  api: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function mockEndpoints({
  associacoes = [],
  coletores = [],
  recompensas = [],
  pendentes = [],
} = {}) {
  api.get.mockImplementation((url) => {
    if (url === '/api/associacoes') {
      return Promise.resolve({ data: associacoes });
    }
    if (url === '/api/associacoes/coletores') {
      return Promise.resolve({ data: coletores });
    }
    if (url === '/api/recompensas') {
      return Promise.resolve({ data: recompensas });
    }
    if (url === '/api/resgates/pendentes') {
      return Promise.resolve({ data: pendentes });
    }
    return Promise.resolve({ data: [] });
  });
}

function renderAdminDashboard(user = adminMock) {
  return render(
    <AuthContext.Provider
      value={{
        user,
        logout: vi.fn(),
        refreshUser: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={['/admin-dashboard']}>
        <AdminDashboard />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('AdminDashboard (ref/tela-inicio-adm)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exibe Loading "Carregando painel...", PageHeader com primeiro nome e Sidebar do Administrador', () => {
    api.get.mockImplementation(() => new Promise(() => {}));

    renderAdminDashboard();

    expect(screen.getByText('Administrador')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Olá, Márcio!' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Acompanhe a plataforma e acesse os módulos de gestão.'
      )
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Carregando painel...'
    );

    const sidebar = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(within(sidebar).getByText('Início')).toBeInTheDocument();
    expect(within(sidebar).getByText('Recompensas')).toBeInTheDocument();
    expect(within(sidebar).getByText('Associações')).toBeInTheDocument();
    expect(within(sidebar).getByText('Perfil')).toBeInTheDocument();
  });

  it('usa fallback "Olá, Administrador!" quando o nome do usuário não está preenchido', () => {
    api.get.mockImplementation(() => new Promise(() => {}));

    renderAdminDashboard({ ...adminMock, nome: '' });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Olá, Administrador!' })
    ).toBeInTheDocument();
  });

  it('renderiza os 4 StatCards com dados dos endpoints e highlight amarelo em Retiradas pendentes', async () => {
    mockEndpoints({
      associacoes: Array.from({ length: 5 }, (_, i) => ({ id: `a-${i}` })),
      coletores: Array.from({ length: 10 }, (_, i) => ({ id: `c-${i}` })),
      recompensas: Array.from({ length: 8 }, (_, i) => ({ id: `r-${i}` })),
      pendentes: [
        {
          id: 'res-1',
          recompensaNome: 'Garrafa térmica EcoCiclo',
          doadorNome: 'Maria S.',
          data: '2026-11-19T10:00:00',
          status: 'PENDENTE',
        },
        {
          id: 'res-2',
          recompensaNome: 'Sacola retornável',
          doadorNome: 'João P.',
          data: '2026-11-20T14:00:00',
          status: 'PENDENTE',
        },
        {
          id: 'res-3',
          recompensaNome: 'Caneca EcoCiclo',
          doadorNome: 'Ana L.',
          data: '2026-11-21T09:00:00',
          status: 'PENDENTE',
        },
      ],
    });

    renderAdminDashboard();

    const statsSection = await screen.findByLabelText('Resumo da plataforma');

    expect(within(statsSection).getByText('Associações')).toBeInTheDocument();
    expect(within(statsSection).getByText('5')).toBeInTheDocument();

    expect(within(statsSection).getByText('Coletores')).toBeInTheDocument();
    expect(within(statsSection).getByText('10')).toBeInTheDocument();

    expect(within(statsSection).getByText('Recompensas')).toBeInTheDocument();
    expect(within(statsSection).getByText('8')).toBeInTheDocument();

    const labelPendentes = within(statsSection).getByText(
      'Retiradas pendentes'
    );
    expect(labelPendentes).toBeInTheDocument();
    expect(within(statsSection).getByText('3')).toBeInTheDocument();

    const cardPendentes = labelPendentes.closest('.stat-card');
    expect(cardPendentes).toHaveClass('stat-card--yellow');
    expect(cardPendentes).toHaveClass('stat-card--highlight');
  });

  it('limita o card "Retiradas aguardando confirmação" a 5 itens, mantém o total real nos contadores e confirma retirada via ConfirmDialog', async () => {
    const user = userEvent.setup();

    const seisPendentes = [
      {
        id: 'res-6',
        recompensaNome: 'Ecobag Premium',
        doadorNome: 'Lucas R.',
        data: '2026-11-25T10:00:00',
        status: 'PENDENTE',
      },
      {
        id: 'res-1',
        recompensaNome: 'Garrafa térmica EcoCiclo',
        doadorNome: 'Maria S.',
        data: '2026-11-19T10:00:00',
        status: 'PENDENTE',
      },
      {
        id: 'res-3',
        recompensaNome: 'Caneca EcoCiclo',
        doadorNome: 'Ana L.',
        data: '2026-11-21T10:00:00',
        status: 'PENDENTE',
      },
      {
        id: 'res-2',
        recompensaNome: 'Sacola retornável',
        doadorNome: 'João P.',
        data: '2026-11-20T10:00:00',
        status: 'PENDENTE',
      },
      {
        id: 'res-5',
        recompensaNome: 'Caderno reciclado',
        doadorNome: 'Paula M.',
        data: '2026-11-23T10:00:00',
        status: 'PENDENTE',
      },
      {
        id: 'res-4',
        recompensaNome: 'Kit talheres bambu',
        doadorNome: 'Carlos T.',
        data: '2026-11-22T10:00:00',
        status: 'PENDENTE',
      },
    ];

    mockEndpoints({ pendentes: seisPendentes });
    api.patch.mockResolvedValue({ data: { status: 'CONCLUIDO' } });

    renderAdminDashboard();

    const cardRetiradas = (
      await screen.findByRole('heading', {
        level: 2,
        name: 'Retiradas aguardando confirmação',
      })
    ).closest('section');

    const linkVerTodas = within(cardRetiradas).getByRole('link', {
      name: 'Ver todas',
    });
    expect(linkVerTodas).toHaveAttribute(
      'href',
      '/gerenciar-recompensa?aba=retirada'
    );

    const itensIniciais = within(cardRetiradas).getAllByRole('listitem');
    expect(itensIniciais).toHaveLength(5);

    expect(
      within(itensIniciais[0]).getByText('Garrafa térmica EcoCiclo')
    ).toBeInTheDocument();
    expect(within(itensIniciais[0]).getByText('Maria S.')).toBeInTheDocument();
    expect(
      within(itensIniciais[0]).getByText('19/11/2026')
    ).toBeInTheDocument();
    expect(
      within(cardRetiradas).queryByText('Ecobag Premium')
    ).not.toBeInTheDocument();

    const statsSection = screen.getByLabelText('Resumo da plataforma');
    const cardPendentes = within(statsSection)
      .getByText('Retiradas pendentes')
      .closest('.stat-card');
    expect(within(cardPendentes).getByText('6')).toBeInTheDocument();

    const atalhosNav = screen.getByRole('navigation', {
      name: 'Atalhos administrativos',
    });
    expect(
      within(atalhosNav).getByLabelText('6 retiradas pendentes')
    ).toHaveTextContent('6');

    // Abre ConfirmDialog e cancela — não deve chamar PATCH
    await user.click(
      within(itensIniciais[0]).getByRole('button', { name: 'Confirmar' })
    );

    const dialogCancelar = screen.getByRole('alertdialog', {
      name: 'Confirmar retirada',
    });
    expect(dialogCancelar).toHaveTextContent(
      'Confirmar que Maria S. retirou Garrafa térmica EcoCiclo?'
    );

    await user.click(
      within(dialogCancelar).getByRole('button', { name: 'Voltar' })
    );
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.patch).not.toHaveBeenCalled();

    // Abre novamente e confirma — deve chamar PATCH, remover item e atualizar contadores
    await user.click(
      within(itensIniciais[0]).getByRole('button', { name: 'Confirmar' })
    );

    const dialogConfirmar = screen.getByRole('alertdialog', {
      name: 'Confirmar retirada',
    });
    await user.click(
      within(dialogConfirmar).getByRole('button', { name: 'Sim, confirmar' })
    );

    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith(
        '/api/recompensas/resgates/res-1/confirmar-retirada'
      );
    });

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    expect(toast.success).toHaveBeenCalledWith(
      'Retirada confirmada com sucesso!'
    );
    expect(
      within(cardRetiradas).queryByText('Garrafa térmica EcoCiclo')
    ).not.toBeInTheDocument();
    // 6º item é promovido para a lista
    expect(
      within(cardRetiradas).getByText('Ecobag Premium')
    ).toBeInTheDocument();
    expect(within(cardRetiradas).getAllByRole('listitem')).toHaveLength(5);

    expect(within(cardPendentes).getByText('5')).toBeInTheDocument();
    expect(
      within(atalhosNav).getByLabelText('5 retiradas pendentes')
    ).toHaveTextContent('5');
  });

  it('mantém o item na lista e exibe toast de erro quando o PATCH de confirmação falha', async () => {
    const user = userEvent.setup();

    mockEndpoints({
      pendentes: [
        {
          id: 'res-err',
          recompensaNome: 'Caneca EcoCiclo',
          doadorNome: 'Ana L.',
          data: '2026-11-21',
          status: 'PENDENTE',
        },
      ],
    });

    api.patch.mockRejectedValue({
      response: { data: { message: 'Resgate já confirmado' } },
    });

    renderAdminDashboard();

    const cardRetiradas = (
      await screen.findByRole('heading', {
        level: 2,
        name: 'Retiradas aguardando confirmação',
      })
    ).closest('section');

    const btnConfirmar = within(cardRetiradas).getByRole('button', {
      name: 'Confirmar',
    });
    await user.click(btnConfirmar);

    const dialog = screen.getByRole('alertdialog', {
      name: 'Confirmar retirada',
    });
    await user.click(
      within(dialog).getByRole('button', { name: 'Sim, confirmar' })
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Resgate já confirmado');
    });

    expect(
      within(cardRetiradas).getByText('Caneca EcoCiclo')
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText('1 retiradas pendentes')
    ).toHaveTextContent('1');
  });

  it('exibe EmptyState quando não há retiradas pendentes e renderiza os 4 Atalhos com rotas corretas', async () => {
    mockEndpoints({
      associacoes: [{ id: 'a-1' }],
      coletores: [{ id: 'c-1' }, { id: 'c-2' }],
      recompensas: [{ id: 'r-1' }],
      pendentes: [],
    });

    renderAdminDashboard();

    expect(
      await screen.findByText('Nenhuma retirada aguardando confirmação')
    ).toBeInTheDocument();

    const atalhosNav = screen.getByRole('navigation', {
      name: 'Atalhos administrativos',
    });

    const linkAssociacoes = within(atalhosNav).getByRole('link', {
      name: /Associações/i,
    });
    expect(linkAssociacoes).toHaveAttribute('href', '/gerenciar-associacao');
    expect(linkAssociacoes).toHaveTextContent('Cadastrar associações');

    const linkRecompensas = within(atalhosNav).getByRole('link', {
      name: /Recompensas/i,
    });
    expect(linkRecompensas).toHaveAttribute('href', '/gerenciar-recompensa');
    expect(linkRecompensas).toHaveTextContent('Criar e manter os brindes');

    const linkRetiradas = within(atalhosNav).getByRole('link', {
      name: /Retiradas/i,
    });
    expect(linkRetiradas).toHaveAttribute(
      'href',
      '/gerenciar-recompensa?aba=retirada'
    );
    expect(linkRetiradas).toHaveTextContent('Confirmar resgates');
    expect(
      within(linkRetiradas).getByLabelText('0 retiradas pendentes')
    ).toHaveTextContent('0');

    const linkValidarColetores = within(atalhosNav).getByRole('link', {
      name: /Validar coletores/i,
    });
    expect(linkValidarColetores).toHaveAttribute('href', '/validar-coletores');
    expect(linkValidarColetores).toHaveTextContent(
      'Aprovar ou recusar cadastros'
    );
  });

  it('exibe banner de erro quando a carga falha e recarrega ao clicar em "Tentar novamente"', async () => {
    const user = userEvent.setup();

    api.get.mockRejectedValue(new Error('Falha de rede'));

    renderAdminDashboard();

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(
      'Não foi possível carregar os dados do painel administrativo.'
    );
    expect(api.get).toHaveBeenCalledTimes(4);

    mockEndpoints({
      associacoes: [{ id: 'a-1' }],
      coletores: [{ id: 'c-1' }],
      recompensas: [{ id: 'r-1' }],
      pendentes: [],
    });

    await user.click(
      within(alerta).getByRole('button', { name: 'Tentar novamente' })
    );

    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(api.get).toHaveBeenCalledTimes(8);
  });
});
