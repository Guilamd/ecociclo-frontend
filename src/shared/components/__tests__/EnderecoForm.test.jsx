import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EnderecoForm } from '../EnderecoForm/EnderecoForm';
import { ENDERECO_VAZIO, validarEndereco } from '../EnderecoForm/validarEndereco';
import { buscarCep } from '../../services/viaCep';

vi.mock('../../services/viaCep', () => ({ buscarCep: vi.fn() }));

const campo = (nome) => screen.getByLabelText(new RegExp(`^${nome}`));

const valido = {
  nome: 'Casa',
  cep: '44900-000',
  logradouro: 'Rua das Flores',
  numero: '120',
  complemento: '',
  bairro: 'Centro',
  cidade: 'Irecê',
  estado: 'BA',
};

function Formulario({ inicial = ENDERECO_VAZIO, errors, onChange = () => {} }) {
  const [endereco, setEndereco] = useState(inicial);
  return (
    <EnderecoForm
      value={endereco}
      errors={errors}
      onChange={(novo) => {
        setEndereco(novo);
        onChange(novo);
      }}
    />
  );
}

describe('validarEndereco', () => {
  it('não retorna erros para um endereço válido', () => {
    expect(validarEndereco(valido)).toEqual({});
  });

  it('exige todos os campos menos o complemento', () => {
    const erros = validarEndereco(ENDERECO_VAZIO);
    expect(Object.keys(erros).sort()).toEqual(
      ['bairro', 'cep', 'cidade', 'estado', 'logradouro', 'nome', 'numero'].sort()
    );
  });

  it('não aceita números no bairro', () => {
    expect(validarEndereco({ ...valido, bairro: 'Centro 2' }).bairro).toBe(
      'O bairro não pode ter números.'
    );
  });

  it('não aceita números na cidade', () => {
    expect(validarEndereco({ ...valido, cidade: '123' }).cidade).toBe(
      'A cidade não pode ter números.'
    );
  });

  it('exige CEP com 8 dígitos', () => {
    expect(validarEndereco({ ...valido, cep: '4490-000' }).cep).toBe('CEP inválido.');
  });

  it('exige número com pelo menos um dígito, ou S/N', () => {
    expect(validarEndereco({ ...valido, numero: 'abc' }).numero).toBe('Número inválido.');
    expect(validarEndereco({ ...valido, numero: '120A' }).numero).toBeUndefined();
    expect(validarEndereco({ ...valido, numero: 'S/N' }).numero).toBeUndefined();
  });
});

describe('EnderecoForm', () => {
  beforeEach(() => {
    buscarCep.mockReset();
  });

  it('mostra os campos do Figma, com complemento opcional', () => {
    render(<Formulario />);
    for (const nome of ['Nome do endereço', 'CEP', 'Logradouro', 'Número', 'Bairro', 'Cidade', 'Estado']) {
      expect(campo(nome)).toBeInTheDocument();
    }
    expect(campo('Complemento')).toBeInTheDocument();
    expect(screen.getByText('Complemento').parentElement).not.toHaveTextContent('*');
  });

  it('avisa a tela a cada alteração', async () => {
    const onChange = vi.fn();
    render(<Formulario onChange={onChange} />);
    await userEvent.type(campo('Número'), '12');
    expect(onChange).toHaveBeenLastCalledWith({ ...ENDERECO_VAZIO, numero: '12' });
  });

  it('aplica a máscara do CEP', async () => {
    buscarCep.mockResolvedValue(null);
    render(<Formulario />);
    await userEvent.type(campo('CEP'), '44900000');
    expect(campo('CEP')).toHaveValue('44900-000');
  });

  it('preenche o endereço quando o CEP é encontrado', async () => {
    buscarCep.mockResolvedValue({
      logradouro: 'Rua das Flores',
      bairro: 'Centro',
      cidade: 'Irecê',
      estado: 'BA',
    });
    render(<Formulario />);
    await userEvent.type(campo('CEP'), '44900000');

    await waitFor(() => expect(campo('Logradouro')).toHaveValue('Rua das Flores'));
    expect(buscarCep).toHaveBeenCalledWith('44900-000');
    expect(campo('Bairro')).toHaveValue('Centro');
    expect(campo('Cidade')).toHaveValue('Irecê');
    expect(campo('Estado')).toHaveValue('BA');
  });

  it('avisa quando o CEP não existe', async () => {
    buscarCep.mockResolvedValue(null);
    render(<Formulario />);
    await userEvent.type(campo('CEP'), '00000000');
    expect(await screen.findByText('CEP não encontrado.')).toBeInTheDocument();
  });

  it('avisa quando a busca do CEP falha', async () => {
    buscarCep.mockRejectedValue(new Error('rede'));
    render(<Formulario />);
    await userEvent.type(campo('CEP'), '44900000');
    expect(
      await screen.findByText('Não foi possível buscar o CEP. Preencha o endereço manualmente.')
    ).toBeInTheDocument();
  });

  it('mostra os erros recebidos da tela', () => {
    render(<Formulario errors={{ bairro: 'O bairro não pode ter números.' }} />);
    expect(screen.getByRole('alert')).toHaveTextContent('O bairro não pode ter números.');
    expect(campo('Bairro')).toHaveAttribute('aria-invalid', 'true');
  });

  it('lista os 27 estados', () => {
    render(<Formulario />);
    expect(campo('Estado').querySelectorAll('option[value]:not([value=""])')).toHaveLength(27);
  });
});
