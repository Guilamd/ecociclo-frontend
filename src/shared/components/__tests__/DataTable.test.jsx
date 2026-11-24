import { render, screen } from '@testing-library/react';
import { DataTable } from '../DataTable/DataTable';

const columns = [
  { key: 'material', header: 'Material' },
  { key: 'peso', header: 'Peso', render: (row) => `${row.peso} kg` },
];
const rows = [
  { id: 1, material: 'Plástico', peso: 3 },
  { id: 2, material: 'Vidro', peso: 5 },
];

describe('DataTable', () => {
  it('mostra cabeçalhos e linhas', () => {
    render(<DataTable columns={columns} rows={rows} />);
    expect(screen.getByRole('columnheader', { name: 'Material' })).toBeInTheDocument();
    expect(screen.getByText('Plástico')).toBeInTheDocument();
    expect(screen.getByText('5 kg')).toBeInTheDocument();
  });

  it('mostra "Mostrando X de Y"', () => {
    render(<DataTable columns={columns} rows={rows} total={10} itemLabel="coletas" />);
    expect(screen.getByText('Mostrando 2 de 10 coletas')).toBeInTheDocument();
  });

  it('usa a quantidade de linhas quando não há total', () => {
    render(<DataTable columns={columns} rows={rows} itemLabel="coletas" />);
    expect(screen.getByText('Mostrando 2 de 2 coletas')).toBeInTheDocument();
  });

  it('mostra a mensagem de vazio', () => {
    render(<DataTable columns={columns} rows={[]} emptyMessage="Nenhuma coleta." />);
    expect(screen.getByText('Nenhuma coleta.')).toBeInTheDocument();
  });
});
