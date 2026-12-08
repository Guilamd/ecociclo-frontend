import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../shared/services/api";
import { useHistoricoColetor } from "../../collections/hooks/useHistoricoColetor";

const LIMITE_RECENTES = 5;

export function useColetorDashboard() {
  const { user } = useAuth();
  const historico = useHistoricoColetor();
  const [disponiveis, setDisponiveis] = useState(0);

  // O back já esconde de /pendentes as coletas que este coletor recusou.
  const contarDisponiveis = useCallback(
    () =>
      api
        .get("/api/agendamentos/pendentes")
        .then((resposta) => setDisponiveis(Array.isArray(resposta.data) ? resposta.data.length : 0))
        .catch(() => setDisponiveis(0)),
    []
  );

  useEffect(() => {
    contarDisponiveis();
  }, [contarDisponiveis]);

  const resumo = useMemo(() => {
    const concluidas = historico.coletas.filter((c) => c.status === "CONCLUIDO");
    return {
      coletasFeitas: concluidas.length,
      pesoTotal: concluidas.reduce((total, c) => total + Number(c.doacao.peso || 0), 0),
    };
  }, [historico.coletas]);

  const recarregar = () => {
    historico.recarregar();
    contarDisponiveis();
  };

  return {
    primeiroNome: (user?.nome || "").trim().split(/\s+/)[0] || "Coletor",
    ...resumo,
    avaliacao: historico.avaliacao,
    disponiveis,
    recentes: historico.coletas.slice(0, LIMITE_RECENTES),
    total: historico.coletas.length,
    carregando: historico.carregando,
    erro: historico.erro,
    recarregar,
  };
}
