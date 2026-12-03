import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../StatusBadge/StatusBadge';

describe('StatusBadge', () => {
  it.each([
    ['CONFIRMADO', 'Em andamento', 'badge--warning'],
    ['CONCLUIDO', 'Coletada', 'badge--success'],
    ['CANCELADO', 'Cancelada', 'badge--danger'],
    ['PENDENTE', 'Pendente', 'badge--info'],
    ['DISPONIVEL', 'Disponível', 'badge--success'],
    ['SEM_ESTOQUE', 'Sem estoque', 'badge--warning'],
    ['HOJE', 'Hoje', 'badge--warning'],
    ['EM_BREVE', 'Em breve', 'badge--neutral'],
    ['APROVADO', 'Aprovado', 'badge--success'],
    ['RECUSADO', 'Recusado', 'badge--danger'],
  ])('%s → "%s" com %s', (status, texto, classe) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(texto)).toHaveClass(classe);
  });

  it('aceita status em minúsculo', () => {
    render(<StatusBadge status="cancelado" />);
    expect(screen.getByText('Cancelada')).toHaveClass('badge--danger');
  });

  it('permite trocar o texto mantendo a cor', () => {
    render(<StatusBadge status="CONCLUIDO">Retirada</StatusBadge>);
    expect(screen.getByText('Retirada')).toHaveClass('badge--success');
  });

  it('não renderiza nada sem status (ex.: null vindo do back)', () => {
    const { container } = render(<StatusBadge status={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('status desconhecido vira neutro com o próprio texto', () => {
    render(<StatusBadge status="QUALQUER" />);
    expect(screen.getByText('QUALQUER')).toHaveClass('badge--neutral');
  });
});
