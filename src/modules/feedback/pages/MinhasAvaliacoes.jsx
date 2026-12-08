import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Filter,
  MessageSquare,
  RefreshCw,
  Star,
} from "lucide-react";
import {
  AppLayout,
  Button,
  EmptyState,
  Loading,
  PageHeader,
  StatCard,
} from "../../../shared/components";
import CardAvaliacao from "../components/CardAvaliacao.jsx";
import ResumoEstrelas from "../components/ResumoEstrelas.jsx";
import FiltrosBotoes from "../components/FiltrosBotoes.jsx";
import { useMinhasAvaliacoes } from "../hooks/useMinhasAvaliacoes";
import "../styles/MinhasAvaliacoes.css";

export default function MinhasAvaliacoes() {
  const navigate = useNavigate();
  const {
    filtroAtivo,
    setFiltroAtivo,
    avaliacoes,
    avaliacoesFiltradas,
    resumo,
    detalhesIndisponiveis,
    loading,
    error,
    recarregar,
  } = useMinhasAvaliacoes();

  return (
    <AppLayout fullWidth>
      <div className="ma-page-content">
        <PageHeader
          eyebrow="Perfil / Avaliações"
          title="Minhas avaliações"
          subtitle="Acompanhe a média das suas notas e os comentários deixados pelos doadores."
          actions={
            <>
              <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={recarregar}>
                Atualizar
              </Button>
              <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => navigate("/perfil")}>
                Voltar ao perfil
              </Button>
            </>
          }
        />

        {loading ? (
          <Loading what="avaliações" />
        ) : error ? (
          <EmptyState
            icon={<AlertCircle size={24} />}
            title="Não foi possível carregar as avaliações"
            description={error}
            action={
              <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={recarregar}>
                Tentar novamente
              </Button>
            }
          />
        ) : (
          <div className="ma-conteudo">
            <section className="ma-stats" aria-label="Resumo das avaliações">
              <StatCard
                icon={<Award size={20} />}
                value={resumo.total}
                label="Avaliações recebidas"
                tone="green"
              />
              <StatCard
                icon={<Star size={20} />}
                value={resumo.total > 0 ? resumo.media.toFixed(1) : "—"}
                label="Nota média"
                tone="yellow"
              />
              <StatCard
                icon={<MessageSquare size={20} />}
                value={resumo.comentarios ?? "—"}
                label="Com comentário"
                tone="blue"
              />
            </section>

            {detalhesIndisponiveis ? (
              <EmptyState
                icon={<MessageSquare size={24} />}
                title="Comentários indisponíveis"
                description="Por enquanto o sistema mostra só a sua nota média e o total de avaliações recebidas."
              />
            ) : avaliacoes.length === 0 ? (
              <EmptyState
                icon={<Star size={24} />}
                title="Nenhuma avaliação recebida ainda"
                description="Quando os doadores avaliarem suas coletas concluídas, as notas e comentários aparecerão aqui."
              />
            ) : (
              <>
                <ResumoEstrelas avaliacoes={avaliacoes} />
                <FiltrosBotoes filtroAtivo={filtroAtivo} onFiltroChange={setFiltroAtivo} />

                {avaliacoesFiltradas.length === 0 ? (
                  <EmptyState
                    icon={<Filter size={24} />}
                    title="Nenhuma avaliação encontrada para este filtro"
                    description="Tente selecionar outra quantidade de estrelas ou visualizar todas as avaliações."
                    action={
                      <Button variant="secondary" onClick={() => setFiltroAtivo("Todas")}>
                        Limpar filtro
                      </Button>
                    }
                  />
                ) : (
                  <section className="ma-lista" aria-live="polite">
                    {avaliacoesFiltradas.map((a) => (
                      <CardAvaliacao key={a.id} avaliacao={a} />
                    ))}
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
