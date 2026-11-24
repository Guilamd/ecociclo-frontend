import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../Modal/Modal';

describe('Modal', () => {
  it('não renderiza quando fechado', () => {
    render(<Modal open={false} onClose={() => {}} title="Teste">conteúdo</Modal>);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('mostra título, subtítulo e conteúdo quando aberto', () => {
    render(
      <Modal open onClose={() => {}} title="Cadastrar recompensa" subtitle="Campos com *">
        corpo
      </Modal>
    );
    expect(screen.getByRole('dialog', { name: 'Cadastrar recompensa' })).toBeInTheDocument();
    expect(screen.getByText('Campos com *')).toBeInTheDocument();
    expect(screen.getByText('corpo')).toBeInTheDocument();
  });

  it('fecha no botão ✕', async () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} title="T">x</Modal>);
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('fecha no Esc', async () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} title="T">x</Modal>);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
