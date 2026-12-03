export const FILTROS_DATA = [
  { valor: 'TODAS', label: 'Todas as datas' },
  { valor: 'HOJE', label: 'Hoje' },
  { valor: 'PROXIMOS_7_DIAS', label: 'Próximos 7 dias' },
];

const normalizarTexto = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const tempo = (data) => {
  const valor = data ? new Date(data).getTime() : NaN;
  return Number.isNaN(valor) ? Infinity : valor;
};

const inicioDoDia = (data) => new Date(data.getFullYear(), data.getMonth(), data.getDate());

export function ordenarPorDataAsc(coletas) {
  return [...coletas].sort((a, b) => tempo(a.dataColeta) - tempo(b.dataColeta));
}

export function listarMateriais(coletas) {
  const nomes = coletas.map((coleta) => coleta.doacao?.nome).filter(Boolean);
  return [...new Set(nomes)].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

function dentroDaData(dataColeta, filtro, hoje) {
  if (filtro === 'TODAS') return true;

  const data = new Date(dataColeta);
  if (Number.isNaN(data.getTime())) return false;

  const dias = (inicioDoDia(data) - inicioDoDia(hoje)) / 86400000;
  if (filtro === 'HOJE') return dias === 0;
  return dias >= 0 && dias <= 7;
}

export function filtrarDisponiveis(coletas, { busca = '', material = 'TODOS', data = 'TODAS' }, hoje = new Date()) {
  const termo = normalizarTexto(busca.trim());

  return ordenarPorDataAsc(coletas).filter((coleta) => {
    if (material !== 'TODOS' && coleta.doacao?.nome !== material) return false;
    if (!dentroDaData(coleta.dataColeta, data, hoje)) return false;
    if (!termo) return true;

    return [coleta.doacao?.nome, coleta.doador?.nome, coleta.endereco?.bairro, coleta.endereco?.cidade].some(
      (campo) => normalizarTexto(campo).includes(termo),
    );
  });
}
