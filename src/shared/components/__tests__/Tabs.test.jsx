import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tabs } from '../Tabs/Tabs';

const tabs = [
  { id: 'catalogo', label: 'Catálogo', count: 3 },
  { id: 'retirada', label: 'Para retirada', count: 0 },
];

describe('Tabs', () => {
  it('marca a aba ativa e mostra o contador', () => {
    render(<Tabs tabs={tabs} active="catalogo" onChange={() => {}} />);
    const ativa = screen.getByRole('tab', { name: /Catálogo/ });
    expect(ativa).toHaveAttribute('aria-selected', 'true');
    expect(ativa).toHaveTextContent('3');
  });

  it('chama onChange com o id da aba clicada', async () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} active="catalogo" onChange={onChange} />);
    await userEvent.click(screen.getByRole('tab', { name: /Para retirada/ }));
    expect(onChange).toHaveBeenCalledWith('retirada');
  });
});
