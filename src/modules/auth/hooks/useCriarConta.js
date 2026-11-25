import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { api } from '../../../shared/services/api';
import { ENDERECO_VAZIO, validarEndereco } from '../../../shared/components';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FORM_INICIAL = {
  nome: '',
  cpf: '',
  telefone: '',
  email: '',
  senha: '',
  confirmarSenha: '',
};

/**
 * Formata uma string numérica no padrão de CPF (000.000.000-00).
 */
export function mascaraCpf(valor = '') {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
}

/**
 * Formata uma string numérica no padrão de telefone brasileiro ((00) 00000-0000).
 */
export function mascaraTelefone(valor = '') {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;
}

function extrairErrosDuplicidadePasso1(error) {
  const data = error?.response?.data;
  const textoBruto = [
    typeof data === 'string' ? data : '',
    data?.message,
    data?.mensagem,
    data?.error,
    data?.erro,
    data?.detail,
    data?.details,
    Array.isArray(data?.errors)
      ? data.errors.map((i) => i?.message || i?.defaultMessage || i?.field || JSON.stringify(i)).join(' ')
      : '',
    typeof data?.errors === 'object' && data?.errors !== null ? JSON.stringify(data.errors) : '',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const errosPasso1 = {};

  if (/\bcpf\b|tb_pessoas_cpf|uk_.*cpf/i.test(textoBruto) || textoBruto.includes('cpf')) {
    errosPasso1.cpf = 'Este CPF já está cadastrado.';
  }
  if (/\be-?mail\b|tb_usuarios_email|uk_.*email/i.test(textoBruto)) {
    errosPasso1.email = 'Este e-mail já está cadastrado.';
  }
  if (/\b(telefone|celular|fone)\b|tb_pessoas_telefone|uk_.*telefone/i.test(textoBruto)) {
    errosPasso1.telefone = 'Este telefone já está cadastrado.';
  }

  return errosPasso1;
}

export default function useCriarConta() {
  const navigate = useNavigate();

  const [passo, setPasso] = useState(1);
  const [tipo, setTipo] = useState('doador');
  const [form, setForm] = useState(FORM_INICIAL);
  const [endereco, setEndereco] = useState({ ...ENDERECO_VAZIO });
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [erros, setErros] = useState({});
  const [errosEndereco, setErrosEndereco] = useState({});
  const [loading, setLoading] = useState(false);

  // SEC-03 / MEL-002: cadastro público restrito estritamente a doador e coletor
  function selecionarTipo(novoTipo) {
    if (novoTipo === 'doador' || novoTipo === 'coletor') {
      setTipo(novoTipo);
    }
  }

  function handleChange(e) {
    const { id: rawId, name, value } = e.target;
    const campo = (rawId || name || '').replace(/2$/, '');

    let valorFinal = value;
    if (campo === 'cpf') {
      valorFinal = mascaraCpf(value);
    } else if (campo === 'telefone') {
      valorFinal = mascaraTelefone(value);
    }

    setForm((prev) => ({ ...prev, [campo]: valorFinal }));

    setErros((prev) => {
      const novos = { ...prev };

      if (campo === 'nome') {
        novos.nome = valorFinal.trim() ? '' : 'Por favor, informe seu nome completo.';
      } else if (campo === 'cpf') {
        const cpfLimpo = valorFinal.replace(/\D/g, '');
        novos.cpf = cpfLimpo.length > 0 && cpfLimpo.length !== 11 ? 'Informe um CPF válido.' : '';
      } else if (campo === 'telefone') {
        const telLimpo = valorFinal.replace(/\D/g, '');
        novos.telefone = telLimpo.length > 0 && (telLimpo.length < 10 || telLimpo.length > 11)
          ? 'Informe um telefone válido.'
          : '';
      } else if (campo === 'email') {
        novos.email = EMAIL_REGEX.test(valorFinal) ? '' : 'Informe um e-mail válido.';
      } else if (campo === 'senha') {
        novos.senha = valorFinal.length >= 6 ? '' : 'A senha deve ter pelo menos 6 caracteres.';
        if (form.confirmarSenha) {
          novos.confirmarSenha = valorFinal === form.confirmarSenha ? '' : 'As senhas não coincidem.';
        }
      } else if (campo === 'confirmarSenha') {
        novos.confirmarSenha = valorFinal === form.senha ? '' : 'As senhas não coincidem.';
      }

      return novos;
    });
  }

  function handleEnderecoChange(novoEndereco) {
    setEndereco(novoEndereco);
    setErrosEndereco((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const atualizado = { ...prev };
      for (const chave of Object.keys(prev)) {
        if (novoEndereco[chave] !== endereco[chave]) {
          delete atualizado[chave];
        }
      }
      return atualizado;
    });
  }

  function handleTermosChange(e) {
    const marcado = e.target.checked;
    setAceitouTermos(marcado);
    if (marcado) {
      setErros((prev) => ({ ...prev, termos: '' }));
    }
  }

  function validarPasso1() {
    const errosPasso1 = {};
    const cpfLimpo = form.cpf.replace(/\D/g, '');
    const telLimpo = form.telefone.replace(/\D/g, '');

    if (!form.nome.trim()) errosPasso1.nome = 'Por favor, informe seu nome completo.';
    if (cpfLimpo.length !== 11) errosPasso1.cpf = 'Informe um CPF válido.';
    if (telLimpo.length < 10 || telLimpo.length > 11) errosPasso1.telefone = 'Informe um telefone válido.';
    if (!EMAIL_REGEX.test(form.email)) errosPasso1.email = 'Informe um e-mail válido.';
    if (form.senha.length < 6) errosPasso1.senha = 'A senha deve ter pelo menos 6 caracteres.';
    if (!form.confirmarSenha || form.senha !== form.confirmarSenha) {
      errosPasso1.confirmarSenha = 'As senhas não coincidem.';
    }

    setErros((prev) => ({
      ...prev,
      nome: errosPasso1.nome || '',
      cpf: errosPasso1.cpf || '',
      telefone: errosPasso1.telefone || '',
      email: errosPasso1.email || '',
      senha: errosPasso1.senha || '',
      confirmarSenha: errosPasso1.confirmarSenha || '',
    }));

    return Object.keys(errosPasso1).length === 0;
  }

  function validarPasso2() {
    const novosErrosEndereco = validarEndereco(endereco);

    // Reforço CT-002 / BUG-002: impedir entradas puramente numéricas em campos textuais
    if (!novosErrosEndereco.logradouro && /^\d+$/.test(endereco.logradouro.trim())) {
      novosErrosEndereco.logradouro = 'O logradouro não pode conter apenas números.';
    }
    if (!novosErrosEndereco.nome && /^\d+$/.test(endereco.nome.trim())) {
      novosErrosEndereco.nome = 'O nome do endereço não pode conter apenas números.';
    }

    setErrosEndereco(novosErrosEndereco);

    setErros((prev) => ({
      ...prev,
      termos: aceitouTermos ? '' : 'Você deve aceitar os termos de uso e a política de privacidade.',
    }));

    return Object.keys(novosErrosEndereco).length === 0 && aceitouTermos;
  }

  function avancarPasso() {
    if (validarPasso1()) {
      setPasso(2);
    }
  }

  function voltarPasso() {
    setPasso(1);
  }

  async function handleSubmit(e) {
    if (e?.preventDefault) {
      e.preventDefault();
    }

    if (!validarPasso1()) {
      setPasso(1);
      return;
    }

    if (!validarPasso2()) {
      return;
    }

    const perfilUsuario = tipo === 'coletor' ? 'COLETOR' : 'DOADOR';

    // Enviar somente os campos de endereço aceitos pelo contrato atual do backend
    const dadosCadastro = {
      nome: form.nome.trim(),
      cpf: form.cpf.replace(/\D/g, ''),
      telefone: form.telefone.replace(/\D/g, ''),
      email: form.email.trim(),
      senha: form.senha,
      perfil: perfilUsuario,
      endereco: {
        logradouro: endereco.logradouro.trim(),
        bairro: endereco.bairro.trim(),
        cidade: endereco.cidade.trim(),
        estado: endereco.estado,
        cep: endereco.cep.replace(/\D/g, ''),
      },
    };

    setLoading(true);
    try {
      await api.post('/api/usuarios', dadosCadastro);
      toast.success('Conta criada com sucesso!');
      navigate('/login');
    } catch (error) {
      const errosDuplicidade = extrairErrosDuplicidadePasso1(error);

      if (Object.keys(errosDuplicidade).length > 0) {
        setErros((prev) => ({ ...prev, ...errosDuplicidade }));
        setPasso(1);
      } else {
        toast.error('Não foi possível criar a conta. Verifique os dados e tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  }

  return {
    passo,
    setPasso,
    avancarPasso,
    voltarPasso,
    tipo,
    setTipo: selecionarTipo,
    form,
    setForm,
    endereco,
    setEndereco: handleEnderecoChange,
    aceitouTermos,
    setAceitouTermos,
    handleTermosChange,
    erros,
    errosEndereco,
    loading,
    handleChange,
    handleSubmit,
    validarPasso1,
    validarPasso2,
  };
}
