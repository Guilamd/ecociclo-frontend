import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../../context/AuthContext';
import ValidarColetores from '../pages/ValidarColetores';

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function renderPagina(perfil = 'ADMINISTRADOR') {
  return render(
    <AuthContext.Provider
      value={{
        user: { id: 'adm-1', nome: 'Admin EcoCiclo', perfil },
        logout: vi.fn(),
        refreshUser: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={['/validar-coletores']}>
        <ValidarColetores />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('ValidarColetores', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exibe layout administrativo, PageHeader, StatCards iniciais e os 4 coletores na DataTable', () => {
    renderPagina();

    const nav = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(
      within(nav).getByRole('link', { name: 'Validar coletores' })
    ).toHaveAttribute('aria-current', 'page');

    expect(screen.getByText('Administração')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Validar coletores' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Analise e aprove os pedidos de cadastro de novos coletores.'
      )
    ).toBeInTheDocument();

    const stats = screen.getByLabelText('Indicadores de validação de coletores');
    expect(within(stats).getByText('Pendentes')).toBeInTheDocument();
    expect(within(stats).getByText('4')).toBeInTheDocument();
    expect(within(stats).getByText('Aprovados')).toBeInTheDocument();
    expect(within(stats).getByText('Recusados')).toBeInTheDocument();
    expect(within(stats).getAllByText('0')).toHaveLength(2);

    expect(screen.getByText('Carlos Eduardo Silva')).toBeInTheDocument();
    expect(screen.getByText('Fernanda Oliveira Santos')).toBeInTheDocument();
    expect(screen.getByText('Roberto Almeida Costa')).toBeInTheDocument();
    expect(screen.getByText('Mariana Conceição Lima')).toBeInTheDocument();
    expect(screen.getByText('Mostrando 4 de 4 coletores')).toBeInTheDocument();
  });

  it('permite cancelar e confirmar a aprovação de um coletor via ConfirmDialog', async () => {
    const user = userEvent.setup();
    renderPagina();

    await user.click(
      screen.getByRole('button', { name: 'Aprovar Carlos Eduardo Silva' })
    );

    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('Aprovar coletor')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Voltar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();

    const stats = screen.getByLabelText('Indicadores de validação de coletores');
    expect(within(stats).getByText('4')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Aprovar Carlos Eduardo Silva' })
    );
    const dialogConfirmar = screen.getByRole('alertdialog');
    await user.click(
      within(dialogConfirmar).getByRole('button', { name: 'Sim, aprovar' })
    );

    expect(toast.success).toHaveBeenCalledWith(
      'Carlos Eduardo Silva foi aprovado como Coletor Licenciado!'
    );
    expect(screen.queryByText('Carlos Eduardo Silva')).not.toBeInTheDocument();
    expect(screen.getByText('Mostrando 3 de 3 coletores')).toBeInTheDocument();
    expect(within(stats).getByText('3')).toBeInTheDocument();
    expect(within(stats).getByText('1')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Processados/i }));
    expect(screen.getByText('Carlos Eduardo Silva')).toBeInTheDocument();
    expect(screen.getByText('Aprovado')).toBeInTheDocument();
  });

  it('exige motivo obrigatório ao recusar coletor e exibe o motivo salvo nos detalhes', async () => {
    const user = userEvent.setup();
    renderPagina();

    await user.click(
      screen.getByRole('button', { name: 'Recusar Fernanda Oliveira Santos' })
    );

    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('Recusar coletor')).toBeInTheDocument();

    const botaoRecusar = within(dialog).getByRole('button', {
      name: 'Sim, recusar',
    });
    expect(botaoRecusar).toBeDisabled();

    const campoMotivo = within(dialog).getByLabelText(/Motivo da recusa/i);
    await user.type(campoMotivo, '   ');
    expect(botaoRecusar).toBeDisabled();

    await user.clear(campoMotivo);
    await user.type(campoMotivo, 'Foto do documento ilegível');
    expect(botaoRecusar).toBeEnabled();

    await user.click(botaoRecusar);

    expect(toast.error).toHaveBeenCalledWith(
      'Pedido de Fernanda Oliveira Santos foi recusado.'
    );

    const stats = screen.getByLabelText('Indicadores de validação de coletores');
    expect(within(stats).getByText('3')).toBeInTheDocument();
    expect(within(stats).getByText('1')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Processados/i }));
    expect(screen.getByText('Fernanda Oliveira Santos')).toBeInTheDocument();
    expect(screen.getByText('Recusado')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'Ver detalhes de Fernanda Oliveira Santos',
      })
    );

    const modalDetalhes = screen.getByRole('dialog');
    expect(
      within(modalDetalhes).getByText('Foto do documento ilegível')
    ).toBeInTheDocument();
  });

  it('abre modal de detalhes do coletor e permite aprovar a partir do modal', async () => {
    const user = userEvent.setup();
    renderPagina();

    await user.click(
      screen.getByRole('button', {
        name: 'Ver detalhes de Roberto Almeida Costa',
      })
    );

    const modal = screen.getByRole('dialog');
    expect(within(modal).getByText('roberto.costa@email.com')).toBeInTheDocument();
    expect(within(modal).getByText('(74) 99001-5566')).toBeInTheDocument();
    expect(within(modal).getByText('CPF: 456.123.789-00')).toBeInTheDocument();
    expect(within(modal).getByText('Carro')).toBeInTheDocument();
    expect(within(modal).getByText('Irecê Centro')).toBeInTheDocument();
    expect(within(modal).getByText('Aeroporto')).toBeInTheDocument();
    expect(within(modal).getByText('São Francisco')).toBeInTheDocument();
    expect(
      within(modal).getByText(
        'Imagem do documento não disponível nesta demonstração'
      )
    ).toBeInTheDocument();

    await user.click(
      within(modal).getByRole('button', { name: 'Aprovar coletor' })
    );

    const confirmDialog = screen.getByRole('alertdialog');
    expect(
      within(confirmDialog).getByText('Aprovar coletor')
    ).toBeInTheDocument();

    await user.click(
      within(confirmDialog).getByRole('button', { name: 'Sim, aprovar' })
    );

    expect(toast.success).toHaveBeenCalledWith(
      'Roberto Almeida Costa foi aprovado como Coletor Licenciado!'
    );
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Roberto Almeida Costa')).not.toBeInTheDocument();
  });

  it('filtra por busca, alterna abas e exibe estados vazios adequados', async () => {
    const user = userEvent.setup();
    renderPagina();

    await user.click(screen.getByRole('tab', { name: /Processados/i }));
    expect(
      screen.getByText('Nenhum coletor processado ainda')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Pendentes/i }));

    const campoBusca = screen.getByLabelText('Buscar coletores');
    await user.type(campoBusca, 'Pedra Branca');

    expect(screen.getByText('Fernanda Oliveira Santos')).toBeInTheDocument();
    expect(screen.queryByText('Carlos Eduardo Silva')).not.toBeInTheDocument();
    expect(screen.queryByText('Roberto Almeida Costa')).not.toBeInTheDocument();
    expect(screen.queryByText('Mariana Conceição Lima')).not.toBeInTheDocument();

    await user.clear(campoBusca);
    await user.type(campoBusca, 'inexistente');
    expect(screen.getByText('Nenhum coletor encontrado')).toBeInTheDocument();

    await user.clear(campoBusca);

    const nomes = [
      'Carlos Eduardo Silva',
      'Fernanda Oliveira Santos',
      'Roberto Almeida Costa',
      'Mariana Conceição Lima',
    ];

    for (const nome of nomes) {
      await user.click(screen.getByRole('button', { name: `Aprovar ${nome}` }));
      const confirmDialog = screen.getByRole('alertdialog');
      await user.click(
        within(confirmDialog).getByRole('button', { name: 'Sim, aprovar' })
      );
    }

    expect(
      screen.getByText('Nenhum pedido pendente no momento.')
    ).toBeInTheDocument();
  });

  it('não renderiza nenhum emoji na interface da página nem no modal de detalhes (MEL-019)', async () => {
    const user = userEvent.setup();
    const { container } = renderPagina();
    const emojiRegex = /\p{Extended_Pictographic}/u;

    expect(emojiRegex.test(container.textContent || '')).toBe(false);

    await user.click(
      screen.getByRole('button', {
        name: 'Ver detalhes de Carlos Eduardo Silva',
      })
    );

    const modal = screen.getByRole('dialog');
    expect(emojiRegex.test(modal.textContent || '')).toBe(false);
  });
});
