import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { Button, FormField, Input, inicioDoPerfil } from "../../../shared/components";
import { useLogin } from "../hooks/useLogin";
import "../styles/login.css";

function Login() {
  const navigate = useNavigate();
  const {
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
  } = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userData = await entrar();
    if (userData) {
      navigate(inicioDoPerfil(userData.perfil ?? userData.tipo), { replace: true });
    }
  };

  return (
    <div className="ln-page">
      {/* Painel esquerdo — mantém o original */}
      <aside className="ln-left">
        <div className="ln-logo">
          <svg viewBox="0 0 24 24">
            <path d="M21 3C10 4 4 10 3 21c11-1 17-7 18-18z" />
          </svg>
        </div>

        <h2>Bem-vindo<br />de volta.</h2>
        <p>Acesse sua conta e continue contribuindo com um planeta mais sustentável.</p>

        <div className="ln-features">
          <div className="ln-feature">
            <div className="ln-feature-icon">
              <svg viewBox="0 0 24 24">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <span>Seus dados protegidos com segurança de ponta</span>
          </div>
          <div className="ln-feature">
            <div className="ln-feature-icon">
              <svg viewBox="0 0 24 24">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                <polyline points="17 6 23 6 23 12"/>
              </svg>
            </div>
            <span>Acompanhe seu impacto ambiental em tempo real</span>
          </div>
          <div className="ln-feature">
            <div className="ln-feature-icon">
              <svg viewBox="0 0 24 24">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </div>
            <span>Ganhe pontos e troque por recompensas exclusivas</span>
          </div>
        </div>
      </aside>

      {/* Painel direito — conforme o Figma */}
      <main className="ln-right">
        <div className="ln-content">
          <h1 className="ln-title">Entrar</h1>
          <p className="ln-subtitle">Acesse sua conta para continuar</p>

          <form className="ln-card" onSubmit={handleSubmit} noValidate>
            <FormField label="E-mail" id="email" error={erros.email}>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => validarCampo("email")}
                invalid={!!erros.email}
              />
            </FormField>

            <FormField label="Senha" id="senha" error={erros.senha}>
              <Input
                id="senha"
                type={mostrarSenha ? "text" : "password"}
                placeholder="Mínimo 6 caracteres"
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                onBlur={() => validarCampo("senha")}
                invalid={!!erros.senha}
                suffix={
                  <button
                    type="button"
                    className="ln-eye-btn"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />
            </FormField>

            <div className="ln-options">
              <label className="ln-remember">
                <input
                  type="checkbox"
                  checked={lembrar}
                  onChange={(e) => setLembrar(e.target.checked)}
                />
                <span>Lembrar meu acesso</span>
              </label>
              <Link to="/recuperar-senha" className="ln-link">
                Esqueci minha senha
              </Link>
            </div>

            <Button type="submit" className="ln-submit" loading={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </Button>

            {erroLogin && (
              <p className="ln-form-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                {erroLogin}
              </p>
            )}

            <p className="ln-signup">
              Não tem conta? <Link to="/criar-conta" className="ln-link">Criar agora</Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Login;
