import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  buscarUsuarioAtual,
  listarRecompensas,
  resgatarRecompensa,
} from "../services/recompensaService";

const FAVORITAS_CHAVE = "recompensas:favoritas";

function normalizarNumero(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : 0;
}

function normalizarRecompensa(recompensa) {
  return {
    id: recompensa.id,
    nome: recompensa.nome ?? "Recompensa",
    descricao: recompensa.descricao ?? "",
    custoPontos: normalizarNumero(recompensa.custoPontos),
    quantidadeDisponivel: normalizarNumero(recompensa.quantidadeDisponivel),
    disponivel: recompensa.disponivel === true,
  };
}

function removerAcentos(valor) {
  return String(valor)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function lerFavoritas() {
  try {
    const valor = JSON.parse(localStorage.getItem(FAVORITAS_CHAVE));
    return Array.isArray(valor) ? new Set(valor.map((id) => String(id))) : new Set();
  } catch {
    return new Set();
  }
}

export function useRecompensas() {
  const [pontosAtuais, setPontosAtuais] = useState(0);
  const [doadorId, setDoadorId] = useState("");
  const [recompensas, setRecompensas] = useState([]);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todas");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [resgatandoId, setResgatandoId] = useState("");
  const [favoritas, setFavoritas] = useState(() => lerFavoritas());
  const resgatandoRef = useRef(false);

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      setLoading(true);
      setError("");

      try {
        const [usuario, lista] = await Promise.all([
          buscarUsuarioAtual(),
          listarRecompensas(),
        ]);

        if (!ativo) return;

        setDoadorId(usuario?.id ? String(usuario.id) : "");
        setPontosAtuais(normalizarNumero(usuario?.pontuacao));
        setRecompensas(
          Array.isArray(lista) ? lista.map(normalizarRecompensa) : []
        );
      } catch {
        if (!ativo) return;
        setError("Não foi possível carregar as recompensas.");
        setRecompensas([]);
        setPontosAtuais(0);
      } finally {
        if (ativo) setLoading(false);
      }
    }

    carregarDados();

    return () => {
      ativo = false;
    };
  }, [reloadKey]);

  const recarregar = () => setReloadKey((valor) => valor + 1);

  const carregarAposErroOuSucesso = async () => {
    const [usuario, lista] = await Promise.all([
      buscarUsuarioAtual(),
      listarRecompensas(),
    ]);

    setDoadorId(usuario?.id ? String(usuario.id) : "");
    setPontosAtuais(normalizarNumero(usuario?.pontuacao));
    setRecompensas(Array.isArray(lista) ? lista.map(normalizarRecompensa) : []);
  };

  async function resgatar(recompensa) {
    if (!doadorId || !recompensa?.id || resgatandoRef.current) return false;

    resgatandoRef.current = true;
    setResgatandoId(String(recompensa.id));

    try {
      await resgatarRecompensa(recompensa.id, { doadorId });
      try {
        await carregarAposErroOuSucesso();
      } catch {
        setError("Não foi possível atualizar os dados após o resgate.");
      }
      toast.success("Recompensa resgatada! Retire com a associação.");
      return true;
    } catch {
      toast.error(
        "Não foi possível resgatar. Verifique seus pontos e o estoque e tente novamente."
      );
      try {
        await carregarAposErroOuSucesso();
      } catch {
        setError("Não foi possível atualizar os dados após o erro.");
      }
      return false;
    } finally {
      resgatandoRef.current = false;
      setResgatandoId("");
    }
  }

  const alternarFavorita = (id) => {
    setFavoritas((atuais) => {
      const novas = new Set(atuais);
      if (novas.has(String(id))) novas.delete(String(id));
      else novas.add(String(id));

      try {
        localStorage.setItem(FAVORITAS_CHAVE, JSON.stringify([...novas]));
      } catch {
        // Favoritos continuam disponíveis nesta sessão.
      }
      return novas;
    });
  };

  const contagens = useMemo(() => ({
    todas: recompensas.length,
    disponiveis: recompensas.filter(
      (item) =>
        item.disponivel &&
        item.quantidadeDisponivel > 0 &&
        pontosAtuais >= item.custoPontos
    ).length,
    favoritas: recompensas.filter((item) => favoritas.has(String(item.id))).length,
  }), [recompensas, pontosAtuais, favoritas]);

  const recompensasFiltradas = useMemo(() => {
    const termo = removerAcentos(busca.trim());

    return recompensas.filter((item) => {
      const passaFiltro =
        filtro === "todas" ||
        (filtro === "disponiveis" &&
          item.disponivel &&
          item.quantidadeDisponivel > 0 &&
          pontosAtuais >= item.custoPontos) ||
        (filtro === "favoritas" && favoritas.has(String(item.id)));

      const passaBusca =
        !termo || removerAcentos(item.nome).includes(termo);

      return passaFiltro && passaBusca;
    });
  }, [recompensas, busca, filtro, pontosAtuais, favoritas]);

  const proximaRecompensa = useMemo(
    () =>
      recompensas
        .filter(
          (item) =>
            item.disponivel &&
            item.quantidadeDisponivel > 0 &&
            pontosAtuais < item.custoPontos
        )
        .sort((a, b) => a.custoPontos - b.custoPontos)[0] || null,
    [recompensas, pontosAtuais]
  );

  const formatarNumero = (valor) => {
    const numero = normalizarNumero(valor);
    return new Intl.NumberFormat("pt-BR", {
      maximumFractionDigits: 2,
    }).format(numero);
  };

  return {
    pontosAtuais,
    recompensas,
    recompensasFiltradas,
    contagens,
    proximaRecompensa,
    busca,
    setBusca,
    filtro,
    setFiltro,
    loading,
    error,
    resgatandoId,
    favoritas,
    alternarFavorita,
    resgatar,
    recarregar,
    formatarNumero,
  };
}
