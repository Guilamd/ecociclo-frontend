import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';

export function validarSenhas({ senhaAtual, novaSenha, confirmarSenha }) {
  const erros = {};

  if (!senhaAtual) {
    erros.senhaAtual = 'Informe sua senha atual.';
  }

  if (!novaSenha) {
    erros.novaSenha = 'Informe a nova senha.';
  } else if (novaSenha.length < 6) {
    erros.novaSenha = 'A nova senha deve ter no mínimo 6 caracteres.';
  } else if (novaSenha === senhaAtual) {
    erros.novaSenha = 'A nova senha deve ser diferente da atual.';
  }

  if (!confirmarSenha) {
    erros.confirmarSenha = 'Confirme a nova senha.';
  } else if (confirmarSenha !== novaSenha) {
    erros.confirmarSenha = 'As senhas não coincidem.';
  }

  return erros;
}

export function useAlterarSenha() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [campos, setCampos] = useState({
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: '',
  });
  const [mostrar, setMostrar] = useState({
    senhaAtual: false,
    novaSenha: false,
    confirmarSenha: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  function handleChange(campo, valor) {
    setCampos((prev) => ({ ...prev, [campo]: valor }));
    setFieldErrors((prev) => (prev[campo] ? { ...prev, [campo]: null } : prev));
    setError(null);
  }

  function alternarVisibilidade(campo) {
    setMostrar((prev) => ({ ...prev, [campo]: !prev[campo] }));
  }

  function voltar() {
    navigate('/perfil');
  }

  async function handleSubmit(event) {
    if (event) event.preventDefault();
    setError(null);

    const erros = validarSenhas(campos);
    setFieldErrors(erros);
    if (Object.keys(erros).length > 0) return;

    if (!user?.id) {
      setError('Usuário não identificado. Faça login novamente.');
      return;
    }

    setSaving(true);
    try {
      // Confirmar com o back-end o endpoint e o formato do corpo
      await api.put(`/api/usuarios/${user.id}/senha`, {
        senhaAtual: campos.senhaAtual,
        novaSenha: campos.novaSenha,
      });

      toast.success('Senha alterada com sucesso!');
      navigate('/perfil');
    } catch (err) {
      const status = err?.response?.status;
      if (status === 400 || status === 401 || status === 403) {
        setFieldErrors({ senhaAtual: 'Senha atual incorreta.' });
      } else {
        setError('Não foi possível alterar a senha. Tente novamente.');
      }
    } finally {
      setSaving(false);
    }
  }

  return {
    campos,
    mostrar,
    fieldErrors,
    error,
    saving,
    handleChange,
    alternarVisibilidade,
    handleSubmit,
    voltar,
  };
}