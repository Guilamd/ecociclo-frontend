import { Link } from 'react-router-dom';
import { ArrowRight, Check, Recycle, Truck } from 'lucide-react';
import { Button, EnderecoForm, FormField, Input } from '../../../shared/components';
import useCriarConta from '../hooks/useCriarConta';
import '../styles/CriarConta.css';

export default function CriarConta() {
  const {
    passo,
    avancarPasso,
    voltarPasso,
    tipo,
    setTipo,
    form,
    endereco,
    setEndereco,
    aceitouTermos,
    handleTermosChange,
    erros,
    errosEndereco,
    loading,
    handleChange,
    handleSubmit,
  } = useCriarConta();

  return (
    <div className="cc-page">
      {/* Painel Institucional Esquerdo — MANTÉM O ORIGINAL */}
      <aside className="cc-left">
        <div className="cc-logo">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
        </div>
        <h2>
          Recicle mais.
          <br />
          Impacte o mundo.
        </h2>
        <p>Conectamos doadores e coletores de materiais recicláveis de forma simples e eficiente.</p>
        <div className="cc-features">
          <div className="cc-feature">
            <div className="cc-feature-icon">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <span>Ganhe pontos a cada coleta realizada</span>
          </div>
          <div className="cc-feature">
            <div className="cc-feature-icon">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <span>Coletas agendadas perto de você</span>
          </div>
          <div className="cc-feature">
            <div className="cc-feature-icon">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
              </svg>
            </div>
            <span>Troque pontos por recompensas</span>
          </div>
        </div>
      </aside>

      {/* Painel Direito — Fluxo de Cadastro em 2 Etapas */}
      <main className="cc-right">
        <div className="cc-container">
          <div className="cc-topbar">
            <p className="cc-login-link">
              Já tem conta? <Link to="/login">Entrar</Link>
            </p>
          </div>

          <div className="cc-stepper" aria-label="Etapas do cadastro">
            <div className={`cc-step ${passo === 1 ? 'cc-step--active' : 'cc-step--done'}`}>
              <span className="cc-step__circle" aria-hidden="true">
                {passo > 1 ? <Check size={14} strokeWidth={3} /> : '1'}
              </span>
              <span className="cc-step__label">Seus dados</span>
            </div>

            <div className={`cc-stepper__line ${passo === 2 ? 'cc-stepper__line--done' : ''}`} />

            <div className={`cc-step ${passo === 2 ? 'cc-step--active' : 'cc-step--pending'}`}>
              <span className="cc-step__circle" aria-hidden="true">
                2
              </span>
              <span className="cc-step__label">Endereço</span>
            </div>
          </div>

          <div className="cc-heading">
            <h1>{passo === 1 ? 'Criar conta' : 'Onde você mora?'}</h1>
            <p className="cc-subtitle">
              {passo === 1
                ? 'Passo 1 de 2 Preencha os campos com seus dados e crie sua senha.'
                : 'Passo 2 de 2 Usamos o endereço para agendar as coletas.'}
            </p>
          </div>

          <div className="cc-form-card">
            {passo === 1 ? (
              <>
                <div className="cc-participacao">
                  <span className="cc-participacao__label">
                    Como você quer participar? <span className="form-field__required">*</span>
                  </span>
                  <div className="cc-tipo-options" role="radiogroup" aria-label="Como você quer participar?">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={tipo === 'doador'}
                      className={`cc-tipo-option ${tipo === 'doador' ? 'ativo' : ''}`}
                      onClick={() => setTipo('doador')}
                    >
                      <div className="cc-tipo-icon" aria-hidden="true">
                        <Recycle size={20} />
                      </div>
                      <div className="cc-tipo-info">
                        <span className="cc-tipo-nome">Doador</span>
                        <span className="cc-tipo-desc">Doar materiais recicláveis</span>
                      </div>
                      <div className="cc-radio-outer" aria-hidden="true">
                        {tipo === 'doador' && <div className="cc-radio-inner" />}
                      </div>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={tipo === 'coletor'}
                      className={`cc-tipo-option ${tipo === 'coletor' ? 'ativo' : ''}`}
                      onClick={() => setTipo('coletor')}
                    >
                      <div className="cc-tipo-icon" aria-hidden="true">
                        <Truck size={20} />
                      </div>
                      <div className="cc-tipo-info">
                        <span className="cc-tipo-nome">Coletor</span>
                        <span className="cc-tipo-desc">Coletar materiais recicláveis</span>
                      </div>
                      <div className="cc-radio-outer" aria-hidden="true">
                        {tipo === 'coletor' && <div className="cc-radio-inner" />}
                      </div>
                    </button>
                  </div>
                </div>

                <FormField label="Nome completo" id="nome" required error={erros.nome}>
                  <Input
                    id="nome"
                    placeholder="Seu nome"
                    value={form.nome}
                    onChange={handleChange}
                    invalid={!!erros.nome}
                    autoComplete="name"
                  />
                </FormField>

                <div className="cc-row">
                  <FormField label="CPF" id="cpf" required error={erros.cpf}>
                    <Input
                      id="cpf"
                      placeholder="000.000.000-00"
                      maxLength={14}
                      inputMode="numeric"
                      value={form.cpf}
                      onChange={handleChange}
                      invalid={!!erros.cpf}
                      autoComplete="off"
                    />
                  </FormField>

                  <FormField label="Telefone" id="telefone" required error={erros.telefone}>
                    <Input
                      id="telefone"
                      type="tel"
                      placeholder="(00) 00000-0000"
                      maxLength={15}
                      inputMode="tel"
                      value={form.telefone}
                      onChange={handleChange}
                      invalid={!!erros.telefone}
                      autoComplete="tel"
                    />
                  </FormField>
                </div>

                <FormField label="E-mail" id="email" required error={erros.email}>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={form.email}
                    onChange={handleChange}
                    invalid={!!erros.email}
                    autoComplete="email"
                  />
                </FormField>

                <div className="cc-row">
                  <FormField label="Senha" id="senha" required error={erros.senha}>
                    <Input
                      id="senha"
                      type="password"
                      placeholder="Mínimo 6 caracteres"
                      value={form.senha}
                      onChange={handleChange}
                      invalid={!!erros.senha}
                      autoComplete="new-password"
                    />
                  </FormField>

                  <FormField label="Confirmar senha" id="confirmarSenha" required error={erros.confirmarSenha}>
                    <Input
                      id="confirmarSenha"
                      type="password"
                      placeholder="Digite novamente"
                      value={form.confirmarSenha}
                      onChange={handleChange}
                      invalid={!!erros.confirmarSenha}
                      autoComplete="new-password"
                    />
                  </FormField>
                </div>
              </>
            ) : (
              <>
                <EnderecoForm value={endereco} onChange={setEndereco} errors={errosEndereco} />

                <div className="cc-termos-wrap">
                  <label className="cc-termos" htmlFor="aceitouTermos">
                    <input
                      id="aceitouTermos"
                      type="checkbox"
                      checked={aceitouTermos}
                      onChange={handleTermosChange}
                      aria-invalid={!!erros.termos || undefined}
                    />
                    <span className="cc-termos__texto">
                      Li e aceito os <span className="cc-termos__destaque">termos de uso</span> e a{' '}
                      <span className="cc-termos__destaque">política de privacidade</span> .
                    </span>
                  </label>
                  {erros.termos && (
                    <p className="form-field__error" role="alert">
                      {erros.termos}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="cc-footer-actions">
            {passo === 1 ? (
              <Button type="button" variant="primary" className="cc-btn-pill" onClick={avancarPasso}>
                Próximo <ArrowRight size={16} aria-hidden="true" />
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  className="cc-btn-pill cc-btn-voltar-step"
                  onClick={voltarPasso}
                  disabled={loading}
                >
                  Voltar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  className="cc-btn-pill"
                  onClick={handleSubmit}
                  loading={loading}
                >
                  Criar conta
                </Button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
