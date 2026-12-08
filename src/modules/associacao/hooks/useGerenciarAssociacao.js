import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ENDERECO_VAZIO, validarEndereco } from '../../../shared/components/EnderecoForm/validarEndereco';
import {
  atribuirColetorAssociacao,
  atualizarAssociacao,
  buscarAssociacaoPorId,
  criarAssociacao,
  deletarAssociacao,
  listarAssociacoes,
  listarColetores,
  listarMembrosDaAssociacao,
} from '../services/associacaoService';

const ITENS_POR_PAGINA = 8;

const FORM_VAZIO = {
  nome: '',
  cnpj: '',
  endereco: { ...ENDERECO_VAZIO },
};

export const apenasDigitos = (valor) => String(valor ?? '').replace(/\D/g, '');

export function mascaraCnpj(valor) {
  const digitos = apenasDigitos(valor).slice(0, 14);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 5) return `${digitos.slice(0, 2)}.${digitos.slice(2)}`;
  if (digitos.length <= 8) return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5)}`;
  if (digitos.length <= 12) {
    return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8)}`;
  }
  return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8, 12)}-${digitos.slice(12)}`;
}

export function formatarCnpjExibicao(valor) {
  const formatado = mascaraCnpj(valor);
  return formatado || 'Não informado';
}

export function mascaraCep(valor) {
  const digitos = apenasDigitos(valor).slice(0, 8);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}

export function isAssociacaoAtiva(associacao) {
  if (typeof associacao?.ativa === 'boolean') return associacao.ativa;
  return Number(associacao?.totalColetores ?? 0) > 0;
}

export function extrairLogradouroENumero(endereco = {}) {
  const logradouroBruto = String(endereco?.logradouro ?? '').trim();
  const numeroExplicito = String(endereco?.numero ?? '').trim();

  if (numeroExplicito) {
    return { logradouro: logradouroBruto, numero: numeroExplicito };
  }

  const match = logradouroBruto.match(/^(.*?),\s*(\d+[A-Za-z0-9/-]*|S\/N)$/i);
  if (match) {
    return {
      logradouro: match[1].trim(),
      numero: match[2].trim(),
    };
  }

  return { logradouro: logradouroBruto, numero: '' };
}

export function montarLogradouroComNumero(logradouro, numero) {
  const rua = String(logradouro ?? '').trim();
  const num = String(numero ?? '').trim();
  if (!num) return rua;
  if (!rua) return num;
  if (new RegExp(`,\\s*${num.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i').test(rua)) {
    return rua;
  }
  return `${rua}, ${num}`;
}

export function formatarCidadeUf(endereco = {}) {
  const cidade = String(endereco?.cidade ?? '').trim();
  const estado = String(endereco?.estado ?? '').trim().toUpperCase();
  if (cidade && estado) return `${cidade}/${estado}`;
  return cidade || estado || 'Cidade não informada';
}

export function formatarEnderecoTabela(endereco = {}) {
  if (!endereco) return 'Endereço não informado';
  const partesPrincipais = [endereco.logradouro, endereco.bairro].filter(Boolean).join(', ');
  const cidadeUf = formatarCidadeUf(endereco);
  if (partesPrincipais && cidadeUf !== 'Cidade não informada') {
    return `${partesPrincipais} — ${cidadeUf}`;
  }
  return partesPrincipais || cidadeUf;
}

export function formatarEnderecoCompleto(endereco = {}) {
  if (!endereco) return 'Endereço não informado';
  const { logradouro, numero } = extrairLogradouroENumero(endereco);
  const logradouroComNumero = montarLogradouroComNumero(logradouro, numero);
  const primeiraParte = [logradouroComNumero, endereco.bairro].filter(Boolean).join(', ');
  const cidadeEstado = [endereco.cidade, endereco.estado?.toUpperCase()].filter(Boolean).join(' - ');
  const cepFormatado = mascaraCep(endereco.cep);
  const partes = [primeiraParte, cidadeEstado, cepFormatado].filter(Boolean);
  return partes.length > 0 ? partes.join(' · ') : 'Endereço não informado';
}

