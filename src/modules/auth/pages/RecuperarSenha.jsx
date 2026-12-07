import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button, FormField, Input } from "../../../shared/components";
import { useRecuperarSenha } from "../hooks/useRecuperarSenha";
import "../styles/RecuperarSenha.css";

export default function RecuperarSenha() {
  const {
    email,
    emailErro,
    enviado,
    handleChange,
    handleBlur,
    handleSubmit,
    handleReenviar,
  } = useRecuperarSenha();

  return (
    <div className="rs-page">
      <aside className="rs-left">
        <div className="rs-logo">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 3C10 4 4 10 3 21c11-1 17-7 18-18z" />
          </svg>
        </div>
        <h2>Esqueceu sua<br />senha?</h2>
        <p>Não se preocupe! Basta informar seu e-mail e enviaremos as instruções para você criar uma nova senha.</p>
        <div className="rs-features">
          <div className="rs-feature">
            <div className="rs-feature-icon"><Mail size={15} /></div>
            <span>E-mail enviado em segundos</span>
          </div>
          <div className="rs-feature">
            <div className="rs-feature-icon"><Lock size={15} /></div>
            <span>Link seguro com validade de 30 minutos</span>
          </div>
          <div className="rs-feature">
            <div className="rs-feature-icon"><ShieldCheck size={15} /></div>
            <span>Sua conta permanece protegida</span>
          </div>
        </div>
      </aside>

      <main className="rs-right">
        <div className="rs-content">
          <h1 className="rs-title">Recuperar senha</h1>
          <p className="rs-subtitle">
            Digite seu e-mail e enviaremos instruções para redefinir sua senha
          </p>

          {enviado ? (
            <div className="rs-card rs-card--sucesso">
              <CheckCircle2 size={48} className="rs-sucesso-icone" aria-hidden="true" />
              <h2 className="rs-sucesso-titulo">E-mail enviado!</h2>
              <p className="rs-sucesso-desc">
                Enviamos as instruções para redefinir sua senha para <strong>{email}</strong>.
                Verifique sua caixa de entrada.
              </p>
              <Button variant="secondary" className="rs-submit" onClick={handleReenviar}>
                Reenviar e-mail
              </Button>
              <Link to="/login" className="rs-voltar">
                <ArrowLeft size={16} aria-hidden="true" />
                Voltar para o login
              </Link>
            </div>
          ) : (
            <form className="rs-card" onSubmit={handleSubmit} noValidate>
              <FormField label="E-mail" id="email" error={emailErro}>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  autoComplete="email"
                  value={email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  invalid={!!emailErro}
                />
              </FormField>

              <Button type="submit" className="rs-submit">
                Enviar instruções
              </Button>

              <Link to="/login" className="rs-voltar">
                <ArrowLeft size={16} aria-hidden="true" />
                Voltar para o login
              </Link>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
