import { render, screen } from '@testing-library/react';
import { Loading } from '../Loading/Loading';

describe('Loading', () => {
  it('mostra o texto padrão', () => {
    render(<Loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Carregando...');
  });

  it('mostra o que está carregando', () => {
    render(<Loading what="recompensas" />);
    expect(screen.getByRole('status')).toHaveTextContent('Carregando recompensas...');
  });
});
