import {
  AlertCircle,
  Check,
  FileImage,
  IdCard,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { Button, Modal, StatusBadge } from '../../../shared/components';
import { gerarIniciais } from '../hooks/useValidarColetores';
import { TransporteIcone } from './TransporteIcone';

/**
 * Modal de detalhes completos de um pedido de cadastro de coletor.
 */
export function ColetorDetalhesModal({
  open,
  coletor,
  onClose,
  onAprovar,
  onRecusar,
}) {
  if (!coletor) return null;

  const isPendente = coletor.status === 'pendente';

  const footer = isPendente ? (
    <div className="vc-modal-footer">
      <Button variant="secondary" onClick={onClose}>
        Fechar
      </Button>
      <Button
        variant="danger"
        icon={<X size={16} aria-hidden="true" />}
        onClick={() => onRecusar(coletor)}
      >
        Recusar
      </Button>
      <Button
        variant="primary"
        icon={<Check size={16} aria-hidden="true" />}
        onClick={() => onAprovar(coletor)}
      >
        Aprovar coletor
      </Button>
    </div>
  ) : (
    <div className="vc-modal-footer">
      <Button variant="secondary" onClick={onClose}>
        Fechar
      </Button>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={
        <span className="vc-detalhes-head">
          <span>{coletor.nome}</span>
          <StatusBadge status={coletor.status} />
        </span>
      }
      subtitle={`Pedido em ${coletor.dataPedido}`}
      footer={footer}
    >
      <div className="vc-detalhes">
        <div className="vc-detalhes-perfil">
          <div className="vc-avatar vc-avatar--md" aria-hidden="true">
            {gerarIniciais(coletor.nome)}
          </div>
          <div className="vc-coletor-info">
            <span className="vc-coletor-nome">{coletor.nome}</span>
            <span className="vc-coletor-email">
              Pedido em {coletor.dataPedido}
            </span>
          </div>
        </div>

        <div className="vc-detalhes-grid">
          <div className="vc-detalhes-bloco">
            <span className="vc-detalhes-rotulo">
              <Mail size={14} aria-hidden="true" />
              E-mail
            </span>
            <span className="vc-detalhes-valor">{coletor.email}</span>
          </div>

          <div className="vc-detalhes-bloco">
            <span className="vc-detalhes-rotulo">
              <Phone size={14} aria-hidden="true" />
              Telefone
            </span>
            <span className="vc-detalhes-valor">{coletor.telefone}</span>
          </div>

          <div className="vc-detalhes-bloco">
            <span className="vc-detalhes-rotulo">
              <IdCard size={14} aria-hidden="true" />
              Documento
            </span>
            <span className="vc-detalhes-valor">{coletor.documento}</span>
          </div>

          <div className="vc-detalhes-bloco">
            <span className="vc-detalhes-rotulo">
              <TransporteIcone transporte={coletor.transporte} size={14} />
              Transporte
            </span>
            <span className="vc-detalhes-valor">{coletor.transporte}</span>
          </div>
        </div>

        <div className="vc-detalhes-bloco">
          <span className="vc-detalhes-rotulo">
            <MapPin size={14} aria-hidden="true" />
            Regiões de atendimento
          </span>
          <div className="vc-tags">
            {(coletor.regioes || []).map((regiao) => (
              <span key={regiao} className="vc-tag">
                {regiao}
              </span>
            ))}
          </div>
        </div>

        <div className="vc-detalhes-bloco">
          <span className="vc-detalhes-rotulo">
            <FileImage size={14} aria-hidden="true" />
            Foto do documento
          </span>
          {coletor.docFoto ? (
            <img
              src={coletor.docFoto}
              alt={`Documento de ${coletor.nome}`}
            />
          ) : (
            <div className="vc-doc-placeholder">
              <FileImage size={24} aria-hidden="true" />
              <span>Imagem do documento não disponível nesta demonstração</span>
            </div>
          )}
        </div>

        {coletor.status === 'recusado' && coletor.motivoRecusa && (
          <div className="vc-motivo-recusa">
            <p className="vc-motivo-recusa__titulo">
              <AlertCircle size={14} aria-hidden="true" />
              Motivo da recusa
            </p>
            <p className="vc-motivo-recusa__texto">{coletor.motivoRecusa}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
