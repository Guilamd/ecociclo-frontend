import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';

const base = {
  open: true,
  title: 'Excluir recompensa',
  message: 'Tem certeza que deseja excluir?',
  confirmLabel: 'Sim, excluir',
};

describe('ConfirmDialog', () => {
  it('mostra título e mensagem', () => {
    render(<ConfirmDialog {...base} onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByText('Excluir recompensa')).toBeInTheDocument();
    expect(screen.getByText('Tem certeza que deseja excluir?')).toBeInTheDocument();
  });

  it('chama onConfirm no botão de confirmar', async () => {
    const onConfirm = vi.fn();
    render(<ConfirmDialog {...base} onConfirm={onConfirm} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Sim, excluir' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('chama onCancel no Voltar', async () => {
    const onCancel = vi.fn();
    render(<ConfirmDialog {...base} onConfirm={() => {}} onCancel={onCancel} />);
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
