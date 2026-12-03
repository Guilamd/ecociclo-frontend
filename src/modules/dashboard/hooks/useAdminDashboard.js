import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import {
  listarAssociacoes,
  listarColetores,
} from '../../associacao/services/associacaoService';
import {
  confirmarRetiradaRecompensa,
  listarRecompensas,
  listarResgatesPendentes,
} from '../../rewards/services/recompensaService';

export const LIMITE_RETIRADAS_DASHBOARD = 5;

export function extrairPrimeiroNomeAdmin(nomeCompleto) {
  const limpo = String(nomeCompleto ?? '').trim();
  if (!limpo) return 'Administrador';
  return limpo.split(/\s+/)[0];
}

export function formatarDataCurta(valor) {
  if (!valor) return '—';
  const texto = String(valor).trim();

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) {
    return texto;
  }

  const matchISO = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto);
  if (matchISO) {
    const [, ano, mes, dia] = matchISO;
    return `${dia}/${mes}/${ano}`;
  }

  const data = new Date(texto);
  if (Number.isNaN(data.getTime())) return '—';

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(data);
}

export function obterTimestampData(valor) {
  if (!valor) return Number.POSITIVE_INFINITY;
  const texto = String(valor).trim();

  const matchBR = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (matchBR) {
    const [, dia, mes, ano] = matchBR;
    return new Date(Number(ano), Number(mes) - 1, Number(dia)).getTime();
  }

  const matchISO = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (matchISO) {
    const [, ano, mes, dia] = matchISO;
    return new Date(Number(ano), Number(mes) - 1, Number(dia)).getTime();
  }

  const ts = new Date(texto).getTime();
  return Number.isNaN(ts) ? Number.POSITIVE_INFINITY : ts;
}

export function ehResgatePendente(resgate) {
  if (!resgate?.status) return true;
  return String(resgate.status).toUpperCase() === 'PENDENTE';
}

export function normalizarResgatePendente(resgate, index = 0) {
  const dataOriginal =
    resgate?.data ?? resgate?.dataResgate ?? resgate?.createdAt ?? '';

  return {
    id: resgate?.id ?? resgate?.resgateId ?? `resgate-${index}`,
    recompensaNome:
      resgate?.recompensaNome ?? resgate?.recompensa?.nome ?? 'Recompensa',
    doadorNome:
      resgate?.doadorNome ??
      resgate?.doador?.nome ??
      resgate?.usuarioNome ??
      'Doador não informado',
    dataOriginal,
    dataFormatada: formatarDataCurta(dataOriginal),
    pontosGastos: Number(resgate?.pontosGastos ?? 0),
    status: String(resgate?.status ?? 'PENDENTE').toUpperCase(),
  };
}

export function ordenarResgatesPendentes(lista) {
  if (!Array.isArray(lista)) return [];
  return [...lista].sort(
    (a, b) =>
      obterTimestampData(a.dataOriginal) - obterTimestampData(b.dataOriginal)
  );
}

export function useAdminDashboard() {
  const { user } = useAuth();
  const [totalAssociacoes, setTotalAssociacoes] = useState(0);
  const [totalColetores, setTotalColetores] = useState(0);
  const [totalRecompensas, setTotalRecompensas] = useState(0);
  const [retiradasPendentes, setRetiradasPendentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [paraConfirmar, setParaConfirmar] = useState(null);
  const [confirmandoId, setConfirmandoId] = useState(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setLoading(true);
      setError('');

      const [resAssociacoes, resColetores, resRecompensas, resPendentes] =
        await Promise.allSettled([
          listarAssociacoes(),
          listarColetores(),
          listarRecompensas(),
          listarResgatesPendentes(),
        ]);

      if (!ativo) return;

      const resultados = [
        resAssociacoes,
        resColetores,
        resRecompensas,
        resPendentes,
      ];
      const falhas = resultados.filter((r) => r.status === 'rejected');

      setTotalAssociacoes(
        resAssociacoes.status === 'fulfilled' &&
          Array.isArray(resAssociacoes.value)
          ? resAssociacoes.value.length
          : 0
      );

      setTotalColetores(
        resColetores.status === 'fulfilled' && Array.isArray(resColetores.value)
          ? resColetores.value.length
          : 0
      );

      setTotalRecompensas(
        resRecompensas.status === 'fulfilled' &&
          Array.isArray(resRecompensas.value)
          ? resRecompensas.value.length
          : 0
      );

      if (
        resPendentes.status === 'fulfilled' &&
        Array.isArray(resPendentes.value)
      ) {
        const normalizados = resPendentes.value
          .filter(ehResgatePendente)
          .map((item, idx) => normalizarResgatePendente(item, idx));
        setRetiradasPendentes(ordenarResgatesPendentes(normalizados));
      } else {
        setRetiradasPendentes([]);
      }

      if (falhas.length === resultados.length) {
        const primeiroErro = falhas[0]?.reason;
        const mensagem =
          primeiroErro?.response?.data?.message ||
          primeiroErro?.response?.data?.error ||
          'Não foi possível carregar os dados do painel administrativo.';
        setError(mensagem);
      } else if (falhas.length > 0) {
        setError(
          'Alguns dados do painel não puderam ser carregados. Tente atualizar novamente.'
        );
      }

      setLoading(false);
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [reloadKey]);

  const primeiroNome = useMemo(
    () => extrairPrimeiroNomeAdmin(user?.nome),
    [user?.nome]
  );

  const totalRetiradasPendentes = retiradasPendentes.length;

  const retiradasVisiveis = useMemo(
    () => retiradasPendentes.slice(0, LIMITE_RETIRADAS_DASHBOARD),
    [retiradasPendentes]
  );

  const solicitarConfirmacao = useCallback((resgate) => {
    setParaConfirmar(resgate);
  }, []);

  const cancelarConfirmacao = useCallback(() => {
    setParaConfirmar((atual) => (confirmandoId ? atual : null));
  }, [confirmandoId]);

  const confirmarRetirada = useCallback(async () => {
    if (!paraConfirmar?.id || confirmandoId) return false;

    const alvo = paraConfirmar;
    setConfirmandoId(alvo.id);

    try {
      await confirmarRetiradaRecompensa(alvo.id);
      setRetiradasPendentes((atual) =>
        atual.filter((item) => String(item.id) !== String(alvo.id))
      );
      setParaConfirmar(null);
      toast.success('Retirada confirmada com sucesso!');
      return true;
    } catch (err) {
      const mensagemErro =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        'Não foi possível confirmar a retirada.';
      toast.error(mensagemErro);
      return false;
    } finally {
      setConfirmandoId(null);
    }
  }, [paraConfirmar, confirmandoId]);

  const recarregar = useCallback(() => {
    setReloadKey((valor) => valor + 1);
  }, []);

  return {
    primeiroNome,
    totalAssociacoes,
    totalColetores,
    totalRecompensas,
    totalRetiradasPendentes,
    retiradasPendentes,
    retiradasVisiveis,
    loading,
    error,
    paraConfirmar,
    confirmandoId,
    solicitarConfirmacao,
    cancelarConfirmacao,
    confirmarRetirada,
    recarregar,
  };
}
