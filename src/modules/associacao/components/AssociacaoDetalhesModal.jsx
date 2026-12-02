import { MapPin } from 'lucide-react';
import { Button, Loading, Modal, StatusBadge } from '../../../shared/components';
import { formatarCnpjExibicao, formatarEnderecoCompleto } from '../hooks/useGerenciarAssociacao';

function gerarIniciais(nome) {
  return String(nome || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || '')
    .join('');
}

export function AssociacaoDetalhesModal({
  open,
  associacao,
  membros = [],
  carregando = false,
  onClose,
}) {
  if (!associacao) return null;

  const totalColetores = Math.max(
    Number(associacao.totalColetores ?? 0),
    membros.length
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={
        <span className="ga-detalhes-head">
          <span>{associacao.nome}</span>
          <StatusBadge status={associacao.ativa ? 'ATIVA' : 'INATIVA'} />
        </span>
      }
      subtitle={formatarCnpjExibicao(associacao.cnpj)}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <div className="ga-detalhes">
        <div className="ga-mini-stats">
          <span>
            <strong>{totalColetores}</strong> coletores
          </span>
          <span>
            <strong>{membros.length}</strong> membros
          </span>
        </div>

        <div className="ga-detalhes-endereco">
          <MapPin size={18} className="ga-detalhes-endereco__icone" aria-hidden="true" />
          <div>
            <p className="ga-detalhes-endereco__rotulo">Endereço</p>
            <p className="ga-detalhes-endereco__valor">
              {formatarEnderecoCompleto(associacao.endereco)}
            </p>
          </div>
        </div>

        <section className="ga-detalhes-secao">
          <h3 className="ga-detalhes-secao__titulo">Membros da associação (coletores)</h3>

          {carregando ? (
            <Loading what="membros" />
          ) : membros.length === 0 ? (
            <p className="ga-detalhes-vazio">Nenhum membro vinculado ainda.</p>
          ) : (
            <ul className="ga-membros-lista">
              {membros.map((membro) => (
                <li key={membro.id} className="ga-membro-item">
                  <span className="ga-membro-item__avatar" aria-hidden="true">
                    {gerarIniciais(membro.nome)}
                  </span>
                  <div className="ga-membro-item__info">
                    <strong>{membro.nome}</strong>
                    <span>{membro.email || membro.telefone || 'Contato não informado'}</span>
                  </div>
                  <StatusBadge status="ATIVA">Coletor</StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Modal>
  );
}
