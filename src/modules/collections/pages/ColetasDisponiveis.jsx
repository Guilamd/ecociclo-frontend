import { useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Droplet,
  FileText,
  Laptop,
  Map as MapIcon,
  MapPin,
  Milk,
  Phone,
  RefreshCw,
  Recycle,
  Search,
  User,
  Weight,
  Wine,
  X,
} from "lucide-react";
import {
  AppLayout,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  Loading,
  Modal,
  PageHeader,
  Select,
  StatCard,
} from "../../../shared/components";
import { useColetasDisponiveis } from "../hooks/useColetasDisponiveis";
import { FILTROS_DATA, rotuloData } from "../utils/coletasDisponiveis";
import "../styles/ColetasDisponiveis.css";

const MATERIAIS = {
  Papel: { icone: FileText, tom: "blue" },
  Plástico: { icone: Milk, tom: "red" },
  Vidro: { icone: Wine, tom: "green" },
  Metal: { icone: Recycle, tom: "neutral" },
  Eletrônicos: { icone: Laptop, tom: "purple" },
  "Óleo de cozinha": { icone: Droplet, tom: "yellow" },
};

const formatarPeso = (peso) =>
  peso != null ? `${Number(peso).toLocaleString("pt-BR")} kg` : "Não informado";

function IconeMaterial({ nome }) {
  const { icone: Icone, tom } = MATERIAIS[nome] || { icone: Recycle, tom: "neutral" };
  return (
    <span className={`cd-material cd-material--${tom}`} aria-hidden="true">
      <Icone size={18} />
    </span>
  );
}

function CardColeta({ coleta, ocupado, onDetalhes, onRecusar, onAceitar }) {
  const data = rotuloData(coleta.dataColeta);
  const { logradouro, numero, bairro, cidade } = coleta.endereco;

  return (
    <article className="cd-card">
      <header className="cd-card__topo">
        <IconeMaterial nome={coleta.doacao.nome} />
        <h3>{coleta.doacao.nome}</h3>
        <span className={`cd-quando ${data.hoje ? "cd-quando--hoje" : ""}`}>{data.hoje ? "Hoje" : "Em breve"}</span>
      </header>

      <ul className="cd-card__info">
        <li>
          <Calendar size={14} aria-hidden="true" />
          {data.texto}
        </li>
        <li>
          <MapPin size={14} aria-hidden="true" />
          <span>
            {logradouro ? [logradouro, numero].filter(Boolean).join(", ") : coleta.endereco.completo}
            {(bairro || cidade) && <small>{[bairro, cidade].filter(Boolean).join(", ")}</small>}
          </span>
        </li>
        <li>
          <Weight size={14} aria-hidden="true" />
          Peso estimado: {formatarPeso(coleta.doacao.peso)}
        </li>
        <li>
          <User size={14} aria-hidden="true" />
          Doador: {coleta.doador?.nome || "Não informado"}
        </li>
      </ul>

      <footer className="cd-card__acoes">
        <Button variant="secondary" onClick={onDetalhes}>
          Ver detalhes
        </Button>
        <Button variant="ghost" className="cd-recusar" icon={<X size={14} />} onClick={onRecusar} disabled={ocupado}>
          Recusar
        </Button>
        <Button icon={<Check size={14} />} onClick={onAceitar} loading={ocupado}>
          Aceitar
        </Button>
      </footer>
    </article>
  );
}

