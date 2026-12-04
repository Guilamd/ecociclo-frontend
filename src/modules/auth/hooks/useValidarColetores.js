import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';

/**
 * Lista inicial de pedidos de cadastro de coletores (dados mock locais).
 */
export const COLETORES_INICIAIS = Object.freeze([
  {
    id: 1,
    nome: 'Carlos Eduardo Silva',
    email: 'carlos.silva@email.com',
    telefone: '(74) 99812-3344',
    foto: null,
    documento: 'CPF: 123.456.789-00',
    docFoto: null,
    regioes: ['Centro', 'Bairro São João', 'Vila Nova'],
    transporte: 'Bicicleta',
    dataPedido: '28/05/2025',
    status: 'pendente',
  },
  {
    id: 2,
    nome: 'Fernanda Oliveira Santos',
    email: 'fernanda.oliveira@email.com',
    telefone: '(74) 98765-1122',
    foto: null,
    documento: 'CPF: 987.654.321-00',
    docFoto: null,
    regioes: ['Jardim América', 'Pedra Branca'],
    transporte: 'A pé',
    dataPedido: '30/05/2025',
    status: 'pendente',
  },
  {
    id: 3,
    nome: 'Roberto Almeida Costa',
    email: 'roberto.costa@email.com',
    telefone: '(74) 99001-5566',
    foto: null,
    documento: 'CPF: 456.123.789-00',
    docFoto: null,
    regioes: ['Irecê Centro', 'Aeroporto', 'São Francisco'],
    transporte: 'Carro',
    dataPedido: '01/06/2025',
    status: 'pendente',
  },
  {
    id: 4,
    nome: 'Mariana Conceição Lima',
    email: 'mariana.lima@email.com',
    telefone: '(74) 98234-7788',
    foto: null,
    documento: 'CPF: 321.654.987-00',
    docFoto: null,
    regioes: ['Conjunto Habitacional', 'Novo Horizonte'],
    transporte: 'Carroça',
    dataPedido: '02/06/2025',
    status: 'pendente',
  },
]);

/**
 * Gera até 2 iniciais em maiúsculo a partir do nome informado.
 * @param {string} nome
 * @returns {string}
 */
export function gerarIniciais(nome) {
  const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'C';
  return partes
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');
}

/**
 * Calcula contadores de status da lista de coletores.
 * @param {Array<object>} coletores
 * @returns {{ pendentes: number, aprovados: number, recusados: number, processados: number, total: number }}
 */
export function calcularContagens(coletores) {
  const lista = Array.isArray(coletores) ? coletores : [];
  let pendentes = 0;
  let aprovados = 0;
  let recusados = 0;

  for (const coletor of lista) {
    if (coletor.status === 'pendente') pendentes += 1;
    else if (coletor.status === 'aprovado') aprovados += 1;
    else if (coletor.status === 'recusado') recusados += 1;
  }

  return {
    pendentes,
    aprovados,
    recusados,
    processados: aprovados + recusados,
    total: lista.length,
  };
}

/**
 * Filtra coletores por aba ('pendentes' | 'processados' | 'todos') e termo de busca.
 * @param {Array<object>} coletores
 * @param {string} aba
 * @param {string} busca
 * @returns {Array<object>}
 */
export function filtrarColetores(coletores, aba = 'pendentes', busca = '') {
  const lista = Array.isArray(coletores) ? coletores : [];
  const termo = String(busca || '').trim().toLowerCase();

  return lista.filter((coletor) => {
    if (aba === 'pendentes' && coletor.status !== 'pendente') return false;
    if (aba === 'processados' && coletor.status === 'pendente') return false;

    if (!termo) return true;

    const campos = [
      coletor.nome,
      coletor.email,
      coletor.documento,
      coletor.transporte,
      ...(Array.isArray(coletor.regioes) ? coletor.regioes : []),
    ];

    return campos.some((campo) =>
      String(campo || '').toLowerCase().includes(termo)
    );
  });
}

/**
 * Hook de estado e ações para a tela de validação de coletores.
 * @param {Array<object>} iniciais
 */
export function useValidarColetores(iniciais = COLETORES_INICIAIS) {
  const [coletores, setColetores] = useState(() => iniciais);
  const [aba, setAba] = useState('pendentes');
  const [busca, setBusca] = useState('');
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [paraAprovar, setParaAprovar] = useState(null);
  const [paraRecusar, setParaRecusar] = useState(null);
  const [motivoRecusa, setMotivoRecusa] = useState('');

  const contagens = useMemo(() => calcularContagens(coletores), [coletores]);

  const coletoresFiltrados = useMemo(
    () => filtrarColetores(coletores, aba, busca),
    [coletores, aba, busca]
  );

  const selecionado = useMemo(
    () => coletores.find((c) => c.id === selecionadoId) ?? null,
    [coletores, selecionadoId]
  );

  function abrirDetalhes(coletor) {
    setSelecionadoId(coletor?.id ?? null);
  }

  function fecharDetalhes() {
    setSelecionadoId(null);
  }

  function solicitarAprovacao(coletor) {
    setParaAprovar(coletor);
  }

  function cancelarAprovacao() {
    setParaAprovar(null);
  }

  function confirmarAprovacao() {
    if (!paraAprovar) return;

    setColetores((prev) =>
      prev.map((c) =>
        c.id === paraAprovar.id ? { ...c, status: 'aprovado' } : c
      )
    );
    toast.success(`${paraAprovar.nome} foi aprovado como Coletor Licenciado!`);

    if (selecionadoId === paraAprovar.id) {
      setSelecionadoId(null);
    }
    setParaAprovar(null);
  }

  function solicitarRecusa(coletor) {
    setMotivoRecusa('');
    setParaRecusar(coletor);
  }

  function cancelarRecusa() {
    setParaRecusar(null);
    setMotivoRecusa('');
  }

  function confirmarRecusa() {
    const motivo = motivoRecusa.trim();
    if (!paraRecusar || !motivo) return;

    setColetores((prev) =>
      prev.map((c) =>
        c.id === paraRecusar.id
          ? { ...c, status: 'recusado', motivoRecusa: motivo }
          : c
      )
    );
    toast.error(`Pedido de ${paraRecusar.nome} foi recusado.`);

    if (selecionadoId === paraRecusar.id) {
      setSelecionadoId(null);
    }
    setParaRecusar(null);
    setMotivoRecusa('');
  }

  return {
    coletores,
    coletoresFiltrados,
    aba,
    setAba,
    busca,
    setBusca,
    contagens,
    selecionado,
    paraAprovar,
    paraRecusar,
    motivoRecusa,
    setMotivoRecusa,
    abrirDetalhes,
    fecharDetalhes,
    solicitarAprovacao,
    cancelarAprovacao,
    confirmarAprovacao,
    solicitarRecusa,
    cancelarRecusa,
    confirmarRecusa,
  };
}
