import { describe, expect, it } from 'vitest';
import { filtrarDisponiveis, listarMateriais, ordenarPorDataAsc, rotuloData } from '../utils/coletasDisponiveis';

const hoje = new Date(2026, 11, 3, 10, 0);

const coleta = (id, nome, dataColeta, extra = {}) => ({
  id,
  dataColeta,
  doacao: { nome },
  endereco: { logradouro: 'Rua A', bairro: 'Centro', cidade: 'Irecê' },
  ...extra,
});

const coletas = [
  coleta('a', 'Vidro', '2026-12-20T09:00:00'),
  coleta('b', 'Plástico', '2026-12-03T15:00:00', { endereco: { logradouro: 'Rua A', bairro: 'São José', cidade: 'Irecê' } }),
  coleta('c', 'Eletrônicos', '2026-12-08T10:00:00', { endereco: { logradouro: 'Avenida João Durval', bairro: 'Centro', cidade: 'Irecê' } }),
  coleta('d', 'Plástico', null),
];

const ids = (lista) => lista.map((c) => c.id);

describe('ordenarPorDataAsc', () => {
  it('coloca a coleta mais próxima primeiro e as sem data por último', () => {
    expect(ids(ordenarPorDataAsc(coletas))).toEqual(['b', 'c', 'a', 'd']);
  });

  it('não altera a lista original', () => {
    const copia = [...coletas];
    ordenarPorDataAsc(coletas);
    expect(coletas).toEqual(copia);
  });
});

describe('listarMateriais', () => {
  it('lista os materiais sem repetir, em ordem alfabética', () => {
    expect(listarMateriais(coletas)).toEqual(['Eletrônicos', 'Plástico', 'Vidro']);
  });
});

describe('filtrarDisponiveis', () => {
  it('sem filtros devolve todas ordenadas', () => {
    expect(ids(filtrarDisponiveis(coletas, {}, hoje))).toEqual(['b', 'c', 'a', 'd']);
  });

  it('filtra por material', () => {
    expect(ids(filtrarDisponiveis(coletas, { material: 'Plástico' }, hoje))).toEqual(['b', 'd']);
  });

  it('filtra coletas de hoje', () => {
    expect(ids(filtrarDisponiveis(coletas, { data: 'HOJE' }, hoje))).toEqual(['b']);
  });

  it('filtra coletas dos próximos 7 dias', () => {
    expect(ids(filtrarDisponiveis(coletas, { data: 'PROXIMOS_7_DIAS' }, hoje))).toEqual(['b', 'c']);
  });

  it('busca por bairro sem diferenciar acento', () => {
    expect(ids(filtrarDisponiveis(coletas, { busca: 'sao jose' }, hoje))).toEqual(['b']);
  });

  it('busca pelo logradouro', () => {
    expect(ids(filtrarDisponiveis(coletas, { busca: 'avenida joao' }, hoje))).toEqual(['c']);
  });

  it('combina material e busca', () => {
    expect(filtrarDisponiveis(coletas, { material: 'Vidro', busca: 'joão' }, hoje)).toEqual([]);
  });
});

describe('rotuloData', () => {
  it('mostra Hoje com o horário', () => {
    expect(rotuloData('2026-12-03T14:00:00', hoje)).toEqual({ texto: 'Hoje · 14:00', hoje: true });
  });

  it('mostra Amanhã com o horário', () => {
    expect(rotuloData('2026-12-04T09:00:00', hoje).texto).toBe('Amanhã · 09:00');
  });

  it('mostra dia e mês nas outras datas', () => {
    expect(rotuloData('2026-12-24T15:30:00', hoje).texto).toBe('24/12 · 15:30');
  });

  it('avisa quando não há data', () => {
    expect(rotuloData(null, hoje).texto).toBe('Data não informada');
  });
});