export default function ColetasDisponiveis() {
  const {
    coletas,
    coletasFiltradas,
    materiais,
    filtros,
    setFiltros,
    carregando,
    erro,
    acaoEmAndamentoId,
    aceitar,
    recusar,
    recarregar,
  } = useColetasDisponiveis();
  const [detalhe, setDetalhe] = useState(null);
  const [paraRecusar, setParaRecusar] = useState(null);

  const alterarFiltro = (campo) => (e) => setFiltros((atual) => ({ ...atual, [campo]: e.target.value }));
  const paraHoje = coletas.filter((c) => rotuloData(c.dataColeta).hoje).length;
  const pesoTotal = coletas.reduce((total, c) => total + Number(c.doacao.peso || 0), 0);

  const aceitarColeta = async (coleta) => {
    if (await aceitar(coleta.id)) setDetalhe(null);
  };

  const confirmarRecusa = () => {
    recusar(paraRecusar.id);
    setParaRecusar(null);
    setDetalhe(null);
  };

  let conteudo;
  if (carregando) {
    conteudo = <Loading what="coletas" />;
  } else if (erro) {
    conteudo = (
      <EmptyState
        icon={<MapIcon size={24} />}
        title="Não foi possível carregar as coletas"
        description={erro}
        action={
          <Button variant="secondary" onClick={recarregar}>
            Tentar novamente
          </Button>
        }
      />
    );
  } else if (coletasFiltradas.length === 0) {
    conteudo = (
      <EmptyState
        icon={<MapIcon size={24} />}
        title={coletas.length === 0 ? "Nenhuma coleta disponível" : "Nenhuma coleta encontrada"}
        description={
          coletas.length === 0
            ? "Quando um doador agendar uma coleta, ela aparece aqui."
            : "Tente mudar a busca ou os filtros."
        }
      />
    );
  } else {
    conteudo = (
      <div className="cd-grid">
        {coletasFiltradas.map((coleta) => (
          <CardColeta
            key={coleta.id}
            coleta={coleta}
            ocupado={acaoEmAndamentoId === coleta.id}
            onDetalhes={() => setDetalhe(coleta)}
            onRecusar={() => setParaRecusar(coleta)}
            onAceitar={() => aceitarColeta(coleta)}
          />
        ))}
      </div>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Coletas"
        title="Coletas disponíveis"
        subtitle="Pedidos abertos na sua região. Aceite um para combinar a retirada."
        actions={
          <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={recarregar}>
            Atualizar
          </Button>
        }
      />

      <div className="cd-stats">
        <StatCard icon={<MapIcon size={20} />} value={coletas.length} label="Disponíveis" tone="purple" />
        <StatCard icon={<Clock size={20} />} value={paraHoje} label="Para hoje" tone="yellow" />
        <StatCard
          icon={<Weight size={20} />}
          value={formatarPeso(pesoTotal)}
          label="Peso estimado"
          tone="green"
        />
      </div>

      <div className="cd-filtros">
        <Input
          icon={<Search size={16} />}
          placeholder="Buscar por bairro ou endereço"
          value={filtros.busca}
          onChange={alterarFiltro("busca")}
          aria-label="Buscar por bairro ou endereço"
        />
        <Select value={filtros.material} onChange={alterarFiltro("material")} aria-label="Material">
          <option value="TODOS">Todos os materiais</option>
          {materiais.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>
        <Select value={filtros.data} onChange={alterarFiltro("data")} aria-label="Data">
          {FILTROS_DATA.map((d) => (
            <option key={d.valor} value={d.valor}>
              {d.label}
            </option>
          ))}
        </Select>
      </div>

      {conteudo}

      <Modal
        open={!!detalhe}
        onClose={() => setDetalhe(null)}
        title={detalhe?.doacao.nome}
        subtitle={detalhe && rotuloData(detalhe.dataColeta).texto}
        footer={
          detalhe && (
            <>
              <Button variant="ghost" className="cd-recusar" icon={<X size={14} />} onClick={() => setParaRecusar(detalhe)}>
                Recusar
              </Button>
              <Button
                icon={<Check size={14} />}
                loading={acaoEmAndamentoId === detalhe.id}
                onClick={() => aceitarColeta(detalhe)}
              >
                Aceitar coleta
              </Button>
            </>
          )
        }
      >
        {detalhe && (
          <dl className="cd-detalhe">
            <div>
              <dt>Endereço</dt>
              <dd>{detalhe.endereco.completo}</dd>
            </div>
            <div>
              <dt>Peso estimado</dt>
              <dd>{formatarPeso(detalhe.doacao.peso)}</dd>
            </div>
            <div>
              <dt>Doador</dt>
              <dd>
                {detalhe.doador?.nome || "Não informado"}
                {detalhe.doador?.telefone && (
                  <span className="cd-detalhe__telefone">
                    <Phone size={14} aria-hidden="true" /> {detalhe.doador.telefone}
                  </span>
                )}
              </dd>
            </div>
            {detalhe.observacoes && (
              <div>
                <dt>Observações</dt>
                <dd>{detalhe.observacoes}</dd>
              </div>
            )}
            {detalhe.doacao.imagem && (
              <img src={detalhe.doacao.imagem} alt={`Foto de ${detalhe.doacao.nome}`} className="cd-detalhe__foto" />
            )}
          </dl>
        )}
      </Modal>

      <ConfirmDialog
        open={!!paraRecusar}
        title="Recusar coleta"
        message={
          <>
            Tem certeza que deseja recusar a coleta de <strong>{paraRecusar?.doacao.nome}</strong>? Ela não aparecerá
            mais para você.
          </>
        }
        confirmLabel="Sim, recusar"
        onConfirm={confirmarRecusa}
        onCancel={() => setParaRecusar(null)}
      />
    </AppLayout>
  );
}
