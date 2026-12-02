import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { listarAvaliacoes } from '../../feedback/services/avaliacaoService';

const STORAGE_NOTIFICACOES_KEY = 'ecoCicloNotificacoes';

export function normalizarPerfil(perfil) {
  const valor = String(perfil || 'DOADOR').trim().toUpperCase();
  if (valor === 'ADMINISTRADOR' || valor === 'ADMIN') return 'ADMINISTRADOR';
  if (valor === 'COLETOR') return 'COLETOR';
  return 'DOADOR';
}

export function mapearTipoPerfil(perfil) {
  const codigo = normalizarPerfil(perfil);
  if (codigo === 'ADMINISTRADOR') return 'Administrador';
  if (codigo === 'COLETOR') return 'Coletor';
  return 'Doador';
}

export function gerarIniciais(nome) {
  const partes = String(nome || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 0) return 'US';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();

  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export function formatarTelefoneExibicao(valor) {
  const digitos = String(valor || '').replace(/\D/g, '').slice(0, 11);
  if (!digitos) return 'Não informado';
  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }
  if (digitos.length === 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return String(valor).trim();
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

export function formatarMembroDesde(dataBruta) {
  if (!dataBruta) return null;
  const data = new Date(dataBruta);
  if (Number.isNaN(data.getTime())) return null;

  const mes = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(data);
  const mesCapitalizado = mes.charAt(0).toUpperCase() + mes.slice(1);
  return `${mesCapitalizado} de ${data.getFullYear()}`;
}

export function normalizarAssociacao(associacao) {
  if (!associacao) return null;

  if (typeof associacao === 'string') {
    return {
      id: '',
      nome: associacao,
      cnpj: '',
    };
  }

  return {
    id: associacao.id || '',
    nome: associacao.nome || associacao.razaoSocial || 'Associação não informada',
    cnpj: associacao.cnpj || '',
  };
}

function lerPreferenciaNotificacoes() {
  try {
    const salvo = localStorage.getItem(STORAGE_NOTIFICACOES_KEY);
    if (salvo === null) return true;
    return salvo === 'true';
  } catch {
    return true;
  }
}

function montarUsuarioNormalizado(dados, extras = {}) {
  const base = dados || {};
  const perfilCodigo = normalizarPerfil(base.perfil);
  const tipoUsuario = mapearTipoPerfil(perfilCodigo);

  return {
    id: base.id ?? null,
    nome: base.nome || 'Usuário',
    email: base.email || '',
    telefone: base.telefone || '',
    telefoneFormatado: formatarTelefoneExibicao(base.telefone),
    cpf: base.cpf || '',
    perfil: perfilCodigo,
    tipoUsuario,
    avatar: base.avatar || base.avatarUrl || null,
    pontos: perfilCodigo === 'DOADOR' ? extrairPontos(base) : 0,
    avaliacao: extras.avaliacao ?? Number(base.avaliacao || 0),
    totalAvaliacoes: extras.totalAvaliacoes ?? Number(base.totalAvaliacoes || 0),
    coletas: extras.coletas ?? Number(base.coletas || 0),
    ultimaAvaliacao: extras.ultimaAvaliacao ?? base.ultimaAvaliacao ?? null,
    associacao: normalizarAssociacao(
      base.associacao || base.associacaoDto || base.coletor?.associacao
    ),
    membroDesde: formatarMembroDesde(
      base.dataCriacao || base.createdAt || base.criadoEm
    ),
  };
}

async function contarColetasConcluidas(coletorId) {
  const rotas = [
    `/api/agendamentos/coletor/${coletorId}`,
    `/api/agendamentos?coletorId=${coletorId}`,
  ];

  for (const rota of rotas) {
    try {
      const response = await api.get(rota);
      const dados = Array.isArray(response.data) ? response.data : [];
      return dados.filter(
        (item) =>
          String(item?.coletorId ?? item?.coletor?.id ?? '') === String(coletorId) &&
          String(item?.status || '').toUpperCase() === 'CONCLUIDO'
      ).length;
    } catch {
      // Tenta a rota seguinte caso a anterior não esteja disponível.
    }
  }

  try {
    const response = await api.get('/api/agendamentos');
    const dados = Array.isArray(response.data) ? response.data : [];
    return dados.filter(
      (item) =>
        String(item?.coletorId ?? item?.coletor?.id ?? '') === String(coletorId) &&
        String(item?.status || '').toUpperCase() === 'CONCLUIDO'
    ).length;
  } catch {
    return null;
  }
}

const CONFIGURACOES_COLETOR = [
  { id: 'meus-enderecos', label: 'Gerenciar endereços', icon: 'map', action: 'onMeusEnderecos' },
  { id: 'novo-endereco', label: 'Adicionar novo endereço', icon: 'plus', action: 'onNovoEndereco' },
  { id: 'minhas-coletas', label: 'Minhas coletas', icon: 'box', action: 'onMinhasColetas' },
  { id: 'minhas-avaliacoes', label: 'Minhas avaliações', icon: 'star', action: 'onMinhasAvaliacoes' },
];

const CONFIGURACOES_ADMIN = [
  { id: 'gerenciar-recompensas', label: 'Gerenciar Recompensas', icon: 'star', action: 'onGerenciarRecompensas' },
  { id: 'gerenciar-associacoes', label: 'Gerenciar Associações', icon: 'users', action: 'onGerenciarAssociacoes' },
];

const CONFIGURACOES_DOADOR = [
  { id: 'meus-enderecos', label: 'Gerenciar endereços', icon: 'map', action: 'onMeusEnderecos' },
  { id: 'novo-endereco', label: 'Adicionar novo endereço', icon: 'plus', action: 'onNovoEndereco' },
];

export function useProfilePage() {
  const { user } = useAuth();

  const [usuario, setUsuario] = useState(() => montarUsuarioNormalizado(user));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notificacoesAtivas, setNotificacoesAtivas] = useState(lerPreferenciaNotificacoes);
  const [reloadTick, setReloadTick] = useState(0);
  // Compatibilidade temporária com ProfilePage.jsx legado até a execução da TASK 02.
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  const recarregar = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  const alternarNotificacoes = useCallback(() => {
    setNotificacoesAtivas((prev) => {
      const proximo = !prev;
      try {
        localStorage.setItem(STORAGE_NOTIFICACOES_KEY, String(proximo));
      } catch {
        // Ignora indisponibilidade de storage em ambientes restritos.
      }
      return proximo;
    });
  }, []);

  useEffect(() => {
    if (user) {
      setUsuario((prev) => ({
        ...prev,
        ...montarUsuarioNormalizado(user),
      }));
    }
  }, [user]);

  useEffect(() => {
    let ativo = true;

    async function carregarPerfil() {
      setLoading(true);
      setError(null);

      try {
        const respostaMe = await api.get('/api/usuarios/me').catch(() => null);
        if (!ativo) return;

        const dadosBase = respostaMe?.data || user || null;
        if (!dadosBase) {
          setError('Não foi possível carregar os dados do perfil.');
          return;
        }

        const perfilCodigo = normalizarPerfil(dadosBase.perfil);

        if (perfilCodigo === 'COLETOR' && dadosBase.id) {
          const [avaliacoes, totalColetas] = await Promise.all([
            listarAvaliacoes().catch(() => []),
            contarColetasConcluidas(dadosBase.id),
          ]);
          if (!ativo) return;

          const filtradas = (Array.isArray(avaliacoes) ? avaliacoes : []).filter(
            (avaliacao) =>
              String(avaliacao?.coletorId ?? avaliacao?.agendamento?.coletorId ?? '') ===
              String(dadosBase.id)
          );

          const totalAvaliacoes = filtradas.length;
          const media =
            totalAvaliacoes > 0
              ? filtradas.reduce((acc, item) => acc + Number(item.nota || 0), 0) / totalAvaliacoes
              : 0;

          const maisRecente =
            filtradas
              .slice()
              .sort((a, b) => new Date(b.data || 0) - new Date(a.data || 0))[0] || null;

          setUsuario(
            montarUsuarioNormalizado(dadosBase, {
              avaliacao: Number(media.toFixed(1)),
              totalAvaliacoes,
              coletas: totalColetas ?? Number(dadosBase.coletas || 0),
              ultimaAvaliacao: maisRecente
                ? {
                    comentario: maisRecente.comentario || '',
                    nota: Number(maisRecente.nota || 0),
                    data: maisRecente.data || '',
                  }
                : null,
            })
          );
          return;
        }

        setUsuario(montarUsuarioNormalizado(dadosBase));
      } catch {
        if (ativo && !user) {
          setError('Não foi possível carregar os dados do perfil.');
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarPerfil();

    return () => {
      ativo = false;
    };
  }, [user, reloadTick]);

  const perfilCodigo = usuario.perfil;
  const tipoUsuario = usuario.tipoUsuario;
  const iniciais = gerarIniciais(usuario.nome);

  const configuracoes =
    perfilCodigo === 'ADMINISTRADOR'
      ? CONFIGURACOES_ADMIN
      : perfilCodigo === 'COLETOR'
        ? CONFIGURACOES_COLETOR
        : CONFIGURACOES_DOADOR;

  return {
    usuario,
    setUsuario,
    iniciais,
    perfilCodigo,
    tipoUsuario,
    loading,
    error,
    notificacoesAtivas,
    alternarNotificacoes,
    recarregar,
    isDesktop,
    setIsDesktop,
    configuracoes,
  };
}
