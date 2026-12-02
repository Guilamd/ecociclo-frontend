import {
  AlertCircle,
  Camera,
  ChevronLeft,
  CreditCard,
  Mail,
  Pencil,
  Phone,
  User,
} from 'lucide-react';
import {
  AppLayout,
  Button,
  ConfirmDialog,
  FormField,
  Input,
  Loading,
  Modal,
} from '../../../shared/components';
import { useEditarPerfil } from '../hooks/useEditarPerfil';
import '../styles/EditarPerfil.css';

function EditarPerfil() {
  const {
    nome,
    setNome,
    primeiroNome,
    iniciais,
    email,
    cpf,
    telefone,
    setTelefone,
    avatar,
    loading,
    saving,
    error,
    fieldErrors,
    verificandoExclusao,
    modalConfirmarExclusao,
    modalBloqueioExclusao,
    excluindoConta,
    handleAvatarChange,
    handleSave,
    voltar,
    iniciarExclusaoConta,
    confirmarExclusaoConta,
    fecharModaisExclusao,
  } = useEditarPerfil();

  return (
    <AppLayout>
      <div className="edit-profile-screen">
        <button
          type="button"
          className="edit-profile__back-link"
          onClick={voltar}
        >
          <ChevronLeft size={18} aria-hidden="true" />
          <span>Editar perfil</span>
        </button>

        {loading ? (
          <Loading what="perfil" />
        ) : (
          <>
            {error && (
              <div className="edit-profile__error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <header className="edit-profile__hero">
              <div className="edit-profile__avatar-wrap">
                <div className="edit-profile__avatar" aria-label={`Avatar de ${nome || 'usuário'}`}>
                  {avatar ? (
                    <img src={avatar} alt={`Foto de ${nome || 'usuário'}`} />
                  ) : (
                    <span>{iniciais}</span>
                  )}
                </div>
                <button
                  type="button"
                  className="edit-profile__camera-btn"
                  onClick={handleAvatarChange}
                  aria-label="Alterar foto de perfil"
                >
                  <Camera size={14} aria-hidden="true" />
                </button>
              </div>

              <div>
                <h1 className="edit-profile__greeting">Olá, {primeiroNome}!</h1>
                <p className="edit-profile__subtitle">Aqui estão seus dados de perfil.</p>
              </div>
            </header>

            <section className="edit-profile__card" aria-label="Formulário de edição de perfil">
              <form className="edit-profile__form" onSubmit={handleSave} noValidate>
                <FormField
                  label="Nome completo"
                  id="editar-nome"
                  required
                  error={fieldErrors.nome}
                >
                  <Input
                    id="editar-nome"
                    name="nome"
                    type="text"
                    placeholder="Seu nome completo"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    icon={<User size={18} />}
                    suffix={<Pencil size={16} aria-hidden="true" />}
                    invalid={Boolean(fieldErrors.nome)}
                    disabled={saving}
                  />
                </FormField>

                <FormField
                  label="Telefone"
                  id="editar-telefone"
                  required
                  error={fieldErrors.telefone}
                >
                  <Input
                    id="editar-telefone"
                    name="telefone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    icon={<Phone size={18} />}
                    suffix={<Pencil size={16} aria-hidden="true" />}
                    invalid={Boolean(fieldErrors.telefone)}
                    disabled={saving}
                  />
                </FormField>

                <FormField
                  label="E-mail"
                  id="editar-email"
                  hint="O e-mail da conta não pode ser alterado."
                >
                  <Input
                    id="editar-email"
                    name="email"
                    type="email"
                    value={email}
                    readOnly
                    aria-readonly="true"
                    icon={<Mail size={18} />}
                    className="edit-profile__readonly-input"
                  />
                </FormField>

                <FormField
                  label="CPF"
                  id="editar-cpf"
                  hint="O CPF cadastrado não pode ser alterado."
                >
                  <Input
                    id="editar-cpf"
                    name="cpf"
                    type="text"
                    value={cpf}
                    readOnly
                    aria-readonly="true"
                    icon={<CreditCard size={18} />}
                    className="edit-profile__readonly-input"
                  />
                </FormField>

                <div className="edit-profile__footer">
                  <button
                    type="button"
                    className="edit-profile__delete-btn"
                    onClick={iniciarExclusaoConta}
                    disabled={saving || verificandoExclusao}
                  >
                    {verificandoExclusao ? 'Verificando...' : 'Excluir conta'}
                  </button>

                  <div className="edit-profile__actions">
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={voltar}
                      disabled={saving}
                    >
                      Cancelar
                    </Button>
                    <Button
                      variant="primary"
                      type="submit"
                      loading={saving}
                    >
                      Salvar informações
                    </Button>
                  </div>
                </div>
              </form>
            </section>
          </>
        )}

        <ConfirmDialog
          open={modalConfirmarExclusao}
          title="Excluir conta"
          message="Essa ação é irreversível, deseja mesmo excluir a sua conta?"
          cancelLabel="Voltar"
          confirmLabel="Sim, excluir"
          loading={excluindoConta}
          onCancel={fecharModaisExclusao}
          onConfirm={confirmarExclusaoConta}
        />

        <Modal
          open={modalBloqueioExclusao}
          onClose={fecharModaisExclusao}
          title="Exclusão indisponível"
          size="sm"
          footer={
            <Button variant="secondary" onClick={fecharModaisExclusao}>
              Entendi
            </Button>
          }
        >
          <div className="edit-profile__block-modal">
            <span className="edit-profile__block-icon" aria-hidden="true">
              <AlertCircle size={28} />
            </span>
            <p>
              Não é possível excluir esta conta, pois existem coletas agendadas vinculadas a este perfil.
            </p>
            <p>
              <strong>Cancele</strong> ou <strong>conclua</strong> as coletas pendentes antes de tentar novamente.
            </p>
          </div>
        </Modal>
      </div>
    </AppLayout>
  );
}

export default EditarPerfil;
