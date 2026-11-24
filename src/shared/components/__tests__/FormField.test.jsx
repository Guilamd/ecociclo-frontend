import { render, screen } from '@testing-library/react';
import { FormField } from '../FormField/FormField';
import { Input } from '../FormField/Input';

describe('FormField', () => {
  it('liga o rótulo ao campo', () => {
    render(<FormField label="E-mail" id="email"><Input id="email" /></FormField>);
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
  });

  it('mostra * quando obrigatório', () => {
    render(<FormField label="Nome" id="nome" required><Input id="nome" /></FormField>);
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('mostra a dica quando não há erro', () => {
    render(
      <FormField label="CEP" id="cep" hint="Usado para localizar o endereço.">
        <Input id="cep" />
      </FormField>
    );
    expect(screen.getByText('Usado para localizar o endereço.')).toBeInTheDocument();
  });

  it('mostra o erro no lugar da dica', () => {
    render(
      <FormField label="CPF" id="cpf" hint="dica" error="Este CPF já está cadastrado.">
        <Input id="cpf" invalid />
      </FormField>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Este CPF já está cadastrado.');
    expect(screen.queryByText('dica')).not.toBeInTheDocument();
    expect(screen.getByLabelText('CPF')).toHaveAttribute('aria-invalid', 'true');
  });
});
