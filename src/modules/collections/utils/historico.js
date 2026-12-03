export const FILTROS_STATUS = [
  { valor: 'TODOS', label: 'Todos os status' },
  { valor: 'PENDENTE', label: 'Pendente' },
  { valor: 'CONFIRMADO', label: 'Em andamento' },
  { valor: 'CONCLUIDO', label: 'Coletada' },
  { valor: 'CANCELADO', label: 'Cancelada' },
];

export const FILTROS_PERIODO = [
  { valor: 'TODOS', label: 'Todos os períodos' },
  { valor: 'ULTIMO_MES', label: 'Último mês' },
  { valor: 'ULTIMOS_3_MESES', label: 'Últimos 3 meses' },
  { valor: 'ESTE_ANO', label: 'Este ano' },
];

const normalizarTexto = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const tempo = (data) => {
  const valor = data ? new Date(data).getTime() : NaN;
  return Number.isNaN(valor) ? 0 : valor;
};

export function ordenarPorDataDesc(coletas) {
  return [...coletas].sort((a, b) => tempo(b.dataColeta) - tempo(a.dataColeta));
}

export function podeCancelar(status) {
  return status === 'PENDENTE' || status === 'CONFIRMADO';
}

function dentroDoPeriodo(dataColeta, periodo, hoje) {
  if (periodo === 'TODOS') return true;

  const data = new Date(dataColeta);
  if (Number.isNaN(data.getTime())) return false;

  if (periodo === 'ESTE_ANO') return data.getFullYear() === hoje.getFullYear();

  const meses = periodo === 'ULTIMO_MES' ? 1 : 3;
  const limite = new Date(hoje);
  limite.setMonth(limite.getMonth() - meses);
  return data >= limite;
}

export function filtrarColetas(coletas, { busca = '', status = 'TODOS', periodo = 'TODOS' }, hoje = new Date()) {
  const termo = normalizarTexto(busca.trim());

  return coletas.filter((coleta) => {
    if (status !== 'TODOS' && coleta.status !== status) return false;
    if (!dentroDoPeriodo(coleta.dataColeta, periodo, hoje)) return false;
    if (!termo) return true;

    const alvo = normalizarTexto(`${coleta.doacao?.nome} ${coleta.endereco?.completo} ${coleta.doador?.nome ?? ''}`);
    return alvo.includes(termo);
  });
}

export function contarPorStatus(coletas) {
  return {
    total: coletas.length,
    emAndamento: coletas.filter((c) => podeCancelar(c.status)).length,
    coletadas: coletas.filter((c) => c.status === 'CONCLUIDO').length,
    canceladas: coletas.filter((c) => c.status === 'CANCELADO').length,
  };
}
