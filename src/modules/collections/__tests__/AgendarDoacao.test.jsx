import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { buscarCep } from '../../../shared/services/viaCep';
import { toast } from 'react-hot-toast';
import { obterDataHojeISO } from '../hooks/useAgendarDoacao';
import AgendarDoacao from '../pages/AgendarDoacao';

const mockNavigate = vi.fn();

const usuarioMock = {
  id: 'doador-123',
  nome: 'João Doador',
  perfil: 'DOADOR',
  enderecos: [
    {
      id: 'end-1',
      logradouro: 'Rua das Palmeiras',
      bairro: 'Centro',
      cidade: 'Irecê',
      estado: 'BA',
      cep: '44900000',
    },
  ],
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
    post: vi.fn(),
  },
}));

vi.mock('../../../shared/services/supabase', () => ({
  supabase: {
    storage: {
      from: vi.fn(() => ({
        upload: vi.fn().mockResolvedValue({ error: null }),
        getPublicUrl: vi.fn(() => ({
          data: { publicUrl: 'https://supabase.test/doacoes/foto.png' },
        })),
      })),
    },
  },
}));

vi.mock('../../../shared/services/viaCep', () => ({
  buscarCep: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function renderAgendarDoacao() {
  return render(
    <AuthContext.Provider value={{ user: usuarioMock, logout: vi.fn() }}>
      <MemoryRouter initialEntries={['/agendar-doacao']}>
        <AgendarDoacao />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('AgendarDoacao (TASK-08)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: usuarioMock });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renderiza os 4 blocos numerados, os 6 chips de material e atualiza o resumo em tempo real', async () => {
    const user = userEvent.setup();
    renderAgendarDoacao();

    expect(screen.getByRole('heading', { name: 'Nova Coleta' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Material' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Agendamento' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Endereço' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Fotos dos materiais/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Resumo da coleta' })).toBeInTheDocument();

    const chipsEsperados = ['Papel', 'Plástico', 'Vidro', 'Metal', 'Eletrônicos', 'Óleo de cozinha'];
    for (const nome of chipsEsperados) {
      expect(screen.getByRole('radio', { name: nome })).toBeInTheDocument();
    }

    await user.click(screen.getByRole('radio', { name: 'Plástico' }));
    await user.type(screen.getByLabelText(/Peso estimado/i), '2,5');
    fireEvent.change(screen.getByLabelText(/^Data/i), { target: { value: '2027-05-10' } });
    fireEvent.change(screen.getByLabelText(/Horário/i), { target: { value: '14:30' } });

    await waitFor(() => {
      expect(screen.getByRole('option', { name: /Rua das Palmeiras/i })).toBeInTheDocument();
    });
    await user.selectOptions(screen.getByLabelText(/Endereço de coleta/i), 'end-1');

    expect(screen.getByTestId('resumo-material')).toHaveTextContent('Plástico');
    expect(screen.getByTestId('resumo-peso')).toHaveTextContent('2,5 kg');
    expect(screen.getByTestId('resumo-data-horario')).toHaveTextContent('10/05/2027 às 14:30');
    expect(screen.getByTestId('resumo-endereco')).toHaveTextContent('Rua das Palmeiras');
  });

  it('CT-007: valida peso com sufixo kg (> 0, <= 100 e no máximo 2 casas decimais)', async () => {
    const user = userEvent.setup();
    renderAgendarDoacao();

    expect(screen.getByText('kg')).toBeInTheDocument();

    const inputPeso = screen.getByLabelText(/Peso estimado/i);
    const btnAgendar = screen.getByRole('button', { name: 'Agendar coleta' });

    await user.type(inputPeso, '0');
    await user.click(btnAgendar);
    expect(screen.getByText('O peso deve ser maior que zero.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();

    await user.clear(inputPeso);
    await user.type(inputPeso, '2,555');
    await user.click(btnAgendar);
    expect(screen.getByText('Informe o peso com no máximo 2 casas decimais.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();

    await user.clear(inputPeso);
    await user.type(inputPeso, '100,5');
    await user.click(btnAgendar);
    expect(screen.getByText('O peso máximo por coleta é de 100 kg.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('CT-006: define min=hoje no campo Data e bloqueia agendamento em data passada', async () => {
    const user = userEvent.setup();
    renderAgendarDoacao();

    const inputData = screen.getByLabelText(/^Data/i);
    expect(inputData).toHaveAttribute('min', obterDataHojeISO());

    fireEvent.change(inputData, { target: { value: '2020-01-01' } });
    await user.click(screen.getByRole('button', { name: 'Agendar coleta' }));

    expect(screen.getByText('Escolha uma data a partir de hoje.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('MEL-010 e DOM-01: restringe horário entre 08:00 e 18:00 e exige horário futuro quando a data for hoje', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 10, 24, 15, 30, 0));

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderAgendarDoacao();

    const inputData = screen.getByLabelText(/^Data/i);
    const inputHorario = screen.getByLabelText(/Horário/i);
    const btnAgendar = screen.getByRole('button', { name: 'Agendar coleta' });

    fireEvent.change(inputData, { target: { value: '2026-11-25' } });
    fireEvent.change(inputHorario, { target: { value: '07:30' } });
    await user.click(btnAgendar);
    expect(screen.getByText('As coletas acontecem das 08h às 18h.')).toBeInTheDocument();

    fireEvent.change(inputHorario, { target: { value: '18:01' } });
    await user.click(btnAgendar);
    expect(screen.getByText('As coletas acontecem das 08h às 18h.')).toBeInTheDocument();

    fireEvent.change(inputData, { target: { value: '2026-11-24' } });
    fireEvent.change(inputHorario, { target: { value: '14:00' } });
    await user.click(btnAgendar);
    expect(screen.getByText('Para hoje, escolha um horário após o horário atual.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('MEL-017: cadastra novo endereço via Modal com EnderecoForm, seleciona automaticamente e preserva os dados', async () => {
    const user = userEvent.setup();
    buscarCep.mockResolvedValueOnce(null);
    api.post.mockResolvedValueOnce({
      data: {
        id: 'end-novo-99',
        logradouro: 'Avenida Brasil',
        bairro: 'Centro',
        cidade: 'Irecê',
        estado: 'BA',
        cep: '44900000',
      },
    });

    renderAgendarDoacao();

    await user.click(screen.getByRole('radio', { name: 'Vidro' }));
    await user.type(screen.getByLabelText(/Peso estimado/i), '12,5');

    await user.click(screen.getByRole('button', { name: /Cadastrar novo endereço/i }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Cadastrar novo endereço')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText(/Nome do endereço/i), 'Trabalho');
    await user.type(within(dialog).getByLabelText(/CEP/i), '44900000');
    await user.type(within(dialog).getByLabelText(/Logradouro/i), 'Avenida Brasil');
    await user.type(within(dialog).getByLabelText(/Número/i), '250');
    await user.type(within(dialog).getByLabelText(/Complemento/i), 'Sala 2');
    await user.type(within(dialog).getByLabelText(/Bairro/i), 'Centro');
    await user.type(within(dialog).getByLabelText(/Cidade/i), 'Irecê');
    await user.selectOptions(within(dialog).getByLabelText(/Estado/i), 'BA');

    await user.click(within(dialog).getByRole('button', { name: 'Salvar endereço' }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/api/enderecos', {
        logradouro: 'Avenida Brasil',
        bairro: 'Centro',
        cidade: 'Irecê',
        estado: 'BA',
        cep: '44900000',
      });
    });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    const selectEndereco = screen.getByLabelText(/Endereço de coleta/i);
    expect(selectEndereco).toHaveValue('end-novo-99');
    expect(screen.getByTestId('resumo-material')).toHaveTextContent('Vidro');
    expect(screen.getByTestId('resumo-peso')).toHaveTextContent('12,5 kg');
    expect(screen.getByTestId('resumo-endereco')).toHaveTextContent('Avenida Brasil');
  });

  it('MEL-007: botão Cancelar redireciona para o início do perfil (/dashboard)', async () => {
    const user = userEvent.setup();
    renderAgendarDoacao();

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('MEL-018: envia payload correto para POST /api/agendamentos, exibe toast e redireciona para /historico', async () => {
    const user = userEvent.setup();
    api.post.mockResolvedValueOnce({ data: { id: 'ag-1' } });

    renderAgendarDoacao();

    await user.click(screen.getByRole('radio', { name: 'Metal' }));
    await user.type(screen.getByLabelText(/Peso estimado/i), '15,5');
    fireEvent.change(screen.getByLabelText(/^Data/i), { target: { value: '2027-05-10' } });
    fireEvent.change(screen.getByLabelText(/Horário/i), { target: { value: '10:30' } });

    await waitFor(() => {
      expect(screen.getByRole('option', { name: /Rua das Palmeiras/i })).toBeInTheDocument();
    });
    await user.selectOptions(screen.getByLabelText(/Endereço de coleta/i), 'end-1');

    await user.click(screen.getByRole('button', { name: 'Agendar coleta' }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/api/agendamentos', {
        doadorId: 'doador-123',
        enderecoId: 'end-1',
        dataColeta: '2027-05-10T10:30:00',
        observacoes: '',
        doacao: {
          nome: 'Metal',
          quantidade: 1,
          imagem: null,
          peso: 15.5,
        },
      });
    });

    expect(toast.success).toHaveBeenCalledWith('Coleta agendada!');
    expect(mockNavigate).toHaveBeenCalledWith('/historico');
  });
});
