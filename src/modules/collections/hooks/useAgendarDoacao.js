import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { api } from '../../../shared/services/api';
import { registrarAgendamento } from '../services/agendamentosDoDoador';
import { supabase } from '../../../shared/services/supabase';
import { useAuth } from '../../../context/AuthContext';
import { ENDERECO_VAZIO, inicioDoPerfil, validarEndereco } from '../../../shared/components';

export const TIPOS_MATERIAL = [
  'Papel',
  'Plástico',
  'Vidro',
  'Metal',
  'Eletrônicos',
  'Óleo de cozinha',
];

export const PESO_MAXIMO_KG = 100;
export const HORARIO_MINIMO = '08:00';
export const HORARIO_MAXIMO = '18:00';

export function obterDataHojeISO(agora = new Date()) {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function normalizarDataParaISO(valorData = '') {
  const limpo = String(valorData || '').trim();
  if (!limpo) return null;

  let ano;
  let mes;
  let dia;

  if (/^\d{4}-\d{2}-\d{2}$/.test(limpo)) {
    [ano, mes, dia] = limpo.split('-').map(Number);
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(limpo)) {
    [dia, mes, ano] = limpo.split('/').map(Number);
  } else {
    return null;
  }

  const dt = new Date(ano, mes - 1, dia);
  if (
    dt.getFullYear() !== ano ||
    dt.getMonth() !== mes - 1 ||
    dt.getDate() !== dia
  ) {
    return null;
  }

  const iso = `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  const br = `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${String(ano).padStart(4, '0')}`;
  return { iso, br, ano, mes, dia };
}

export function converterHorarioParaMinutos(horario = '') {
  const limpo = String(horario || '').trim();
  const match = /^(\d{2}):(\d{2})$/.exec(limpo);
  if (!match) return null;
  const horas = Number(match[1]);
  const minutos = Number(match[2]);
  if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) return null;
  return horas * 60 + minutos;
}

export function formatarEnderecoResumo(endereco) {
  if (!endereco) return '';
  if (typeof endereco === 'string') return endereco.trim();

  const principal = [endereco.logradouro || endereco.rua, endereco.numero, endereco.bairro]
    .filter(Boolean)
    .join(', ');

  if (principal) return principal;

  const secundario = [endereco.cidade || endereco.municipio, endereco.estado]
    .filter(Boolean)
    .join(' - ');

  return secundario || endereco.completo || '';
}

function formatarEndereco(endereco) {
  if (!endereco) return null;

  if (typeof endereco === 'string') {
    const texto = endereco.trim();
    return texto
      ? { id: '', logradouro: texto, numero: '', bairro: '', cidade: '', exibicao: texto, completo: texto }
      : null;
  }

  const logradouro = endereco.logradouro || endereco.rua || '';
  const numero = endereco.numero || '';
  const complemento = endereco.complemento || '';
  const bairro = endereco.bairro || '';
  const cidade = endereco.cidade || endereco.municipio || '';
  const estado = endereco.estado || '';
  const cep = endereco.cep || '';

  const completo =
    endereco.completo ||
    endereco.enderecoCompleto ||
    endereco.endereco_completo ||
    [logradouro, numero, complemento, bairro, cidade, estado, cep]
      .filter(Boolean)
      .join(' - ');

  const exibicao =
    [logradouro, numero, bairro].filter(Boolean).join(', ') ||
    [cidade, estado].filter(Boolean).join(' - ') ||
    completo;

  return {
    id: endereco.id ? String(endereco.id) : '',
    nome: endereco.nome || '',
    logradouro,
    numero,
    complemento,
    bairro,
    cidade,
    estado,
    cep,
    exibicao,
    completo,
  };
}

function extrairEnderecos(usuario) {
  if (!usuario) return [];

  const candidatos = [];

  if (Array.isArray(usuario.enderecos)) candidatos.push(...usuario.enderecos);
  if (Array.isArray(usuario.listaEnderecos)) candidatos.push(...usuario.listaEnderecos);
  if (Array.isArray(usuario.addresses)) candidatos.push(...usuario.addresses);

  if (usuario.endereco) candidatos.push(usuario.endereco);
  if (usuario.enderecoEntrega) candidatos.push(usuario.enderecoEntrega);
  if (usuario.enderecoPrincipal) candidatos.push(usuario.enderecoPrincipal);

  const unicos = new Map();

  candidatos.forEach((item, index) => {
    const normalizado = formatarEndereco(item);
    if (!normalizado) return;

    const chave =
      normalizado.id ||
      `${normalizado.logradouro}-${normalizado.bairro}-${normalizado.cidade}-${index}`;
    if (!unicos.has(chave)) {
      unicos.set(chave, normalizado);
    }
  });

  return Array.from(unicos.values());
}

function arquivoEhPngOuJpg(arquivo) {
  if (!arquivo) return false;
  const tipo = String(arquivo.type || '').toLowerCase();
  const nome = String(arquivo.name || '').toLowerCase();
  return (
    tipo === 'image/png' ||
    tipo === 'image/jpeg' ||
    tipo === 'image/jpg' ||
    /\.(png|jpe?g)$/i.test(nome)
  );
}

export default function useAgendarDoacao() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    tipoMaterial: '',
    pesoEstimado: '',
    data: '',
    horario: '',
    endereco: '',
    observacoes: '',
  });

  const [erros, setErros] = useState({});
  const [fotos, setFotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [enderecos, setEnderecos] = useState([]);

  const [modalEnderecoAberto, setModalEnderecoAberto] = useState(false);
  const [novoEndereco, setNovoEndereco] = useState({ ...ENDERECO_VAZIO });
  const [errosNovoEndereco, setErrosNovoEndereco] = useState({});
  const [salvandoEndereco, setSalvandoEndereco] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregarEnderecosDoUsuario() {
      if (!user?.id) {
        if (ativo) setEnderecos([]);
        return;
      }

      try {
        const rotas = ['/api/usuarios/me', `/api/usuarios/${user.id}`];
        let usuario = null;

        for (const rota of rotas) {
          try {
            const response = await api.get(rota);
            if (response?.data) {
              usuario = response.data;
              break;
            }
          } catch {
            // tenta a próxima rota
          }
        }

        if (ativo) {
          setEnderecos(extrairEnderecos(usuario || user));
        }
      } catch {
        if (ativo) {
          setEnderecos(extrairEnderecos(user));
        }
      }
    }

    carregarEnderecosDoUsuario();

    return () => {
      ativo = false;
    };
  }, [user]);

  function validarCampo(campo, value, contextoForm = form, agora = new Date()) {
    switch (campo) {
      case 'tipoMaterial':
        return value && TIPOS_MATERIAL.includes(value)
          ? ''
          : 'Selecione o tipo de material.';

      case 'pesoEstimado': {
        const texto = String(value ?? '').trim().replace(',', '.');
        if (!texto) return 'Informe o peso estimado.';
        if (!/^\d+(\.\d+)?$/.test(texto) || Number.isNaN(Number(texto))) {
          if (texto.startsWith('-')) return 'O peso deve ser maior que zero.';
          return 'Informe um peso válido.';
        }
        if (texto.includes('.') && texto.split('.')[1].length > 2) {
          return 'Informe o peso com no máximo 2 casas decimais.';
        }
        const numero = Number(texto);
        if (numero <= 0) return 'O peso deve ser maior que zero.';
        if (numero > PESO_MAXIMO_KG) {
          return 'O peso máximo por coleta é de 100 kg.';
        }
        return '';
      }

      case 'data': {
        if (!String(value ?? '').trim()) return 'Informe a data da coleta.';
        const dataNorm = normalizarDataParaISO(value);
        if (!dataNorm) return 'Escolha uma data a partir de hoje.';
        const hojeISO = obterDataHojeISO(agora);
        if (dataNorm.iso < hojeISO) {
          return 'Escolha uma data a partir de hoje.';
        }
        return '';
      }

      case 'horario': {
        if (!String(value ?? '').trim()) return 'Informe o horário da coleta.';
        const minutos = converterHorarioParaMinutos(value);
        if (minutos === null) return 'Digite um horário válido (hh:mm).';
        if (minutos < 8 * 60 || minutos > 18 * 60) {
          return 'As coletas acontecem das 08h às 18h.';
        }
        const dataNorm = normalizarDataParaISO(contextoForm.data);
        const hojeISO = obterDataHojeISO(agora);
        if (dataNorm && dataNorm.iso === hojeISO) {
          const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
          if (minutos <= minutosAgora) {
            return 'Para hoje, escolha um horário após o horário atual.';
          }
        }
        return '';
      }

      case 'endereco':
        return String(value ?? '').trim() ? '' : 'Selecione o endereço de coleta.';

      default:
        return '';
    }
  }

  function selecionarMaterial(material) {
    if (!TIPOS_MATERIAL.includes(material)) return;
    setForm((prev) => ({ ...prev, tipoMaterial: material }));
    setErros((prev) => (prev.tipoMaterial ? { ...prev, tipoMaterial: '' } : prev));
  }

  function handleChange(e) {
    const { id, name, value } = e.target;
    const campo = (id || name || '').replace(/2$/, '');
    const proximoForm = { ...form, [campo]: value };

    setForm(proximoForm);

    setErros((prev) => {
      const atualizado = { ...prev };
      if (prev[campo]) {
        atualizado[campo] = validarCampo(campo, value, proximoForm);
      }
      if (campo === 'data' && prev.horario) {
        atualizado.horario = validarCampo('horario', proximoForm.horario, proximoForm);
      }
      return atualizado;
    });
  }

  function handleBlur(e) {
    const { id, name, value } = e.target;
    const campo = (id || name || '').replace(/2$/, '');
    if (campo === 'observacoes') return;
    const erro = validarCampo(campo, value, form);
    setErros((prev) => ({ ...prev, [campo]: erro }));
  }

  function handleFotosChange(input) {
    const lista = Array.from(input?.target?.files || input || []);
    if (lista.length === 0) return;

    const validos = lista.filter(arquivoEhPngOuJpg);
    if (validos.length < lista.length) {
      const msg = 'Envie apenas imagens nos formatos PNG ou JPG.';
      setErros((prev) => ({ ...prev, fotos: msg }));
      toast.error(msg);
    } else {
      setErros((prev) => (prev.fotos ? { ...prev, fotos: '' } : prev));
    }

    if (validos.length > 0) {
      setFotos((prev) => [...prev, ...validos].slice(0, 5));
    }
  }

  function handleRemoverFoto(index) {
    setFotos((prev) => prev.filter((_, i) => i !== index));
  }

  function abrirModalEndereco() {
    setNovoEndereco({ ...ENDERECO_VAZIO });
    setErrosNovoEndereco({});
    setModalEnderecoAberto(true);
  }

  function fecharModalEndereco() {
    setModalEnderecoAberto(false);
    setErrosNovoEndereco({});
  }

  function handleNovoEnderecoChange(enderecoAtualizado) {
    setNovoEndereco(enderecoAtualizado);
    setErrosNovoEndereco((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const proximo = { ...prev };
      Object.keys(proximo).forEach((chave) => {
        if (enderecoAtualizado[chave] !== novoEndereco[chave]) {
          delete proximo[chave];
        }
      });
      return proximo;
    });
  }

  async function salvarNovoEndereco() {
    const errosValidacao = validarEndereco(novoEndereco);

    if (!errosValidacao.logradouro && /^\d+$/.test(novoEndereco.logradouro.trim())) {
      errosValidacao.logradouro = 'O logradouro não pode conter apenas números.';
    }
    if (!errosValidacao.nome && /^\d+$/.test(novoEndereco.nome.trim())) {
      errosValidacao.nome = 'O nome do endereço não pode conter apenas números.';
    }

    setErrosNovoEndereco(errosValidacao);
    if (Object.keys(errosValidacao).length > 0) return false;

    const payloadEndereco = {
      logradouro: novoEndereco.logradouro.trim(),
      bairro: novoEndereco.bairro.trim(),
      cidade: novoEndereco.cidade.trim(),
      estado: novoEndereco.estado,
      cep: novoEndereco.cep.replace(/\D/g, ''),
    };

    setSalvandoEndereco(true);
    try {
      const response = await api.post('/api/enderecos', payloadEndereco);
      const salvo = formatarEndereco({
        ...novoEndereco,
        ...(response?.data || {}),
        id: String(response?.data?.id || `novo-${Date.now()}`),
      });

      setEnderecos((prev) => [...prev, salvo]);
      setForm((prev) => ({ ...prev, endereco: salvo.id }));
      setErros((prev) => ({ ...prev, endereco: '' }));
      setModalEnderecoAberto(false);
      toast.success('Endereço cadastrado!');
      return true;
    } catch {
      toast.error('Não foi possível cadastrar o endereço. Tente novamente.');
      return false;
    } finally {
      setSalvandoEndereco(false);
    }
  }

  function validar() {
    const campos = ['tipoMaterial', 'pesoEstimado', 'data', 'horario', 'endereco'];
    const novosErros = {};
    const agora = new Date();

    campos.forEach((campo) => {
      const erro = validarCampo(campo, form[campo], form, agora);
      if (erro) novosErros[campo] = erro;
    });

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleSubmit(e) {
    if (e?.preventDefault) e.preventDefault();
    if (!validar()) return false;

    if (!user?.id) {
      toast.error('Você precisa estar logado para agendar uma coleta.');
      return false;
    }

    setLoading(true);
    try {
      let urlImagemSalva = null;
      if (fotos.length > 0) {
        const imagemFisica = fotos[0];
        const fileExt = imagemFisica.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('doacoes')
          .upload(fileName, imagemFisica);
        if (uploadError) throw uploadError;
        const { data: publicUrlData } = supabase.storage
          .from('doacoes')
          .getPublicUrl(fileName);
        urlImagemSalva = publicUrlData.publicUrl;
      }

      const dataNorm = normalizarDataParaISO(form.data);
      const dataColeta = `${dataNorm.iso}T${form.horario}:00`;
      const pesoNumerico = parseFloat(String(form.pesoEstimado).trim().replace(',', '.'));

      const payload = {
        doadorId: user.id,
        enderecoId: form.endereco,
        dataColeta,
        observacoes: form.observacoes || '',
        doacao: {
          nome: form.tipoMaterial,
          quantidade: 1,
          imagem: urlImagemSalva,
          peso: pesoNumerico,
        },
      };

      const { data } = await api.post('/api/agendamentos', payload);
      registrarAgendamento(data);
      toast.success('Coleta agendada!');
      navigate('/historico');
      return true;
    } catch (erro) {
      toast.error(erro?.response?.data?.message || 'Ocorreu um erro ao agendar a coleta. Tente novamente.');
      return false;
    } finally {
      setLoading(false);
    }
  }

  function handleCancelar() {
    navigate(inicioDoPerfil(user?.perfil || 'DOADOR'));
  }

  const resumo = useMemo(() => {
    const pesoTexto = String(form.pesoEstimado || '').trim();
    const peso = pesoTexto ? `${pesoTexto.replace('.', ',')} kg` : '-- kg';

    const dataNorm = normalizarDataParaISO(form.data);
    const dataFormatada = dataNorm ? dataNorm.br : form.data;
    let dataHorario = '--';
    if (dataFormatada && form.horario) {
      dataHorario = `${dataFormatada} às ${form.horario}`;
    } else if (dataFormatada) {
      dataHorario = dataFormatada;
    } else if (form.horario) {
      dataHorario = form.horario;
    }

    const enderecoSelecionado = enderecos.find(
      (item) => String(item.id) === String(form.endereco)
    );
    const endereco = enderecoSelecionado
      ? formatarEnderecoResumo(enderecoSelecionado)
      : '--';

    return {
      material: form.tipoMaterial || '--',
      peso,
      dataHorario,
      endereco,
    };
  }, [form, enderecos]);

  return {
    form,
    setForm,
    erros,
    fotos,
    loading,
    tiposMaterial: TIPOS_MATERIAL,
    enderecos,
    dataMinima: obterDataHojeISO(),
    resumo,
    selecionarMaterial,
    handleChange,
    handleBlur,
    handleSubmit,
    handleCancelar,
    handleFotosChange,
    handleRemoverFoto,
    modalEnderecoAberto,
    novoEndereco,
    errosNovoEndereco,
    salvandoEndereco,
    abrirModalEndereco,
    fecharModalEndereco,
    handleNovoEnderecoChange,
    salvarNovoEndereco,
  };
}
