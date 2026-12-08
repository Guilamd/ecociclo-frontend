import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Send,
  User,
} from "lucide-react";
import {
  AppLayout,
  Button,
  EmptyState,
  FormField,
  Modal,
  PageHeader,
  Textarea,
} from "../../../shared/components";
import Estrelas from "../components/Estrelas";
import { useAvaliarColetor } from "../hooks/useAvaliarColetor";
import "../styles/Avaliarcoletor.css";

const DESCRICAO_NOTAS = {
  0: "Selecione de 1 a 5 estrelas.",
  1: "Muito ruim",
  2: "Ruim",
  3: "Regular",
  4: "Boa",
  5: "Excelente",
};

function descreverNota(nota) {
  return DESCRICAO_NOTAS[nota] || DESCRICAO_NOTAS[0];
}

export default function AvaliarColetor() {
  const {
    rating,
    setRating,
    hovered,
    setHovered,
    comment,
    setComment,
    submitted,
    activeRating,
    handleSubmit,
    handleBack,
    handleGoToDoacoes,
    loading,
    error,
    ratingError,
    podeEnviar,
    coletorNome,
    agendamentoId,
    resumoAgendamento,
  } = useAvaliarColetor();

  return (
    <AppLayout fullWidth>
      <div className="avc-page-content">
        <PageHeader
          eyebrow="Coletas / Avaliação"
          title="Avaliar coletor"
          subtitle="Compartilhe como foi a coleta para ajudar a melhorar a comunidade."
          actions={
            <Button
              variant="secondary"
              icon={<ArrowLeft size={16} />}
              onClick={handleBack}
            >
              Voltar
            </Button>
          }
        />

        <div className="avc-container">
          {!agendamentoId ? (
            <EmptyState
              icon={<ClipboardList size={24} />}
              title="Nenhuma coleta selecionada"
              description="Escolha uma coleta concluída no seu histórico para avaliar o coletor."
              action={
                <Button onClick={handleGoToDoacoes}>Ir para o histórico</Button>
              }
            />
          ) : (
            <>
              <section className="avc-card avc-coletor-card" aria-label="Dados do coletor">
                <div className="avc-coletor-avatar" aria-hidden="true">
                  <User size={22} />
                </div>
                <div className="avc-coletor-info">
                  <p className="avc-coletor-subtitulo">Como foi sua experiência com</p>
                  <h2 className="avc-coletor-nome">{coletorNome}</h2>
                  <p className="avc-coletor-meta">{resumoAgendamento}</p>
                </div>
              </section>

              {error && (
                <div className="avc-erro" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <form className="avc-form" onSubmit={handleSubmit} noValidate>
                <div className="avc-card">
                  <FormField
                    label="Sua nota"
                    id="avaliacao-nota"
                    required
                    hint={descreverNota(activeRating)}
                    error={ratingError}
                  >
                    <Estrelas
                      id="avaliacao-nota"
                      interativo
                      nota={rating}
                      hovered={hovered}
                      onSelect={setRating}
                      onHover={setHovered}
                      tamanho="xl"
                      disabled={loading}
                    />
                  </FormField>
                </div>

                <div className="avc-card">
                  <FormField
                    label="Comentário (opcional)"
                    id="avaliacao-comentario"
                    hint="Conte sobre a pontualidade, cordialidade ou cuidados na coleta."
                  >
                    <Textarea
                      id="avaliacao-comentario"
                      rows={5}
                      placeholder="Compartilhe sua experiência..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      disabled={loading}
                    />
                  </FormField>
                </div>

                <div className="avc-acoes">
                  <Button
                    variant="secondary"
                    onClick={handleBack}
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    icon={<Send size={16} />}
                    loading={loading}
                    disabled={!podeEnviar}
                  >
                    Enviar avaliação
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>

        <Modal
          open={submitted}
          onClose={handleGoToDoacoes}
          title="Avaliação enviada!"
          size="sm"
          footer={
            <Button onClick={handleGoToDoacoes}>Voltar ao histórico</Button>
          }
        >
          <div className="avc-modal-sucesso">
            <span className="avc-modal-sucesso__icone" aria-hidden="true">
              <CheckCircle2 size={28} />
            </span>
            <p>
              Obrigado pelo seu feedback. Isso ajuda a fortalecer a comunidade EcoCiclo.
            </p>
          </div>
        </Modal>
      </div>
    </AppLayout>
  );
}
