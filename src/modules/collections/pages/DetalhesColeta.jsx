import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ClipboardList, Info, Star, X } from "lucide-react";
import {
  AppLayout,
  Button,
  ConfirmDialog,
  EmptyState,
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
  const { coletas, acaoEmAndamentoId, cancelar } = useHistoricoDoador();

  const coleta = coletas.find((c) => String(c.id) === String(id));
  const voltar = (
    <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => navigate("/historico")}>
      Voltar ao histórico
    </Button>
  );

  if (!coleta) {
    return (
      <AppLayout>
        <EmptyState
          icon={<ClipboardList size={24} />}
          title="Coleta não encontrada"
          description="Ela pode ter sido agendada em outro navegador ou o link está incorreto."
          action={voltar}
        />
      </AppLayout>
    );
  }

  const peso = coleta.doacao.peso != null ? `${Number(coleta.doacao.peso).toLocaleString("pt-BR")} kg` : "Não informado";
  const podeAvaliar = coleta.status !== "CANCELADO" && !coleta.jaAvaliado;

  const avaliar = () => {
    const params = new URLSearchParams({ agendamentoId: coleta.id, coletorNome: "Coletor" });
    navigate(`/avaliar-coletor?${params.toString()}`);
  };

  const confirmarCancelamento = async () => {
    if (await cancelar(coleta.id)) setConfirmandoCancelar(false);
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
            {coleta.observacoes && <Linha rotulo="Observações">{coleta.observacoes}</Linha>}
          </dl>
          {coleta.doacao.imagem && (
            <img src={coleta.doacao.imagem} alt={`Foto de ${coleta.doacao.nome}`} className="dc-foto" />
          )}
        </section>

        <div className="dc-lateral">
          <section className="dc-card dc-aviso">
            <Info size={18} aria-hidden="true" />
            <p>
              O coletor confirma a retirada no app dele. Quando a coleta for concluída, os pontos entram no seu
              saldo.
            </p>
          </section>

          {(podeCancelar(coleta.status) || podeAvaliar || coleta.jaAvaliado) && (
            <section className="dc-card dc-acoes">
              <h2>Ações</h2>
              {coleta.jaAvaliado && <p className="dc-vazio">Você já avaliou esta coleta.</p>}
              {podeAvaliar && (
                <Button icon={<Star size={16} />} onClick={avaliar}>
                  Avaliar coletor
                </Button>
              )}
              {podeCancelar(coleta.status) && !coleta.jaAvaliado && (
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
        loading={acaoEmAndamentoId === coleta.id}
        onConfirm={confirmarCancelamento}
        onCancel={() => setConfirmandoCancelar(false)}
      />
    </AppLayout>
  );
}
