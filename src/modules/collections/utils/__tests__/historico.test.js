import { contarPorStatus, filtrarColetas, ordenarPorDataDesc, podeCancelar } from '../historico';

const coleta = (id, status, dataColeta, nome = 'Plástico', endereco = 'Rua das Flores, Centro') => ({
  id,
  status,
  dataColeta,
  doacao: { nome },
  endereco: { completo: endereco },
});

const lista = [
  coleta('1', 'CONCLUIDO', '2026-10-21T10:00:00', 'Vidro', 'Rua Costa e Silva, Bradesco'),
  coleta('2', 'PENDENTE', '2026-11-12T14:00:00', 'Plástico e papel', 'Rua Santos, Bradesco'),
  coleta('3', 'CANCELADO', '2025-12-03T09:00:00', 'Eletrônicos', 'Rua Augusto Ruchi'),
  coleta('4', 'CONFIRMADO', '2026-11-20T08:00:00', 'Óleo de cozinha', 'Av. Principal'),
];

const hoje = new Date('2026-11-24T12:00:00');

describe('ordenarPorDataDesc', () => {
  it('ordena da mais recente para a mais antiga', () => {
    expect(ordenarPorDataDesc(lista).map((c) => c.id)).toEqual(['4', '2', '1', '3']);
  });

  it('não altera a lista original', () => {
    const copia = [...lista];
    ordenarPorDataDesc(lista);
    expect(lista).toEqual(copia);
  });

  it('coleta sem data vai para o fim', () => {
    const resultado = ordenarPorDataDesc([coleta('x', 'PENDENTE', null), ...lista]);
    expect(resultado.at(-1).id).toBe('x');
  });
});

describe('podeCancelar', () => {
  it.each([
    ['PENDENTE', true],
    ['CONFIRMADO', true],
    ['CONCLUIDO', false],
    ['CANCELADO', false],
  ])('%s → %s', (status, esperado) => {
    expect(podeCancelar(status)).toBe(esperado);
  });
});

describe('filtrarColetas', () => {
  const ids = (filtros) => filtrarColetas(lista, filtros, hoje).map((c) => c.id);

  it('sem filtros devolve tudo', () => {
    expect(ids({})).toEqual(['1', '2', '3', '4']);
  });

  it('filtra por status', () => {
    expect(ids({ status: 'CONCLUIDO' })).toEqual(['1']);
  });

  it('busca por material sem diferenciar acento e maiúscula', () => {
    expect(ids({ busca: 'oleo' })).toEqual(['4']);
    expect(ids({ busca: 'PLÁSTICO' })).toEqual(['2']);
  });

  it('busca pelo nome do doador quando a coleta tem doador', () => {
    const comDoador = [{ ...lista[0], doador: { nome: 'Maria Souza' } }, ...lista.slice(1)];
    expect(filtrarColetas(comDoador, { busca: 'maria' }, hoje).map((c) => c.id)).toEqual([lista[0].id]);
  });

  it('busca por endereço', () => {
    expect(ids({ busca: 'bradesco' })).toEqual(['1', '2']);
  });

  it('filtra por último mês', () => {
    expect(ids({ periodo: 'ULTIMO_MES' })).toEqual(['2', '4']);
  });

  it('filtra por últimos 3 meses', () => {
    expect(ids({ periodo: 'ULTIMOS_3_MESES' })).toEqual(['1', '2', '4']);
  });

  it('filtra por este ano', () => {
    expect(ids({ periodo: 'ESTE_ANO' })).toEqual(['1', '2', '4']);
  });

  it('combina os filtros', () => {
    expect(ids({ busca: 'bradesco', status: 'PENDENTE', periodo: 'ULTIMO_MES' })).toEqual(['2']);
  });
});

describe('contarPorStatus', () => {
  it('conta pendentes e confirmadas como em andamento', () => {
    expect(contarPorStatus(lista)).toEqual({ total: 4, emAndamento: 2, coletadas: 1, canceladas: 1 });
  });
});
