import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import { gerarIniciais, normalizarPerfil } from './useProfilePage';

export function formatarTelefone(valor = '') {
  const digitos = String(valor || '').replace(/\D/g, '').slice(0, 11);
  if (digitos.length === 0) return '';
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7, 11)}`;
}

export function formatarCpf(valor = '') {
  const digitos = String(valor || '').replace(/\D/g, '').slice(0, 11);
  if (!digitos) return 'Não informado';
  if (digitos.length !== 11) return String(valor).trim();
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9, 11)}`;
}

export function extrairPrimeiroNome(nomeCompleto = '') {
  const limpo = String(nomeCompleto || '').trim();
  if (!limpo) return 'usuário';
  return limpo.split(/\s+/)[0];
}

export function possuiColetasPendentes(agendamentos, userId, perfil) {
  const perfilCodigo = normalizarPerfil(perfil);
  if (perfilCodigo === 'ADMINISTRADOR') return false;
  if (!Array.isArray(agendamentos) || agendamentos.length === 0) return false;

  const statusAtivos = new Set(['PENDENTE', 'CONFIRMADO']);

  if (perfilCodigo === 'COLETOR') {
    return agendamentos.some((item) => {
      const status = String(item?.status || '').toUpperCase();
      const donoMatch = String(item?.coletorId ?? item?.coletor?.id ?? '') === String(userId);
      return donoMatch && statusAtivos.has(status);
    });
  }

  const algumTemDoadorId = agendamentos.some(
    (item) => item?.doadorId !== undefined || item?.doador?.id !== undefined
  );

  return agendamentos.some((item) => {
    const status = String(item?.status || '').toUpperCase();
    if (!statusAtivos.has(status)) return false;
    if (!algumTemDoadorId) return true;
    return String(item?.doadorId ?? item?.doador?.id ?? '') === String(userId);
  });
}

export function traduzirErroPerfil(err, fallback = 'Não foi possível salvar as alterações.') {
  const status = err?.response?.status;
  const data = err?.response?.data;
  const textoBruto = [
    typeof data === 'string' ? data : '',
    data?.message,
    data?.mensagem,
    data?.error,
    data?.erro,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    status === 409 ||
    (textoBruto.includes('telefone') &&
      (textoBruto.includes('duplic') ||
        textoBruto.includes('uso') ||
        textoBruto.includes('cadastr') ||
        textoBruto.includes('exist')))
  ) {
    return {
      campo: 'telefone',
      mensagem: 'Este telefone já está em uso por outra conta.',
    };
  }

  return {
    campo: null,
    mensagem: fallback,
  };
}

async function buscarAgendamentosParaExclusao(userId, perfilCodigo) {
  if (perfilCodigo === 'COLETOR') {
    const rotas = [
      `/api/agendamentos/coletor/${userId}`,
      `/api/agendamentos?coletorId=${userId}`,
      '/api/agendamentos',
    ];
    for (const rota of rotas) {
      try {
        const res = await api.get(rota);
        if (Array.isArray(res.data)) return res.data;
      } catch {
        // Tenta a próxima rota.
      }
    }
    return [];
  }

  try {
    const res = await api.get('/api/agendamentos');
    return Array.isArray(res.data) ? res.data : [];
  } catch {
    return [];
  }
}

