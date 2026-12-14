import { AlertCircle, ChevronLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { AppLayout, Button, FormField, Input } from '../../../shared/components';
import { useAlterarSenha } from '../hooks/useAlterarSenha';
import '../styles/AlterarSenha.css';

const CAMPOS = [
  { nome: 'senhaAtual', label: 'Senha atual', placeholder: 'Digite sua senha atual', autoComplete: 'current-password' },
  { nome: 'novaSenha', label: 'Nova senha', placeholder: 'Mínimo 6 caracteres', autoComplete: 'new-password' },
  { nome: 'confirmarSenha', label: 'Confirmar nova senha', placeholder: 'Repita a nova senha', autoComplete: 'new-password' },
];

function AlterarSenha() {
  const {
    campos,
    mostrar,
    fieldErrors,
    error,
    saving,
    handleChange,
    alternarVisibilidade,
    handleSubmit,
    voltar,
  } = useAlterarSenha();

  return (
    <AppLayout>
      <div className="alterar-senha-screen">
        <button type="button" className="alterar-senha__back-link" onClick={voltar}>
          <ChevronLeft size={18} aria-hidden="true" />
          <span>Voltar para o perfil</span>
        </button>

        <header className="alterar-senha__hero">
          <span className="alterar-senha__hero-icon" aria-hidden="true">
            <Lock size={24} />
          </span>
          <div>
            <h1 className="alterar-senha__title">Alterar senha</h1>
            <p className="alterar-senha__subtitle">
              Para sua segurança, informe a senha atual antes de criar uma nova.
            </p>
          </div>
        </header>

        <section className="alterar-senha__card" aria-label="Formulário de alteração de senha">
          {error && (
            <div className="alterar-senha__error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form className="alterar-senha__form" onSubmit={handleSubmit} noValidate>
            {CAMPOS.map((campo) => (
              <FormField
                key={campo.nome}
                label={campo.label}
                id={`alterar-${campo.nome}`}
                required
                error={fieldErrors[campo.nome]}
              >
                <Input
                  id={`alterar-${campo.nome}`}
                  name={campo.nome}
                  type={mostrar[campo.nome] ? 'text' : 'password'}
                  placeholder={campo.placeholder}
                  autoComplete={campo.autoComplete}
                  value={campos[campo.nome]}
                  onChange={(e) => handleChange(campo.nome, e.target.value)}
                  icon={<Lock size={18} />}
                  invalid={Boolean(fieldErrors[campo.nome])}
                  disabled={saving}
                  suffix={
                    <button
                      type="button"
                      className="alterar-senha__eye-btn"
                      onClick={() => alternarVisibilidade(campo.nome)}
                      aria-label={mostrar[campo.nome] ? 'Ocultar senha' : 'Mostrar senha'}
                    >
                      {mostrar[campo.nome] ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  }
                />
              </FormField>
            ))}

            <div className="alterar-senha__dica">
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Use pelo menos 6 caracteres. Misturar letras e números deixa a senha mais segura.</span>
            </div>

            <div className="alterar-senha__actions">
              <Button variant="secondary" type="button" onClick={voltar} disabled={saving}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" loading={saving}>
                Salvar nova senha
              </Button>
            </div>
          </form>
        </section>
      </div>
    </AppLayout>
  );
}

export default AlterarSenha;