// O back não tem rota para o doador listar os próprios agendamentos.
// Por isso o front guarda neste navegador cada agendamento que o doador cria
// (com a resposta do POST) e atualiza o status quando o próprio doador age sobre ele.

const chave = (doadorId) => `ecoCicloAgendamentos:${doadorId}`;

export function listarDoDoador(doadorId) {
  if (!doadorId) return [];
  try {
    const lista = JSON.parse(localStorage.getItem(chave(doadorId)));
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function salvar(doadorId, lista) {
  localStorage.setItem(chave(doadorId), JSON.stringify(lista));
}

export function registrarAgendamento(agendamento) {
  if (!agendamento?.id || !agendamento?.doadorId) return;
  const lista = listarDoDoador(agendamento.doadorId).filter((item) => String(item.id) !== String(agendamento.id));
  salvar(agendamento.doadorId, [...lista, agendamento]);
}

export function atualizarAgendamento(doadorId, id, alteracoes) {
  const lista = listarDoDoador(doadorId).map((item) =>
    String(item.id) === String(id) ? { ...item, ...alteracoes } : item
  );
  salvar(doadorId, lista);
}
