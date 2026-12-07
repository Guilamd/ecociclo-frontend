import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../shared/services/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CHAVE_EMAIL_LEMBRADO = "ecoCicloEmailLembrado";

export const MENSAGEM_CREDENCIAIS_INVALIDAS = "E-mail ou senha incorretos.";
export const MENSAGEM_FALHA_CONEXAO = "Não foi possível entrar agora. Tente novamente.";

function lerEmailLembrado() {
  try {
    return localStorage.getItem(CHAVE_EMAIL_LEMBRADO) ?? "";
  } catch {
    return "";
  }
}

function salvarEmailLembrado(email, lembrar) {
  try {
    if (lembrar) localStorage.setItem(CHAVE_EMAIL_LEMBRADO, email);
    else localStorage.removeItem(CHAVE_EMAIL_LEMBRADO);
  } catch {
    // Sem acesso ao storage: apenas não lembra o e-mail.
  }
}

export function validarEmail(valor) {
  if (!valor.trim()) return "O e-mail é obrigatório.";
  if (!EMAIL_REGEX.test(valor.trim())) return "Digite um e-mail válido (ex: nome@email.com).";
  return "";
}

export function validarSenha(valor) {
  if (!valor) return "A senha é obrigatória.";
  if (valor.length < 6) return "A senha deve ter no mínimo 6 caracteres.";
  return "";
}

export function useLogin() {
  const { login } = useAuth();
  const [email, setEmailState] = useState(lerEmailLembrado);
  const [senha, setSenhaState] = useState("");
  const [lembrar, setLembrar] = useState(() => lerEmailLembrado() !== "");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erros, setErros] = useState({ email: "", senha: "" });
  const [erroLogin, setErroLogin] = useState("");
  const [loading, setLoading] = useState(false);

  // Revalida só o campo que já está com erro, para o aviso sumir enquanto a pessoa corrige.
  const setEmail = (valor) => {
    setEmailState(valor);
    setErroLogin("");
    if (erros.email) setErros((atual) => ({ ...atual, email: validarEmail(valor) }));
  };

  const setSenha = (valor) => {
    setSenhaState(valor);
    setErroLogin("");
    if (erros.senha) setErros((atual) => ({ ...atual, senha: validarSenha(valor) }));
  };

  const validarCampo = (campo) => {
    const erro = campo === "email" ? validarEmail(email) : validarSenha(senha);
    setErros((atual) => ({ ...atual, [campo]: erro }));
  };

  const entrar = async () => {
    const novosErros = { email: validarEmail(email), senha: validarSenha(senha) };
    setErros(novosErros);
    setErroLogin("");
    if (novosErros.email || novosErros.senha || loading) return null;

    setLoading(true);
    try {
      const emailLimpo = email.trim();
      const loginResponse = await api.post("/api/usuarios/login", { email: emailLimpo, senha });
      const token = loginResponse.data?.token;
      if (!token) throw new Error("Token não retornado pelo servidor.");

      localStorage.setItem("ecoCicloToken", token);

      const meResponse = await api.get("/api/usuarios/me");
      const userData = meResponse.data;

      salvarEmailLembrado(emailLimpo, lembrar);
      login(userData);
      return userData;
    } catch (error) {
      console.error("Erro no login:", error);
      localStorage.removeItem("ecoCicloToken");
      const status = error.response?.status;
      setErroLogin(status && status < 500 ? MENSAGEM_CREDENCIAIS_INVALIDAS : MENSAGEM_FALHA_CONEXAO);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    senha,
    setSenha,
    lembrar,
    setLembrar,
    mostrarSenha,
    setMostrarSenha,
    erros,
    erroLogin,
    validarCampo,
    entrar,
    loading,
  };
}
