import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';

export function extrairPrimeiroNome(nomeCompleto) {
  const limpo = String(nomeCompleto ?? '').trim();
  if (!limpo) return 'Doador';
  return limpo.split(/\s+/)[0];
}

export function extrairPontos(usuario) {
  const candidatos = [
    usuario?.pontuacao,
    usuario?.pontos,
    usuario?.saldoPontos,
    usuario?.pontosAcumulados,
    usuario?.totalPontos,
    usuario?.coletasPontos,
  ];

  const encontrado = candidatos.find(
    (valor) => valor !== undefined && valor !== null && valor !== ''
  );
  const numero = Number(encontrado);
  return Number.isFinite(numero) && numero >= 0 ? numero : 0;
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

export function obterTimestampAgendamento(agendamento) {
  const bruto = agendamento?.dataColeta ?? agendamento?.data ?? agendamento?.createdAt;
  if (!bruto) return 0;
  const texto = String(bruto).trim();

  const matchBR = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (matchBR) {
    const [, dia, mes, ano] = matchBR;
    return new Date(Number(ano), Number(mes) - 1, Number(dia)).getTime();
  }

  const ts = new Date(texto).getTime();
  return Number.isNaN(ts) ? 0 : ts;
}

export function normalizarColetaRecente(agendamento, index = 0) {
  const doacao = agendamento?.doacao || {};
  const status = String(agendamento?.status || 'PENDENTE').toUpperCase();
  const material =
    doacao?.nome ||
    agendamento?.material ||
    agendamento?.tipoMaterial ||
    'Material reciclável';

  const pontosBrutos =
    agendamento?.pontosGerados ??
    agendamento?.pontos ??
    doacao?.pontos ??
    null;
  const pontosNumero =
    pontosBrutos !== null && pontosBrutos !== undefined && pontosBrutos !== ''
      ? Number(pontosBrutos)
      : null;

  const temPontosPositivos =
    Number.isFinite(pontosNumero) && pontosNumero > 0 && status !== 'CANCELADO';

  return {
    id: agendamento?.id ?? `coleta-${index}`,
    material,
    dataColeta: agendamento?.dataColeta ?? agendamento?.data ?? null,
    dataFormatada: formatarDataCurta(agendamento?.dataColeta ?? agendamento?.data),
    pontosGerados: temPontosPositivos ? pontosNumero : null,
    pontosTexto: temPontosPositivos ? `+${pontosNumero}` : '—',
    status,
    timestamp: obterTimestampAgendamento(agendamento),
  };
}

function filtrarAgendamentosDoDoador(lista, userId) {
  if (!Array.isArray(lista)) return [];
  if (!userId) return lista;

  const algumTemDoadorId = lista.some(
    (item) => item?.doadorId !== undefined || item?.doador?.id !== undefined
  );

  if (!algumTemDoadorId) {
    return lista;
  }

  return lista.filter(
    (item) => String(item?.doadorId ?? item?.doador?.id) === String(userId)
  );
}

export function useDashboard() {
  const { user, refreshUser } = useAuth();
  const [usuarioPerfil, setUsuarioPerfil] = useState(null);
  const [coletas, setColetas] = useState([]);
  const [pontosAtuais, setPontosAtuais] = useState(() => extrairPontos(user));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!user?.id) {
        if (!ativo) return;
        setUsuarioPerfil(user ?? null);
        setColetas([]);
        setPontosAtuais(extrairPontos(user));
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const [respostaUsuario, respostaAgendamentos] = await Promise.all([
          api.get('/api/usuarios/me').catch(() => null),
          api.get('/api/agendamentos'),
        ]);

        const usuarioAtual = respostaUsuario?.data || user || {};
        const pontos = extrairPontos(usuarioAtual);
        const agendamentosDoDoador = filtrarAgendamentosDoDoador(
          respostaAgendamentos?.data,
          user.id
        );
        const normalizadosOrdenados = agendamentosDoDoador
          .map((item, idx) => normalizarColetaRecente(item, idx))
          .sort((a, b) => b.timestamp - a.timestamp);

        if (!ativo) return;

        setUsuarioPerfil(usuarioAtual);
        setPontosAtuais(pontos);
        setColetas(normalizadosOrdenados);
      } catch (err) {
        if (!ativo) return;

        const mensagem =
          err.response?.data?.message ||
          err.response?.data?.error ||
          'Não foi possível carregar o painel.';
        setError(mensagem);
        setColetas([]);
        setPontosAtuais(extrairPontos(user));
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [reloadKey, user]);

  const concluidas = useMemo(
    () => coletas.filter((item) => item.status === 'CONCLUIDO').length,
    [coletas]
  );

  const emAndamento = useMemo(
    () =>
      coletas.filter(
        (item) => item.status === 'PENDENTE' || item.status === 'CONFIRMADO'
      ).length,
    [coletas]
  );

  const stats = useMemo(
    () => [
      {
        id: 'pontos',
        key: 'pontos',
        label: 'Pontos',
        value: String(pontosAtuais),
        tone: 'purple',
      },
      {
        id: 'concluidas',
        key: 'concluidas',
        label: 'Concluídas',
        value: String(concluidas),
        tone: 'green',
      },
      {
        id: 'em-andamento',
        key: 'emAndamento',
        label: 'Em andamento',
        value: String(emAndamento),
        tone: 'yellow',
      },
    ],
    [pontosAtuais, concluidas, emAndamento]
  );

  const coletasRecentes = useMemo(() => coletas.slice(0, 5), [coletas]);

  const primeiroNome = useMemo(
    () => extrairPrimeiroNome(usuarioPerfil?.nome || user?.nome),
    [usuarioPerfil?.nome, user?.nome]
  );

  const recarregar = useCallback(() => {
    refreshUser?.();
    setReloadKey((valor) => valor + 1);
  }, [refreshUser]);

  return {
    primeiroNome,
    saudacao: primeiroNome,
    pontos: pontosAtuais,
    pontosAtuais,
    concluidas,
    emAndamento,
    stats,
    coletasRecentes,
    doacoesRecentes: coletasRecentes,
    totalColetas: coletas.length,
    loading,
    error,
    recarregar,
  };
}
