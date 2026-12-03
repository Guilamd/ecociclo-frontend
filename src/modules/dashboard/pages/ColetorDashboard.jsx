import { useNavigate } from "react-router-dom";
import { Map as MapIcon, Package, RefreshCw, Search, Star, Weight } from "lucide-react";
import {
  AppLayout,
  Button,
  DataTable,
  EmptyState,
  Loading,
  PageHeader,
  StatCard,
  StatusBadge,
} from "../../../shared/components";
import { useColetorDashboard } from "../hooks/useColetorDashboard";
import { rotuloData } from "../../collections/utils/coletasDisponiveis";
import "../styles/ColetorDashboard.css";

const formatarNumero = (valor, casas = 0) =>
  Number(valor).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas || 1 });

const colunas = [
  {
    key: "material",
    header: "Material",
    render: (c) => (
      <div className="cdash-celula">
        <strong>{c.doacao.nome}</strong>
        {c.doador?.nome && <span>Doador: {c.doador.nome}</span>}
      </div>
    ),
  },
  {
    key: "data",
    header: "Data e horário",
    render: (c) => {
      const rotulo = rotuloData(c.dataColeta);
      return rotulo.hoje ? rotulo.texto : `${c.data} · ${c.horario}`;
    },
  },
  { key: "endereco", header: "Endereço", render: (c) => c.endereco.completo },
  {
    key: "peso",
    header: "Peso",
    render: (c) => (c.doacao.peso != null ? `${formatarNumero(c.doacao.peso)} kg` : "—"),
  },
  { key: "status", header: "Status", render: (c) => <StatusBadge status={c.status} /> },
];

export function ColetorDashboard() {
  const navigate = useNavigate();
  const {
    primeiroNome,
    coletasFeitas,
    pesoTotal,
    avaliacao,
    disponiveis,
    recentes,
    total,
    carregando,
    erro,
    recarregar,
  } = useColetorDashboard();

  const verDisponiveis = () => navigate("/coletas-disponiveis");

  let conteudo;
  if (carregando) {
    conteudo = <Loading what="suas coletas" />;
  } else if (erro) {
    conteudo = (
      <EmptyState
        icon={<Package size={24} />}
        title="Não foi possível carregar suas coletas"
        description={erro}
        action={<Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>}
      />
    );
  } else if (recentes.length === 0) {
    conteudo = (
      <EmptyState
        icon={<Package size={24} />}
        title="Você ainda não aceitou nenhuma coleta"
        description="Aceite uma coleta disponível para ela aparecer aqui."
      />
    );
  } else {
    conteudo = <DataTable columns={colunas} rows={recentes} total={total} itemLabel="coletas" />;
  }

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Coletor"
        title={`Olá, ${primeiroNome}`}
        subtitle="Pronto para coletar hoje?"
        actions={
          <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={recarregar}>
            Atualizar
          </Button>
        }
      />

      <div className="cdash-stats">
        <StatCard icon={<Package size={20} />} value={coletasFeitas} label="Coletas feitas" tone="blue" />
        <StatCard
          icon={<Weight size={20} />}
          value={`${formatarNumero(pesoTotal)} kg`}
          label="Peso total coletado"
          tone="green"
        />
        <StatCard
          icon={<Star size={20} />}
          value={
            avaliacao != null ? (
              <>
                {formatarNumero(avaliacao, 1)} <small className="cdash-de5">de 5</small>
              </>
            ) : (
              "—"
            )
          }
          label="Sua avaliação"
          tone="teal"
        />
      </div>

      <section className="cdash-banner">
        <span className="cdash-banner__icone" aria-hidden="true">
          <MapIcon size={20} />
        </span>
        <div>
          <strong>
            {disponiveis === 1
              ? "1 coleta disponível na sua região"
              : `${disponiveis} coletas disponíveis na sua região`}
          </strong>
          <p>Escolha uma para aceitar e combinar a retirada.</p>
        </div>
        <Button className="cdash-banner__botao" icon={<Search size={16} />} onClick={verDisponiveis}>
          Ver coletas disponíveis
        </Button>
      </section>

      <div className="cdash-secao">
        <h2>Minhas coletas</h2>
        <button type="button" className="cdash-ver-todas" onClick={() => navigate("/minhas-coletas")}>
          Ver todas
        </button>
      </div>

      {conteudo}
    </AppLayout>
  );
}
