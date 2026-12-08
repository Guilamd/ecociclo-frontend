import { useState } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import {
  AppLayout,
  Button,
  ConfirmDialog,
  ENDERECO_VAZIO,
  EmptyState,
  EnderecoForm,
  Loading,
  Modal,
  PageHeader,
  validarEndereco,
} from "../../../shared/components";
import { useMeusEnderecos } from "../hooks/useMeusEnderecos";
import "../styles/MeusEnderecos.css";

const formatarCep = (cep = "") => {
  const digitos = cep.replace(/\D/g, "");
  return digitos.length === 8 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : cep;
};

const paraFormulario = (endereco) => ({
  ...ENDERECO_VAZIO,
  ...Object.fromEntries(Object.entries(endereco).filter(([, valor]) => valor != null)),
  cep: formatarCep(endereco.cep),
});

export default function MeusEnderecos() {
  const { enderecos, carregando, salvando, salvar, excluir } = useMeusEnderecos();
  const [edicao, setEdicao] = useState(null);
  const [erros, setErros] = useState({});
  const [excluindo, setExcluindo] = useState(null);

  const abrir = (endereco) => {
    setErros({});
    setEdicao({ id: endereco?.id, valor: endereco ? paraFormulario(endereco) : ENDERECO_VAZIO });
  };

  const enviar = async () => {
    const encontrados = validarEndereco(edicao.valor);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    if (await salvar(edicao.valor, edicao.id)) setEdicao(null);
  };

  const confirmarExclusao = async () => {
    if (await excluir(excluindo.id)) setExcluindo(null);
  };

  const unico = enderecos.length <= 1;

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Perfil"
        title="Meus endereços"
        subtitle="Gerencie os endereços usados nas suas coletas."
        actions={
          <Button icon={<Plus size={16} />} onClick={() => abrir(null)}>
            Adicionar endereço
          </Button>
        }
      />

      {carregando ? (
        <Loading what="endereços" />
      ) : enderecos.length === 0 ? (
        <EmptyState
          icon={<MapPin size={24} />}
          title="Nenhum endereço cadastrado"
          description="Adicione um endereço para agendar suas coletas."
        />
      ) : (
        <div className="me-lista">
          {enderecos.map((endereco) => (
            <article key={endereco.id} className="me-card">
              <span className="me-card__icone" aria-hidden="true">
                <MapPin size={20} />
              </span>
              <div className="me-card__info">
                {endereco.nome && <span className="me-card__nome">{endereco.nome}</span>}
                <strong>
                  {endereco.logradouro}
                  {endereco.numero ? `, ${endereco.numero}` : ""}
                </strong>
                {endereco.complemento && <span>{endereco.complemento}</span>}
                <span>
                  {[endereco.bairro, `${endereco.cidade} - ${endereco.estado}`].filter(Boolean).join(", ")}
                </span>
                <span>CEP {formatarCep(endereco.cep)}</span>
              </div>
              <div className="me-card__acoes">
                <Button variant="secondary" icon={<Pencil size={14} />} onClick={() => abrir(endereco)}>
                  Editar
                </Button>
                <Button
                  variant="ghost"
                 
                  className="me-excluir"
                  icon={<Trash2 size={14} />}
                  onClick={() => setExcluindo(endereco)}
                  disabled={unico}
                  title={unico ? "Você precisa ter pelo menos um endereço cadastrado" : undefined}
                >
                  Excluir
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={edicao !== null}
        onClose={() => setEdicao(null)}
        title={edicao?.id ? "Editar endereço" : "Novo endereço"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEdicao(null)} disabled={salvando}>
              Cancelar
            </Button>
            <Button loading={salvando} onClick={enviar}>
              Salvar endereço
            </Button>
          </>
        }
      >
        {edicao && (
          <EnderecoForm
            idPrefix="meu-endereco"
            value={edicao.valor}
            onChange={(valor) => setEdicao((atual) => ({ ...atual, valor }))}
            errors={erros}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={excluindo !== null}
        title="Excluir endereço"
        message={
          <>
            Tem certeza que deseja excluir <strong>{excluindo?.logradouro}</strong>? Essa ação não pode ser desfeita.
          </>
        }
        confirmLabel="Excluir"
        loading={salvando}
        onConfirm={confirmarExclusao}
        onCancel={() => setExcluindo(null)}
      />
    </AppLayout>
  );
}
