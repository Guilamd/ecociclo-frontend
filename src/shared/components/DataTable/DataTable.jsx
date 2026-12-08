import './DataTable.css';

export function DataTable({
  columns,
  rows,
  rowKey = 'id',
  total,
  itemLabel = 'itens',
  emptyMessage = 'Nenhum item encontrado.',
}) {
  return (
    <div className="data-table">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col">{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="data-table__empty">{emptyMessage}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row[rowKey]}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {rows.length > 0 && (
        <p className="data-table__footer">
          Mostrando {rows.length} de {total ?? rows.length} {itemLabel}
        </p>
      )}
    </div>
  );
}