export function useEditarPerfil() {
  const navigate = useNavigate();
  const { user, refreshUser, logout } = useAuth();

  const [id, setId] = useState(user?.id ?? null);
  const [nome, setNome] = useState(user?.nome || '');
  const [email, setEmail] = useState(user?.email || '');
  const [cpf, setCpf] = useState(() => formatarCpf(user?.cpf));
  const [telefone, setTelefone] = useState(() => formatarTelefone(user?.telefone));
  const [avatar, setAvatar] = useState(user?.avatar || user?.avatarUrl || null);
  const [perfil, setPerfil] = useState(() => normalizarPerfil(user?.perfil));

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [verificandoExclusao, setVerificandoExclusao] = useState(false);
  const [modalConfirmarExclusao, setModalConfirmarExclusao] = useState(false);
  const [modalBloqueioExclusao, setModalBloqueioExclusao] = useState(false);
  const [excluindoConta, setExcluindoConta] = useState(false);

  const aplicarDadosUsuario = useCallback((dados) => {
    if (!dados) return;
    setId(dados.id ?? null);
    setNome(dados.nome || '');
    setEmail(dados.email || '');
    setCpf(formatarCpf(dados.cpf));
    setTelefone(dados.telefone ? formatarTelefone(dados.telefone) : '');
    setAvatar(dados.avatar || dados.avatarUrl || null);
    setPerfil(normalizarPerfil(dados.perfil));
  }, []);

  const carregarUsuario = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/api/usuarios/me');
      aplicarDadosUsuario(data);
    } catch {
      if (user) {
        aplicarDadosUsuario(user);
      } else {
        setError('Não foi possível carregar os dados do perfil.');
      }
    } finally {
      setLoading(false);
    }
  }, [aplicarDadosUsuario, user]);

  useEffect(() => {
    carregarUsuario();
  }, [carregarUsuario]);

  function handleNomeChange(valor) {
    setNome(valor);
    setFieldErrors((prev) => (prev.nome ? { ...prev, nome: null } : prev));
  }

  function handleTelefoneChange(valor) {
    setTelefone(formatarTelefone(valor));
    setFieldErrors((prev) => (prev.telefone ? { ...prev, telefone: null } : prev));
  }

  function handleAvatarChange() {
    toast('Upload de foto disponível em breve.');
  }

  function voltar() {
    navigate('/perfil');
  }

  function validarFormulario() {
    const erros = {};
    if (String(nome || '').trim().length < 2) {
      erros.nome = 'Informe seu nome completo (mínimo 2 caracteres).';
    }

    const digitosTelefone = String(telefone || '').replace(/\D/g, '');
    if (digitosTelefone.length < 10 || digitosTelefone.length > 11) {
      erros.telefone = 'Informe um telefone válido com DDD.';
    }

    setFieldErrors(erros);
    return Object.keys(erros).length === 0;
  }

  async function handleSave(event) {
    if (event) event.preventDefault();
    setError(null);

    if (!validarFormulario()) {
      return;
    }

    if (!id) {
      setError('Usuário não identificado. Recarregue a página.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        nome: nome.trim(),
        telefone: telefone.replace(/\D/g, ''),
      };
      const { data } = await api.put(`/api/usuarios/${id}`, payload);

      if (data) {
        aplicarDadosUsuario(data);
      }

      if (refreshUser) {
        await refreshUser();
      }

      toast.success('Perfil atualizado com sucesso!');
      navigate('/perfil');
    } catch (err) {
      const traduzido = traduzirErroPerfil(err);
      if (traduzido.campo) {
        setFieldErrors((prev) => ({ ...prev, [traduzido.campo]: traduzido.mensagem }));
      } else {
        setError(traduzido.mensagem);
      }
      toast.error(traduzido.mensagem);
    } finally {
      setSaving(false);
    }
  }

  async function iniciarExclusaoConta() {
    if (!id) {
      setError('Usuário não identificado. Recarregue a página.');
      return;
    }

    if (perfil === 'ADMINISTRADOR') {
      setModalConfirmarExclusao(true);
      return;
    }

    setVerificandoExclusao(true);
    try {
      const agendamentos = await buscarAgendamentosParaExclusao(id, perfil);
      if (possuiColetasPendentes(agendamentos, id, perfil)) {
        setModalBloqueioExclusao(true);
      } else {
        setModalConfirmarExclusao(true);
      }
    } finally {
      setVerificandoExclusao(false);
    }
  }

  async function confirmarExclusaoConta() {
    if (!id) return;

    setExcluindoConta(true);
    try {
      await api.delete(`/api/usuarios/${id}`);
      setModalConfirmarExclusao(false);
      toast.success('Conta excluída com sucesso.');
      if (logout) {
        logout();
      }
      navigate('/login', { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      if (status === 400 || status === 409) {
        setModalConfirmarExclusao(false);
        setModalBloqueioExclusao(true);
      } else {
        toast.error('Não foi possível excluir a conta no momento. Tente novamente.');
      }
    } finally {
      setExcluindoConta(false);
    }
  }

  function fecharModaisExclusao() {
    if (excluindoConta) return;
    setModalConfirmarExclusao(false);
    setModalBloqueioExclusao(false);
  }

  return {
    id,
    nome,
    setNome: handleNomeChange,
    primeiroNome: extrairPrimeiroNome(nome),
    iniciais: gerarIniciais(nome),
    email,
    cpf,
    telefone,
    setTelefone: handleTelefoneChange,
    avatar,
    setAvatar,
    perfil,
    loading,
    saving,
    error,
    successMessage: null,
    fieldErrors,
    verificandoExclusao,
    modalConfirmarExclusao,
    modalBloqueioExclusao,
    excluindoConta,
    handleAvatarChange,
    handleSave,
    voltar,
    iniciarExclusaoConta,
    confirmarExclusaoConta,
    fecharModaisExclusao,
  };
}
