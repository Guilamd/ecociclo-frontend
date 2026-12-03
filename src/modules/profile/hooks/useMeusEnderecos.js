import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../../shared/services/api";
import { useAuth } from "../../../context/AuthContext";

function enderecosDoUsuario(usuario) {
  if (!usuario) return [];
  if (Array.isArray(usuario.enderecos) && usuario.enderecos.length > 0) return usuario.enderecos;
  return usuario.endereco ? [usuario.endereco] : [];
}

export function useMeusEnderecos() {
  const { user, refreshUser } = useAuth();
  const [usuarioInicial] = useState(user);
  const [enderecos, setEnderecos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const atual = (await refreshUser()) || usuarioInicial;
    setEnderecos(enderecosDoUsuario(atual));
    setCarregando(false);
  }, [refreshUser, usuarioInicial]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const salvar = async (endereco, id) => {
    const payload = {
      ...endereco,
      cep: endereco.cep.replace(/\D/g, ""),
      usuarioId: user.id,
    };

    setSalvando(true);
    try {
      if (id) await api.put(`/api/enderecos/${id}`, payload);
      else await api.post("/api/enderecos", payload);
      toast.success(id ? "Endereço atualizado." : "Endereço cadastrado.");
      await carregar();
      return true;
    } catch {
      toast.error("Não foi possível salvar o endereço. Tente novamente.");
      return false;
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async (id) => {
    if (enderecos.length <= 1) {
      toast.error("Você precisa ter pelo menos um endereço cadastrado.");
      return false;
    }

    setSalvando(true);
    try {
      await api.delete(`/api/enderecos/${id}`);
      toast.success("Endereço excluído.");
      await carregar();
      return true;
    } catch {
      toast.error("Não foi possível excluir o endereço.");
      return false;
    } finally {
      setSalvando(false);
    }
  };

  return { enderecos, carregando, salvando, salvar, excluir, recarregar: carregar };
}