export function traduzirErroAssociacao(error) {
  const status = error?.response?.status;
  const mensagemApi =
    error?.response?.data?.message ||
    error?.response?.data?.mensagem ||
    error?.response?.data?.error;

  if (status === 401 || status === 403) {
    return 'Você não tem permissão para gerenciar associações.';
  }
  if (status === 404) {
    return 'Associação não encontrada.';
  }
  if (status === 409) {
    return mensagemApi && !/exception|sql|constraint/i.test(mensagemApi)
      ? mensagemApi
      : 'Já existe uma associação cadastrada com este CNPJ.';
  }
  if (status === 400 && mensagemApi && !/exception|sql|constraint|trace/i.test(mensagemApi)) {
    return mensagemApi;
  }
  if (!error?.response) {
    return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
  }
  return 'Não foi possível concluir a operação. Tente novamente.';
}

const normalizarEndereco = (endereco = {}) => {
  const { logradouro, numero } = extrairLogradouroENumero(endereco);
  return {
    id: endereco?.id ?? '',
    logradouro,
    numero,
    bairro: String(endereco?.bairro ?? '').trim(),
    cidade: String(endereco?.cidade ?? '').trim(),
    estado: String(endereco?.estado ?? '').trim().toUpperCase(),
    cep: mascaraCep(endereco?.cep ?? ''),
  };
};

const normalizarAssociacao = (associacao = {}) => {
  const totalColetores = Number(associacao.totalColetores ?? 0);
  return {
    id: associacao.id,
    nome: String(associacao.nome ?? '').trim(),
    cnpj: mascaraCnpj(associacao.cnpj ?? ''),
    endereco: normalizarEndereco(associacao.endereco),
    totalColetores,
    ativa: isAssociacaoAtiva(associacao),
  };
};

const normalizarMembro = (membro = {}) => ({
  id: membro.id,
  nome: membro.nome || 'Coletor',
  email: membro.email || '',
  telefone: membro.telefone || '',
  associacao: membro.associacao
    ? {
        id: membro.associacao.id ?? '',
        nome: membro.associacao.nome ?? '',
      }
    : null,
});

