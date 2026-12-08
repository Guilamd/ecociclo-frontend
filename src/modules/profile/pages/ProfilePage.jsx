import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  ChevronRight,
  Lock,
  LogOut,
  MapPin,
  Star,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import {
  AppLayout,
  Button,
  Loading,
  PageHeader,
} from '../../../shared/components';
import ProfileCard from '../components/ProfileCard.jsx';
import { useProfilePage } from '../hooks/useProfilePage.js';
import '../styles/profile-page.css';

function ProfilePage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const {
    usuario,
    iniciais,
    perfilCodigo,
    tipoUsuario,
    loading,
    error,
    notificacoesAtivas,
    alternarNotificacoes,
    recarregar,
  } = useProfilePage();

  function handleLogout() {
    if (logout) {
      logout();
    }
    navigate('/login', { replace: true });
  }

  function handleEditarPerfil() {
    navigate('/editar-perfil');
  }

  return (
    <AppLayout>
      <div className="profile-screen">
        <PageHeader
          eyebrow="Perfil"
          title="Meu perfil"
          subtitle="Veja seus dados e gerencie a segurança da conta."
        />

        {error && (
          <div className="profile-screen__error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
            <Button variant="secondary" onClick={recarregar}>
              Tentar novamente
            </Button>
          </div>
        )}

        {loading && !usuario?.email ? (
          <Loading what="perfil" />
        ) : (
          <div className="profile-screen__grid">
            <ProfileCard
              usuario={usuario}
              iniciais={iniciais}
              perfilCodigo={perfilCodigo}
              tipoUsuario={tipoUsuario}
              onEditarPerfil={handleEditarPerfil}
            />

            <section className="profile-settings-card" aria-labelledby="profile-settings-title">
              <div className="profile-settings-card__header">
                <h2 id="profile-settings-title" className="profile-settings-card__title">
                  Configurações
                </h2>
              </div>

              <div className="profile-settings-card__list">
                <button
                  type="button"
                  className="profile-settings-item"
                  onClick={() => navigate('/recuperar-senha')}
                >
                  <span className="profile-settings-item__left">
                    <span className="profile-settings-item__icon" aria-hidden="true">
                      <Lock size={18} />
                    </span>
                    <span className="profile-settings-item__label">Alterar senha</span>
                  </span>
                  <ChevronRight size={18} className="profile-settings-item__chevron" aria-hidden="true" />
                </button>

                <div className="profile-settings-item">
                  <span className="profile-settings-item__left">
                    <span className="profile-settings-item__icon" aria-hidden="true">
                      <Bell size={18} />
                    </span>
                    <span className="profile-settings-item__label">Notificações</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={notificacoesAtivas}
                    aria-label="Ativar ou desativar notificações"
                    className={`profile-switch ${notificacoesAtivas ? 'profile-switch--on' : ''}`}
                    onClick={alternarNotificacoes}
                  >
                    <span className="profile-switch__thumb" />
                  </button>
                </div>

                <button
                  type="button"
                  className="profile-settings-item"
                  onClick={() => navigate('/meus-enderecos')}
                >
                  <span className="profile-settings-item__left">
                    <span className="profile-settings-item__icon" aria-hidden="true">
                      <MapPin size={18} />
                    </span>
                    <span className="profile-settings-item__label">Gerenciar endereços</span>
                  </span>
                  <ChevronRight size={18} className="profile-settings-item__chevron" aria-hidden="true" />
                </button>

                {perfilCodigo === 'COLETOR' && (
                  <button
                    type="button"
                    className="profile-settings-item"
                    onClick={() => navigate('/minhas-avaliacoes')}
                  >
                    <span className="profile-settings-item__left">
                      <span className="profile-settings-item__icon" aria-hidden="true">
                        <Star size={18} />
                      </span>
                      <span className="profile-settings-item__label">Minhas avaliações</span>
                    </span>
                    <ChevronRight size={18} className="profile-settings-item__chevron" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  className="profile-settings-item profile-settings-item--danger"
                  onClick={handleLogout}
                >
                  <span className="profile-settings-item__left">
                    <span
                      className="profile-settings-item__icon profile-settings-item__icon--danger"
                      aria-hidden="true"
                    >
                      <LogOut size={18} />
                    </span>
                    <span className="profile-settings-item__label">Sair da conta</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default ProfilePage;
