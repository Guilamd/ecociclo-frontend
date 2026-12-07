import { useState } from "react";

export function useRecuperarSenha() {
  const [email, setEmail] = useState("");
  const [emailErro, setEmailErro] = useState("");
  const [enviado, setEnviado] = useState(false);

  function validarEmail(valor) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!valor.trim()) return "O e-mail é obrigatório.";
    if (!regex.test(valor.trim())) return "Digite um e-mail válido (ex: nome@email.com).";
    return "";
  }

  // Revalida só se já houver erro, para o aviso sumir enquanto a pessoa corrige.
  function handleChange(e) {
    const valor = e.target.value;
    setEmail(valor);
    if (emailErro) setEmailErro(validarEmail(valor));
  }

  function handleBlur() {
    if (email) setEmailErro(validarEmail(email));
  }

  function handleSubmit(e) {
    e?.preventDefault();
    const erro = validarEmail(email);
    setEmailErro(erro);
    if (erro) return;
    setEnviado(true);
    // Aqui será feita a chamada à API quando o back-end estiver pronto
  }

  function handleReenviar() {
    setEnviado(false);
    setEmail("");
    setEmailErro("");
  }

  return {
    email,
    emailErro,
    enviado,
    handleChange,
    handleBlur,
    handleSubmit,
    handleReenviar,
  };
}
