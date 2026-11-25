import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ClipboardList, Phone, Star, User, X } from "lucide-react";
import {
  AppLayout,
  Button,
  ConfirmDialog,
  EmptyState,
  Loading,
  Modal,
  PageHeader,
  StatusBadge,
} from "../../../shared/components";
import { useHistoricoDoador } from "../hooks/useHistoricoDoador";
import { podeCancelar } from "../utils/historico";
import "../styles/DetalhesColeta.css";

function Linha({ rotulo, children }) {
  return (
    <div className="dc-linha">
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function DetalhesColeta() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [confirmandoCancelar, setConfirmandoCancelar] = useState(false);
  const [confirmandoColeta, setConfirmandoColeta] = useState(false);
  const { coletas, carregando, erro, acaoEmAndamentoId, cancelar, confirmarColeta, recarregar } =
    useHistoricoDoador();

  const coleta = coletas.find((c) => String(c.id) === String(id));
  const voltar = (
    <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => navigate("/historico")}>
      Voltar ao histórico
    </Button>
  );

  if (carregando) {
    return (
      <AppLayout>
        <Loading what="coleta" />
      </AppLayout>
    );
  }

  if (erro || !coleta) {
    return (
      <AppLayout>
        <EmptyState
          icon={<ClipboardList size={24} />}
          title={erro ? "Não foi possível carregar a coleta" : "Coleta não encontrada"}
          description={erro || "Ela pode ter sido removida ou o link está incorreto."}
          action={
            erro ? (
              <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>
            ) : (
              voltar
            )
          }
        />
      </AppLayout>
    );
  }

  const ocupado = acaoEmAndamentoId === coleta.id;
  const peso = coleta.doacao.peso != null ? `${Number(coleta.doacao.peso).toLocaleString("pt-BR")} kg` : "Não informado";

  const avaliar = () => {
    const params = new URLSearchParams({
      agendamentoId: coleta.id,
      coletorId: coleta.coletorId,
      coletorNome: coleta.coletor?.nome || "Coletor",
    });
    navigate(`/avaliar-coletor?${params.toString()}`);
  };

  const executar = async (acao, fechar) => {
    const ok = await acao(coleta.id);
    if (ok) fechar(false);
  };

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Coletas / Detalhes"
        title={coleta.doacao.nome}
        subtitle={`Agendada para ${coleta.data} às ${coleta.horario}`}
        actions={voltar}
      />

      <div className="dc-grid">
        <section className="dc-card">
          <header className="dc-card__topo">
            <h2>Informações da coleta</h2>
            <StatusBadge status={coleta.status} />
          </header>
          <dl className="dc-lista">
            <Linha rotulo="Material">{coleta.doacao.nome}</Linha>
            <Linha rotulo="Peso estimado">{peso}</Linha>
            <Linha rotulo="Data e horário">{`${coleta.data} às ${coleta.horario}`}</Linha>
            <Linha rotulo="Endereço">{coleta.endereco.completo}</Linha>
            <Linha rotulo="Pontos">{coleta.pontosGerados > 0 ? `+${coleta.pontosGerados}` : "—"}</Linha>
            {coleta.observacoes && <Linha rotulo="Observações">{coleta.observacoes}</Linha>}
          </dl>
          {coleta.doacao.imagem && (
            <img src={coleta.doacao.imagem} alt={`Foto de ${coleta.doacao.nome}`} className="dc-foto" />
          )}
        </section>

        <div className="dc-lateral">
          <section className="dc-card">
            <h2>Coletor</h2>
            {coleta.coletor ? (
              <div className="dc-coletor">
                <span className="dc-coletor__icone" aria-hidden="true">
                  <User size={20} />
                </span>
                <div>
                  <strong>{coleta.coletor.nome}</strong>
                  {coleta.coletor.telefone && (
                    <span className="dc-coletor__telefone">
                      <Phone size={14} aria-hidden="true" /> {coleta.coletor.telefone}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="dc-vazio">Ainda não aceita por um coletor.</p>
            )}
          </section>

          {(podeCancelar(coleta.status) || coleta.status === "CONCLUIDO") && (
            <section className="dc-card dc-acoes">
              <h2>Ações</h2>
              {coleta.status === "CONFIRMADO" && (
                <Button icon={<CheckCircle2 size={16} />} onClick={() => setConfirmandoColeta(true)}>
                  Confirmar coleta
                </Button>
              )}
              {coleta.status === "CONCLUIDO" &&
                (coleta.jaAvaliado ? (
                  <p className="dc-vazio">Você já avaliou esta coleta.</p>
                ) : (
                  coleta.coletorId && (
                    <Button icon={<Star size={16} />} onClick={avaliar}>
                      Avaliar coletor
                    </Button>
                  )
                ))}
              {podeCancelar(coleta.status) && (
                <Button
                  variant="ghost"
                  className="dc-cancelar"
                  icon={<X size={16} />}
                  onClick={() => setConfirmandoCancelar(true)}
                >
                  Cancelar coleta
                </Button>
              )}
            </section>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmandoCancelar}
        title="Cancelar coleta"
        message={
          <>
            Tem certeza que deseja cancelar a coleta de <strong>{coleta.doacao.nome}</strong>?
          </>
        }
        confirmLabel="Sim, cancelar"
        loading={ocupado}
        onConfirm={() => executar(cancelar, setConfirmandoCancelar)}
        onCancel={() => setConfirmandoCancelar(false)}
      />

      <Modal
        open={confirmandoColeta}
        onClose={() => setConfirmandoColeta(false)}
        title="Confirmar coleta"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmandoColeta(false)} disabled={ocupado}>
              Voltar
            </Button>
            <Button loading={ocupado} onClick={() => executar(confirmarColeta, setConfirmandoColeta)}>
              Sim, confirmar
            </Button>
          </>
        }
      >
        <p className="dc-modal-texto">
          Confirme apenas se o coletor já retirou o material. Os pontos serão creditados na sua conta.
        </p>
      </Modal>
    </AppLayout>
  );
}
