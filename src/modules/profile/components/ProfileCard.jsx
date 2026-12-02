import { Camera, Leaf, Mail, Pencil, Phone, Star } from 'lucide-react';
import { Button } from '../../../shared/components';

function ProfileCard({
  usuario,
  iniciais,
  perfilCodigo,
  tipoUsuario,
  onEditarPerfil,
}) {
  const badgeClass = `profile-card__badge profile-card__badge--${perfilCodigo.toLowerCase()}`;

  return (
    <section className="profile-card" aria-label="Dados do perfil">
      <div className="profile-card__identity">
        <div className="profile-card__avatar-wrap">
          <div className="profile-card__avatar" aria-label={`Avatar de ${usuario.nome}`}>
            {usuario.avatar ? (
              <img src={usuario.avatar} alt={`Foto de ${usuario.nome}`} />
            ) : (
              <span>{iniciais}</span>
            )}
          </div>
          <button
            type="button"
            className="profile-card__camera-btn"
            onClick={onEditarPerfil}
            aria-label="Ir para editar perfil"
          >
            <Camera size={14} aria-hidden="true" />
          </button>
        </div>

        <h2 className="profile-card__name">{usuario.nome}</h2>
        <span className={badgeClass}>{tipoUsuario}</span>

        {perfilCodigo === 'COLETOR' && usuario.associacao?.nome && (
          <p className="profile-card__association">
            Associação: {usuario.associacao.nome}
            {usuario.associacao.cnpj ? ` • ${usuario.associacao.cnpj}` : ''}
          </p>
        )}
      </div>

      <div className="profile-card__contacts">
        <div className="profile-card__contact-row">
          <Mail size={16} aria-hidden="true" />
          <span>{usuario.email || 'E-mail não informado'}</span>
        </div>
        <div className="profile-card__contact-row">
          <Phone size={16} aria-hidden="true" />
          <span>{usuario.telefoneFormatado}</span>
        </div>
      </div>

      {perfilCodigo === 'DOADOR' && (
        <div className="profile-card__metric" aria-label="Pontuação do doador">
          <div className="profile-card__metric-row">
            <span className="profile-card__metric-label">
              <Leaf size={16} aria-hidden="true" />
              Pontos acumulados
            </span>
            <strong className="profile-card__metric-value">{usuario.pontos} pts</strong>
          </div>
        </div>
      )}

      {perfilCodigo === 'COLETOR' && (
        <div className="profile-card__metric" aria-label="Avaliação do coletor">
          <div className="profile-card__metric-row">
            <span className="profile-card__metric-label">
              <Star size={16} aria-hidden="true" />
              Avaliação
            </span>
            <strong className="profile-card__metric-value">
              {usuario.avaliacao > 0 ? usuario.avaliacao.toFixed(1) : '0.0'}
            </strong>
          </div>
          <div className="profile-card__metric-sub">
            <span>{usuario.totalAvaliacoes || 0} avaliações</span>
            <span>{usuario.coletas || 0} coletas concluídas</span>
          </div>
          {usuario.ultimaAvaliacao?.comentario && (
            <p className="profile-card__metric-comment">
              &ldquo;{usuario.ultimaAvaliacao.comentario}&rdquo;
            </p>
          )}
        </div>
      )}

      <div className="profile-card__footer">
        {usuario.membroDesde && (
          <div className="profile-card__since">
            <span>Membro desde</span>
            <strong>{usuario.membroDesde}</strong>
          </div>
        )}

        <Button
          variant="secondary"
          className="profile-card__edit-btn"
          icon={<Pencil size={16} aria-hidden="true" />}
          onClick={onEditarPerfil}
        >
          Editar perfil
        </Button>
      </div>
    </section>
  );
}

export default ProfileCard;
