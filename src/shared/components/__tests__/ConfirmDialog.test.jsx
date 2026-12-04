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

  it('renderiza children opcionais entre a mensagem e os botões', () => {
    render(
      <ConfirmDialog {...base} onConfirm={() => {}} onCancel={() => {}}>
        <textarea aria-label="Motivo da recusa" placeholder="Informe o motivo" />
      </ConfirmDialog>
    );
    const message = screen.getByText('Tem certeza que deseja excluir?');
    const textarea = screen.getByLabelText('Motivo da recusa');
    const confirmButton = screen.getByRole('button', { name: 'Sim, excluir' });

    expect(textarea).toBeInTheDocument();
    expect(message.compareDocumentPosition(textarea) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(textarea.compareDocumentPosition(confirmButton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('desabilita o botão de confirmar com confirmDisabled sem impedir onCancel', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog {...base} confirmDisabled onConfirm={onConfirm} onCancel={onCancel} />
    );

    const confirmButton = screen.getByRole('button', { name: 'Sim, excluir' });
    const cancelButton = screen.getByRole('button', { name: 'Voltar' });

    expect(confirmButton).toBeDisabled();
    expect(cancelButton).not.toBeDisabled();

    await userEvent.click(confirmButton);
    expect(onConfirm).not.toHaveBeenCalled();

    await userEvent.click(cancelButton);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('aplica classes primárias quando confirmVariant="primary"', () => {
    const { container } = render(
      <ConfirmDialog {...base} confirmVariant="primary" onConfirm={() => {}} onCancel={() => {}} />
    );

    expect(screen.getByRole('button', { name: 'Sim, excluir' })).toHaveClass('btn--primary');
    expect(container.querySelector('.confirm__icon')).toHaveClass('confirm__icon--primary');
  });
});
