import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../../context/AuthContext';
import { buscarCep } from '../../../shared/services/viaCep';
import {
  atribuirColetorAssociacao,
  atualizarAssociacao,
  buscarAssociacaoPorId,
  criarAssociacao,
  deletarAssociacao,
  listarAssociacoes,
  listarColetores,
  listarMembrosDaAssociacao,
} from '../services/associacaoService';
import GerenciarAssociacao from '../pages/GerenciarAssociacao';

vi.mock('../../../shared/services/viaCep', () => ({
  buscarCep: vi.fn(),
}));

vi.mock('../services/associacaoService', () => ({
  listarAssociacoes: vi.fn(),
  buscarAssociacaoPorId: vi.fn(),
  criarAssociacao: vi.fn(),
  atualizarAssociacao: vi.fn(),
  deletarAssociacao: vi.fn(),
  listarColetores: vi.fn(),
  listarMembrosDaAssociacao: vi.fn(),
  atribuirColetorAssociacao: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const associacoesMock = [
  {
    id: 'assoc-1',
    nome: 'Cooperativa Recicla Bahia',
    cnpj: '12345678000190',
    endereco: {
      logradouro: 'Rua das Flores, 210',
      bairro: 'Centro',
      cidade: 'Salvador',
      estado: 'BA',
      cep: '44900000',
    },
    totalColetores: 2,
  },
  {
    id: 'assoc-2',
    nome: 'Associação Verde Esperança',
    cnpj: '98765432000110',
    endereco: {
      logradouro: 'Av. Brasil, 50',
      bairro: 'Jardim',
      cidade: 'Irecê',
      estado: 'BA',
      cep: '44900001',
    },
    totalColetores: 0,
  },
];

const coletoresMock = [
  {
    id: 'col-1',
    nome: 'Carlos Silva',
    email: 'carlos@ecociclo.com',
    telefone: '74999991111',
    associacao: { id: 'assoc-1', nome: 'Cooperativa Recicla Bahia' },
  },
  {
    id: 'col-2',
    nome: 'Maria Souza',
    email: 'maria@ecociclo.com',
    telefone: '74999992222',
    associacao: null,
  },
];

function renderPagina(perfil = 'ADMINISTRADOR') {
  return render(
    <AuthContext.Provider
      value={{
        user: { id: 'adm-1', nome: 'Admin EcoCiclo', perfil },
        logout: vi.fn(),
        refreshUser: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={['/gerenciar-associacao']}>
        <GerenciarAssociacao />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('GerenciarAssociacao (ref-gerenciar-associacoes)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listarAssociacoes.mockResolvedValue(associacoesMock);
    listarColetores.mockResolvedValue(coletoresMock);
    buscarAssociacaoPorId.mockResolvedValue(associacoesMock[0]);
    listarMembrosDaAssociacao.mockResolvedValue([coletoresMock[0]]);
    criarAssociacao.mockResolvedValue({ id: 'assoc-3' });
    atualizarAssociacao.mockResolvedValue(associacoesMock[0]);
    atribuirColetorAssociacao.mockResolvedValue(coletoresMock[1]);
    deletarAssociacao.mockResolvedValue();
    buscarCep.mockResolvedValue({
      logradouro: 'Rua Nova',
      bairro: 'Centro',
      cidade: 'Salvador',
      estado: 'BA',
    });
  });

  it('exibe menu lateral padronizado do ADM, PageHeader, StatCards e tabela de associações', async () => {
    renderPagina();

    const nav = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(within(nav).getAllByRole('link').map((el) => el.textContent.trim())).toEqual([
      'Início',
      'Recompensas',
      'Associações',
      'Validar coletores',
      'Perfil',
    ]);
    expect(within(nav).getByRole('link', { name: 'Associações' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();

    expect(await screen.findByText('Cooperativa Recicla Bahia')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gerenciar associações' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Atualizar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cadastrar associação' })).toBeInTheDocument();

    const stats = screen.getByLabelText('Indicadores de associações');
    expect(within(stats).getByText('Associações')).toBeInTheDocument();
    expect(within(stats).getByText('Coletores cadastrados')).toBeInTheDocument();
    expect(within(stats).getByText('Associações ativas')).toBeInTheDocument();

    expect(screen.getByText('12.345.678/0001-90')).toBeInTheDocument();
    expect(screen.getByText('Salvador/BA')).toBeInTheDocument();
    expect(screen.getByText('Irecê/BA')).toBeInTheDocument();
  });

  it('exibe EmptyState quando não há associações e abre o modal ao clicar no botão', async () => {
    listarAssociacoes.mockResolvedValueOnce([]);
    renderPagina();

    expect(await screen.findByText('Nenhuma associação cadastrada')).toBeInTheDocument();

    const botoesCadastrar = screen.getAllByRole('button', { name: 'Cadastrar associação' });
    await userEvent.click(botoesCadastrar[botoesCadastrar.length - 1]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cadastrar associação' })).toBeInTheDocument();
  });

  it('filtra por nome, CNPJ, endereço e situação', async () => {
    renderPagina();
    await screen.findByText('Cooperativa Recicla Bahia');

    const campoBusca = screen.getByLabelText('Buscar por nome, CNPJ ou endereço');
    await userEvent.type(campoBusca, '98765432');
    expect(screen.queryByText('Cooperativa Recicla Bahia')).not.toBeInTheDocument();
    expect(screen.getByText('Associação Verde Esperança')).toBeInTheDocument();

    await userEvent.clear(campoBusca);
    await userEvent.type(campoBusca, 'Salvador');
    expect(screen.getByText('Cooperativa Recicla Bahia')).toBeInTheDocument();
    expect(screen.queryByText('Associação Verde Esperança')).not.toBeInTheDocument();

    await userEvent.clear(campoBusca);
    await userEvent.selectOptions(screen.getByLabelText('Filtrar por situação'), 'inativas');
    expect(screen.queryByText('Cooperativa Recicla Bahia')).not.toBeInTheDocument();
    expect(screen.getByText('Associação Verde Esperança')).toBeInTheDocument();

    await userEvent.type(campoBusca, 'inexistente');
    expect(screen.getByText('Nenhuma associação encontrada')).toBeInTheDocument();
  });

  it('valida campos, aplica máscara de CNPJ, consulta ViaCEP e cadastra associação', async () => {
    renderPagina();
    await screen.findByText('Cooperativa Recicla Bahia');

    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar associação' }));
    const dialog = screen.getByRole('dialog');

    await userEvent.type(within(dialog).getByLabelText(/CNPJ/), '11222333');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cadastrar associação' }));
    expect(within(dialog).getByText('Informe o nome da associação.')).toBeInTheDocument();
    expect(within(dialog).getByText('CNPJ deve conter 14 dígitos.')).toBeInTheDocument();
    expect(criarAssociacao).not.toHaveBeenCalled();

    await userEvent.type(within(dialog).getByLabelText(/Nome da associação/), 'Eco Sul');
    const cnpjInput = within(dialog).getByLabelText(/CNPJ/);
    await userEvent.clear(cnpjInput);
    await userEvent.type(cnpjInput, '11222333000144');
    expect(cnpjInput).toHaveValue('11.222.333/0001-44');

    await userEvent.type(within(dialog).getByLabelText(/CEP/), '40000000');
    await waitFor(() =>
      expect(within(dialog).getByLabelText(/Logradouro/)).toHaveValue('Rua Nova')
    );
    expect(buscarCep).toHaveBeenCalledWith('40000-000');

    await userEvent.type(within(dialog).getByLabelText(/Número/), '150');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cadastrar associação' }));

    await waitFor(() =>
      expect(criarAssociacao).toHaveBeenCalledWith({
        nome: 'Eco Sul',
        cnpj: '11.222.333/0001-44',
        endereco: {
          logradouro: 'Rua Nova, 150',
          bairro: 'Centro',
          cidade: 'Salvador',
          estado: 'BA',
          cep: '40000-000',
        },
      })
    );
    expect(toast.success).toHaveBeenCalledWith('Associação cadastrada com sucesso!');
  });

  it('atualiza associação e vincula coletor no modal de edição', async () => {
    renderPagina();
    await screen.findByText('Cooperativa Recicla Bahia');

    await userEvent.click(screen.getByRole('button', { name: 'Editar Cooperativa Recicla Bahia' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Atualizar associação' })).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Nome da associação/)).toHaveValue('Cooperativa Recicla Bahia');

    await userEvent.selectOptions(within(dialog).getByLabelText('Selecionar coletor'), 'col-2');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Vincular' }));
    await waitFor(() =>
      expect(atribuirColetorAssociacao).toHaveBeenCalledWith('assoc-1', 'col-2')
    );
    expect(toast.success).toHaveBeenCalledWith('Coletor vinculado à associação!');

    const nomeInput = within(dialog).getByLabelText(/Nome da associação/);
    await userEvent.clear(nomeInput);
    await userEvent.type(nomeInput, 'Cooperativa Recicla Bahia Atualizada');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Atualizar associação' }));

    await waitFor(() =>
      expect(atualizarAssociacao).toHaveBeenCalledWith(
        'assoc-1',
        expect.objectContaining({ nome: 'Cooperativa Recicla Bahia Atualizada' })
      )
    );
    expect(toast.success).toHaveBeenCalledWith('Associação atualizada com sucesso!');
  });

  it('exibe modal Detalhes com membros vinculados e trata lista vazia', async () => {
    renderPagina();
    await screen.findByText('Cooperativa Recicla Bahia');

    await userEvent.click(
      screen.getByRole('button', { name: 'Ver detalhes de Cooperativa Recicla Bahia' })
    );

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Ativa')).toBeInTheDocument();
    expect(await within(dialog).findByText('Carlos Silva')).toBeInTheDocument();
    expect(listarMembrosDaAssociacao).toHaveBeenCalledWith('assoc-1');

    const botoesFechar = within(dialog).getAllByRole('button', { name: 'Fechar' });
    await userEvent.click(botoesFechar[botoesFechar.length - 1]);

    buscarAssociacaoPorId.mockResolvedValueOnce(associacoesMock[1]);
    listarMembrosDaAssociacao.mockResolvedValueOnce([]);
    await userEvent.click(
      screen.getByRole('button', { name: 'Ver detalhes de Associação Verde Esperança' })
    );
    expect(await screen.findByText('Nenhum membro vinculado ainda.')).toBeInTheDocument();
  });

  it('exclui associação com ConfirmDialog e permite cancelar sem chamar DELETE', async () => {
    renderPagina();
    await screen.findByText('Associação Verde Esperança');

    await userEvent.click(
      screen.getByRole('button', { name: 'Excluir Associação Verde Esperança' })
    );

    const confirm = screen.getByRole('alertdialog', { name: 'Excluir Associação' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Voltar' }));
    expect(deletarAssociacao).not.toHaveBeenCalled();

    await userEvent.click(
      screen.getByRole('button', { name: 'Excluir Associação Verde Esperança' })
    );
    await userEvent.click(screen.getByRole('button', { name: 'Sim, excluir' }));

    await waitFor(() => expect(deletarAssociacao).toHaveBeenCalledWith('assoc-2'));
    expect(toast.success).toHaveBeenCalledWith('Associação excluída com sucesso!');
    expect(screen.queryByText('Associação Verde Esperança')).not.toBeInTheDocument();
  });
});
