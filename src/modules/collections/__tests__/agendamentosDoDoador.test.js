import { beforeEach, describe, expect, it } from 'vitest';
import { atualizarAgendamento, listarDoDoador, registrarAgendamento } from '../services/agendamentosDoDoador';

const agendamento = (id, doadorId = 'd1', extra = {}) => ({ id, doadorId, status: 'PENDENTE', ...extra });

describe('agendamentosDoDoador', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('começa vazio', () => {
    expect(listarDoDoador('d1')).toEqual([]);
    expect(listarDoDoador(undefined)).toEqual([]);
  });

  it('guarda os agendamentos separados por doador', () => {
    registrarAgendamento(agendamento('a1'));
    registrarAgendamento(agendamento('a2', 'd2'));

    expect(listarDoDoador('d1').map((a) => a.id)).toEqual(['a1']);
    expect(listarDoDoador('d2').map((a) => a.id)).toEqual(['a2']);
  });

  it('não duplica ao registrar o mesmo agendamento de novo', () => {
    registrarAgendamento(agendamento('a1'));
    registrarAgendamento(agendamento('a1', 'd1', { status: 'CANCELADO' }));

    expect(listarDoDoador('d1')).toEqual([agendamento('a1', 'd1', { status: 'CANCELADO' })]);
  });

  it('ignora resposta sem id ou sem doador', () => {
    registrarAgendamento({ doadorId: 'd1' });
    registrarAgendamento({ id: 'a1' });
    expect(listarDoDoador('d1')).toEqual([]);
  });

  it('atualiza só o agendamento informado', () => {
    registrarAgendamento(agendamento('a1'));
    registrarAgendamento(agendamento('a2'));

    atualizarAgendamento('d1', 'a2', { status: 'CANCELADO' });

    expect(listarDoDoador('d1').map((a) => a.status)).toEqual(['PENDENTE', 'CANCELADO']);
  });

  it('não quebra com dado corrompido no navegador', () => {
    localStorage.setItem('ecoCicloAgendamentos:d1', '{quebrado');
    expect(listarDoDoador('d1')).toEqual([]);
  });
});
