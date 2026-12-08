import { render, screen } from '@testing-library/react';
import { PageHeader } from '../PageHeader/PageHeader';
import { StatCard } from '../StatCard/StatCard';
import { EmptyState } from '../EmptyState/EmptyState';

describe('PageHeader', () => {
  it('mostra eyebrow, título, subtítulo e ações', () => {
    render(
      <PageHeader
        eyebrow="Coletas"
        title="Histórico"
        subtitle="Acompanhe"
        actions={<button>Atualizar</button>}
      />
    );
    expect(screen.getByText('Coletas')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Histórico' })).toBeInTheDocument();
    expect(screen.getByText('Acompanhe')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Atualizar' })).toBeInTheDocument();
  });
});

describe('StatCard', () => {
  it('mostra valor e legenda com o tom', () => {
    const { container } = render(<StatCard value="12,5 kg" label="Peso total coletado" tone="green" />);
    expect(screen.getByText('12,5 kg')).toBeInTheDocument();
    expect(screen.getByText('Peso total coletado')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('stat-card--green');
  });
});

describe('EmptyState', () => {
  it('mostra título, texto e ação', () => {
    render(
      <EmptyState
        title="Nenhuma associação"
        description="Cadastre a primeira"
        action={<button>Cadastrar</button>}
      />
    );
    expect(screen.getByText('Nenhuma associação')).toBeInTheDocument();
    expect(screen.getByText('Cadastre a primeira')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeInTheDocument();
  });
});
