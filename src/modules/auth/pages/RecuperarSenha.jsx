import { Link } from "react-router-dom";
import { useRecuperarSenha } from "../hooks/useRecuperarSenha";
import "../styles/RecuperarSenha.css";

function IconeEmail() {
  return (
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <polyline points="2,4 12,13 22,4" />
    </svg>
  );
}

export default function RecuperarSenha() {
  const {
    email,
    emailErro,
    enviado,
    handleChange,
    handleSubmit,
    handleReenviar,
  } = useRecuperarSenha();

  function onSubmit(e) {
    e.preventDefault();
    handleSubmit();
  }

  const cabecalho = !enviado && (
    <div className="rs-cabecalho">
      <div className="rs-icone-topo">
        <IconeEmail />
      </div>
      <h1 className="rs-titulo">Recuperar senha</h1>
      <p className="subtitle">
        Digite o e-mail da sua conta e enviaremos um link para você criar uma nova senha.
      </p>
    </div>
  );

  const renderConteudo = (idEmail) => enviado ? (
    <div className="rs-card rs-sucesso">
      <div className="rs-sucesso-icone">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <h2 className="rs-sucesso-titulo">E-mail enviado!</h2>
      <p className="rs-sucesso-desc">
        Enviamos as instruções para <strong>{email}</strong>. Verifique sua caixa de entrada e também o spam.
      </p>
      <button type="button" className="btn-enviar" onClick={handleReenviar}>
        Reenviar e-mail
      </button>
      <p className="rs-login-link">
        Lembrou a senha? <Link to="/login">Entrar</Link>
      </p>
    </div>
  ) : (
    <form className="rs-form-area" onSubmit={onSubmit} noValidate>
      <div className="rs-card">
        <div className="field">
          <label htmlFor={idEmail}>
            E-mail <span className="rs-obrigatorio">*</span>
          </label>
          <input
            type="email"
            id={idEmail}
            placeholder="seu@email.com"
            value={email}
            onChange={handleChange}
            className={emailErro ? "input-erro" : ""}
          />
          {emailErro && <span className="erro">{emailErro}</span>}
        </div>

        <button type="submit" className="btn-enviar">
          Enviar instruções
        </button>
      </div>

      <p className="rs-login-link">
        Lembrou a senha? <Link to="/login">Entrar</Link>
      </p>
    </form>
  );

  return (
    <>
      {/* LAYOUT MOBILE */}
      <div className="screen">
        <div className="header">
          <button
            type="button"
            className="btn-voltar"
            onClick={() => window.history.back()}
            aria-label="Voltar"
          >
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <span className="header-titulo">Recuperar senha</span>
        </div>

        <div className="body">
          {cabecalho}
          {renderConteudo("email")}
        </div>
      </div>

      {/* LAYOUT DESKTOP */}
      <div className="rs-desktop">
        <div className="rs-left">
          <div className="rs-logo">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 3C10 4 4 10 3 21c11-1 17-7 18-18z" />
            </svg>
          </div>
          <h2>Esqueceu sua<br />senha?</h2>
          <p>Não se preocupe! Basta informar seu e-mail e enviaremos as instruções para você criar uma nova senha.</p>
          <div className="rs-features">
            <div className="rs-feature">
              <div className="rs-feature-icon">
                <IconeEmail />
              </div>
              <span>E-mail enviado em segundos</span>
            </div>
            <div className="rs-feature">
              <div className="rs-feature-icon">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
              </div>
              <span>Link seguro com validade de 30 minutos</span>
            </div>
            <div className="rs-feature">
              <div className="rs-feature-icon">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <span>Sua conta permanece protegida</span>
            </div>
          </div>
        </div>

        <div className="rs-right">
          <div className="rs-coluna">
            <Link to="/login" className="rs-voltar">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Voltar para o login
            </Link>

            {cabecalho}
            {renderConteudo("email2")}
          </div>
        </div>
      </div>
    </>
  );
}