export function useGerenciarAssociacao() {
  const [associacoes, setAssociacoes] = useState([]);
  const [coletores, setColetores] = useState([]);
  const [membros, setMembros] = useState([]);
  const [associacaoDetalhes, setAssociacaoDetalhes] = useState(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [detalhesAberto, setDetalhesAberto] = useState(false);
  const [form, setForm] = useState(FORM_VAZIO);
  const [erros, setErros] = useState({});
  const [editandoId, setEditandoId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [carregandoDetalhes, setCarregandoDetalhes] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [removendoId, setRemovendoId] = useState(null);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [atribuindo, setAtribuindo] = useState(false);
  const [coletorSelecionadoId, setColetorSelecionadoId] = useState('');
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [situacao, setSituacao] = useState('todas');
  const [pagina, setPagina] = useState(1);

  const carregarTudo = useCallback(async () => {
    setCarregando(true);
    setErro('');

    try {
      const [listaAssociacoes, listaColetores] = await Promise.all([
        listarAssociacoes(),
        listarColetores(),
      ]);

      setAssociacoes(listaAssociacoes.map(normalizarAssociacao));
      setColetores(listaColetores.map(normalizarMembro));
    } catch (error) {
      setErro(traduzirErroAssociacao(error));
      setAssociacoes([]);
      setColetores([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarTudo();
  }, [carregarTudo]);

  useEffect(() => {
    setPagina(1);
  }, [busca, situacao]);

  const carregarMembrosEAtualizarAtiva = useCallback(async (associacao) => {
    setCarregandoDetalhes(true);
    try {
      const [detalhesResult, membrosResult] = await Promise.allSettled([
        buscarAssociacaoPorId(associacao.id),
        listarMembrosDaAssociacao(associacao.id),
      ]);

      const membrosLista =
        membrosResult.status === 'fulfilled' ? membrosResult.value.map(normalizarMembro) : [];
      setMembros(membrosLista);

      if (detalhesResult.status === 'fulfilled' && detalhesResult.value) {
        setAssociacaoDetalhes(normalizarAssociacao(detalhesResult.value));
      } else {
        setAssociacaoDetalhes(associacao);
      }

      if (membrosResult.status === 'rejected') {
        toast.error(traduzirErroAssociacao(membrosResult.reason));
      }
    } finally {
      setCarregandoDetalhes(false);
    }
  }, []);

  const alterarCampo = (campo, valor) => {
    const proximoValor = campo === 'cnpj' ? mascaraCnpj(valor) : valor;
    setForm((prev) => ({ ...prev, [campo]: proximoValor }));
    setErros((prev) => {
      if (!prev[campo]) return prev;
      const copia = { ...prev };
      delete copia[campo];
      return copia;
    });
  };

  const alterarEndereco = (novoEndereco) => {
    setForm((prev) => ({ ...prev, endereco: novoEndereco }));
    setErros((prev) => {
      const campos = ['cep', 'logradouro', 'numero', 'bairro', 'cidade', 'estado'];
      let mudou = false;
      const copia = { ...prev };
      for (const campo of campos) {
        if (copia[campo] && novoEndereco[campo] !== form.endereco[campo]) {
          delete copia[campo];
          mudou = true;
        }
      }
      return mudou ? copia : prev;
    });
  };

  const validar = () => {
    const novosErros = {};

    if (!form.nome.trim()) {
      novosErros.nome = 'Informe o nome da associação.';
    }

    const cnpjDigitos = apenasDigitos(form.cnpj);
    if (!cnpjDigitos) {
      novosErros.cnpj = 'Informe o CNPJ.';
    } else if (cnpjDigitos.length !== 14) {
      novosErros.cnpj = 'CNPJ deve conter 14 dígitos.';
    }

    const errosEndereco = validarEndereco(form.endereco, { exigirNome: false });
    Object.assign(novosErros, errosEndereco);

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  const montarPayload = () => ({
    nome: form.nome.trim(),
    cnpj: mascaraCnpj(form.cnpj),
    endereco: {
      logradouro: montarLogradouroComNumero(form.endereco.logradouro, form.endereco.numero),
      bairro: form.endereco.bairro.trim(),
      cidade: form.endereco.cidade.trim(),
      estado: form.endereco.estado.trim().toUpperCase(),
      cep: mascaraCep(form.endereco.cep),
    },
  });

  const abrirModal = async (associacao = null) => {
    setErros({});
    setColetorSelecionadoId('');

    if (associacao) {
      setEditandoId(associacao.id);
      setForm({
        nome: associacao.nome || '',
        cnpj: mascaraCnpj(associacao.cnpj || ''),
        endereco: {
          ...ENDERECO_VAZIO,
          ...normalizarEndereco(associacao.endereco),
        },
      });
      setAssociacaoDetalhes(associacao);
      setMembros([]);
      setModalAberto(true);
      await carregarMembrosEAtualizarAtiva(associacao);
    } else {
      setEditandoId(null);
      setAssociacaoDetalhes(null);
      setMembros([]);
      setForm(FORM_VAZIO);
      setModalAberto(true);
    }
  };

  const fecharModal = () => {
    setModalAberto(false);
    setForm(FORM_VAZIO);
    setErros({});
    setEditandoId(null);
    setColetorSelecionadoId('');
  };

  const abrirDetalhes = async (associacao) => {
    setAssociacaoDetalhes(associacao);
    setMembros([]);
    setDetalhesAberto(true);
    await carregarMembrosEAtualizarAtiva(associacao);
  };

  const fecharDetalhes = () => {
    setDetalhesAberto(false);
    setAssociacaoDetalhes(null);
    setMembros([]);
  };

  const handleSalvar = async () => {
    if (!validar()) return;

    setSalvando(true);
    try {
      const payload = montarPayload();
      if (editandoId) {
        await atualizarAssociacao(editandoId, payload);
        toast.success('Associação atualizada com sucesso!');
      } else {
        await criarAssociacao(payload);
        toast.success('Associação cadastrada com sucesso!');
      }

      await carregarTudo();
      fecharModal();
    } catch (error) {
      toast.error(traduzirErroAssociacao(error));
    } finally {
      setSalvando(false);
    }
  };

  const handleAtribuirColetor = async () => {
    if (!editandoId || !coletorSelecionadoId) return;

    setAtribuindo(true);
    try {
      await atribuirColetorAssociacao(editandoId, coletorSelecionadoId);
      toast.success('Coletor vinculado à associação!');
      setColetorSelecionadoId('');

      const alvo = associacaoDetalhes || associacoes.find((item) => item.id === editandoId) || { id: editandoId };
      await Promise.all([carregarMembrosEAtualizarAtiva(alvo), carregarTudo()]);
    } catch (error) {
      toast.error(traduzirErroAssociacao(error));
    } finally {
      setAtribuindo(false);
    }
  };

  const solicitarExclusao = (associacao) => {
    setParaExcluir(associacao);
  };

  const cancelarExclusao = () => {
    if (removendoId) return;
    setParaExcluir(null);
  };

  const confirmarExclusao = async () => {
    if (!paraExcluir) return;

    const id = paraExcluir.id;
    setRemovendoId(id);

    try {
      await deletarAssociacao(id);
      setAssociacoes((prev) => prev.filter((item) => item.id !== id));
      if (associacaoDetalhes?.id === id) {
        fecharDetalhes();
      }
      setParaExcluir(null);
      toast.success('Associação excluída com sucesso!');
    } catch (error) {
      toast.error(traduzirErroAssociacao(error));
    } finally {
      setRemovendoId(null);
    }
  };

  const associacoesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const termoDigitos = apenasDigitos(busca);

    return associacoes.filter((item) => {
      if (situacao === 'ativas' && !item.ativa) return false;
      if (situacao === 'inativas' && item.ativa) return false;
      if (!termo) return true;

      const camposTexto = [
        item.nome,
        item.cnpj,
        item.endereco?.logradouro,
        item.endereco?.numero,
        item.endereco?.bairro,
        item.endereco?.cidade,
        item.endereco?.estado,
        item.endereco?.cep,
        formatarCidadeUf(item.endereco),
      ];

      const bateTexto = camposTexto.some((valor) =>
        String(valor ?? '').toLowerCase().includes(termo)
      );
      const bateDigitos =
        termoDigitos.length > 0 && apenasDigitos(item.cnpj).includes(termoDigitos);

      return bateTexto || bateDigitos;
    });
  }, [associacoes, busca, situacao]);

  const totalPaginas = Math.max(1, Math.ceil(associacoesFiltradas.length / ITENS_POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);

  const associacoesPaginadas = useMemo(() => {
    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
    return associacoesFiltradas.slice(inicio, inicio + ITENS_POR_PAGINA);
  }, [associacoesFiltradas, paginaAtual]);

  const coletoresDisponiveis = useMemo(() => {
    if (!editandoId) return coletores;
    return coletores.filter((coletor) => coletor.associacao?.id !== editandoId);
  }, [coletores, editandoId]);

  const stats = useMemo(
    () => ({
      totalAssociacoes: associacoes.length,
      totalColetores: coletores.length,
      associacoesAtivas: associacoes.filter((item) => item.ativa).length,
    }),
    [associacoes, coletores.length]
  );

  return {
    associacoes,
    associacoesFiltradas,
    associacoesPaginadas,
    coletores,
    coletoresDisponiveis,
    membros,
    associacaoDetalhes,
    modalAberto,
    detalhesAberto,
    form,
    erros,
    editandoId,
    carregando,
    carregandoDetalhes,
    salvando,
    removendoId,
    paraExcluir,
    atribuindo,
    coletorSelecionadoId,
    setColetorSelecionadoId,
    erro,
    busca,
    setBusca,
    situacao,
    setSituacao,
    pagina: paginaAtual,
    totalPaginas,
    setPagina,
    stats,
    alterarCampo,
    alterarEndereco,
    abrirModal,
    fecharModal,
    abrirDetalhes,
    fecharDetalhes,
    handleSalvar,
    handleAtribuirColetor,
    solicitarExclusao,
    cancelarExclusao,
    confirmarExclusao,
    recarregar: carregarTudo,
  };
}
