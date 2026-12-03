import {
  Box,
  Calendar,
  Check,
  CircleCheck,
  ClipboardList,
  Scale,
  ShieldCheck,
  Star,
  Target,
  Truck,
  X,
} from 'lucide-react';
import { AppLayout, PageHeader } from '../../../shared/components';
import { useAuth } from '../../../context/AuthContext';
import '../styles/GuiaPratico.css';

const PASSOS_DOADOR = [
  {
    passo: 'Passo 1',
    titulo: 'Separe',
    descricao: 'Divida o material por tipo: papel, plástico, vidro e metal.',
    icon: Box,
  },
  {
    passo: 'Passo 2',
    titulo: 'Agende',
    descricao: 'Escolha o dia e o horário no botão Agendar nova doação.',
    icon: Calendar,
  },
  {
    passo: 'Passo 3',
    titulo: 'Receba o coletor',
    descricao:
      'No horário combinado, o coletor vai até você e recolhe o material caso tudo esteja certo.',
    icon: Truck,
  },
  {
    passo: 'Passo 4',
    titulo: 'Ganhe pontos',
    descricao:
      'Com a coleta concluída, os pontos aparecem no seu painel e podem ser trocados em Recompensas.',
    icon: Star,
  },
];

const MATERIAIS_RECICLAVEIS = [
  {
    id: 'papel',
    nome: 'Papel',
    cor: 'papel',
    pode: [
      'Jornais e revistas',
      'Caixas de papelão desmontadas',
      'Folhas de caderno e sulfite',
      'Envelopes',
    ],
    naoPode: [
      'Papel engordurado ou sujo de comida',
      'Papel higiênico e guardanapos usados',
      'Fotografias',
      'Etiquetas adesivas e papel carbono',
    ],
  },
  {
    id: 'plastico',
    nome: 'Plástico',
    cor: 'plastico',
    pode: [
      'Garrafas PET',
      'Potes e embalagens limpas',
      'Frascos de limpeza vazios',
      'Sacolas limpas e secas',
    ],
    naoPode: [
      'Embalagens com resto de comida',
      'Isopor',
      'Embalagens metalizadas, como as de salgadinho',
      'Fraldas descartáveis',
    ],
  },
  {
    id: 'vidro',
    nome: 'Vidro',
    cor: 'vidro',
    pode: [
      'Garrafas e frascos',
      'Potes de conserva',
      'Copos e jarras inteiros',
    ],
    naoPode: [
      'Espelhos',
      'Lâmpadas',
      'Cerâmica e porcelana',
      'Vidro temperado, como o de box e de forno',
    ],
  },
  {
    id: 'metal',
    nome: 'Metal',
    cor: 'metal',
    pode: [
      'Latas de alumínio e de aço',
      'Tampas metálicas',
      'Panelas sem cabo',
      'Ferragens e arames limpos',
    ],
    naoPode: [
      'Esponjas de aço',
      'Clipes e grampos',
      'Latas de tinta ou aerossol com produto',
      'Pilhas e baterias',
    ],
  },
];

const PASSOS_COLETOR = [
  {
    passo: 'Passo 1',
    titulo: 'Veja o chamado',
    descricao: 'Confira material, endereço, data e horário em Minhas coletas.',
    icon: ClipboardList,
  },
  {
    passo: 'Passo 2',
    titulo: 'Vá até o doador',
    descricao: 'Chegue no horário combinado e confirme o material com o doador.',
    icon: Target,
  },
  {
    passo: 'Passo 3',
    titulo: 'Confira e pese',
    descricao: 'Veja se o material está separado e limpo e anote o peso real.',
    icon: Scale,
  },
  {
    passo: 'Passo 4',
    titulo: 'Confirme a coleta',
    descricao: 'Marque como coletada para o doador receber os pontos.',
    icon: CircleCheck,
  },
];

const REGRAS_ACEITACAO_COLETOR = {
  aceitar: [
    'O material está separado por tipo',
    'Está limpo e seco',
    'Está embalado ou fechado',
    'Bate com o que foi agendado',
  ],
  recusar: [
    'Está misturado ou com resto de comida',
    'É óleo em embalagem aberta',
    'É vidro quebrado ou item cortante solto',
    'É um item perigoso ou fora do agendado',
  ],
};

const DICAS_SEGURANCA_COLETOR = [
  'Use luvas e calçado fechado',
  'Levante peso com as pernas, sem forçar as costas',
  'Vidro e metal vão em caixa ou saco reforçado',
  'Na dúvida, não colete e registre',
];

const PROBLEMAS_COLETOR = [
  {
    id: 'doador-ausente',
    titulo: 'Doador não está',
    descricao:
      'Ligue para o telefone do pedido e aguarde um pouco. Sem resposta, registre a ocorrência.',
  },
  {
    id: 'material-diferente',
    titulo: 'Material diferente do agendado',
    descricao:
      'Colete só o que foi combinado e informe a diferença ao confirmar.',
  },
  {
    id: 'endereco-nao-encontrado',
    titulo: 'Endereço não encontrado',
    descricao:
      'Fale com o doador pelo telefone antes de cancelar a coleta.',
  },
];

function GradePassos({ tituloId, titulo, passos }) {
  return (
    <section className="gp-section" aria-labelledby={tituloId}>
      <div className="gp-section__header">
        <h2 id={tituloId} className="gp-section__title">
          {titulo}
        </h2>
      </div>

      <div className="gp-steps-grid">
        {passos.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.passo} className="gp-step-card">
              <div className="gp-step-card__top">
                <span className="gp-step-card__icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className="gp-step-card__badge">{item.passo}</span>
              </div>
              <h3 className="gp-step-card__title">{item.titulo}</h3>
              <p className="gp-step-card__desc">{item.descricao}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function GuiaDoador() {
  return (
    <>
      <PageHeader
        eyebrow="Guia prático"
        title="Separe certo, recicle melhor"
        subtitle="Veja como funciona o agendamento, o que pode ser reciclado e como preparar o material para o coletor."
      />

      <GradePassos
        tituloId="gp-como-funciona-title"
        titulo="Como funciona"
        passos={PASSOS_DOADOR}
      />

      <section className="gp-section" aria-labelledby="gp-materiais-title">
        <div className="gp-section__header">
          <h2 id="gp-materiais-title" className="gp-section__title">
            O que pode e o que não pode
          </h2>
          <p className="gp-section__subtitle">
            As cores seguem o padrão da coleta seletiva. Na dúvida sobre um item, deixe-o de fora.
          </p>
        </div>

        <div className="gp-materials-grid">
          {MATERIAIS_RECICLAVEIS.map((material) => (
            <article
              key={material.id}
              className="gp-material-card"
              data-material={material.id}
            >
              <div className="gp-material-card__header">
                <span
                  className={`gp-dot gp-dot--${material.cor}`}
                  aria-hidden="true"
                />
                <h3 className="gp-material-card__title">{material.nome}</h3>
              </div>

              <div className="gp-material-group">
                <p className="gp-material-group__label gp-material-group__label--pode">
                  <Check size={14} aria-hidden="true" />
                  <span>Pode</span>
                </p>
                <ul className="gp-material-list">
                  {material.pode.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="gp-material-group">
                <p className="gp-material-group__label gp-material-group__label--nao-pode">
                  <X size={14} aria-hidden="true" />
                  <span>Não pode</span>
                </p>
                <ul className="gp-material-list">
                  {material.naoPode.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function GuiaColetor() {
  return (
    <>
      <PageHeader
        eyebrow="Guia prático"
        title="Colete com segurança e sem retrabalho"
        subtitle="O que fazer em cada etapa da coleta, o que aceitar e o que fazer quando algo foge do combinado."
      />

      <GradePassos
        tituloId="gp-passo-coleta-title"
        titulo="Passo a passo da coleta"
        passos={PASSOS_COLETOR}
      />

      <section className="gp-section" aria-labelledby="gp-regras-title">
        <div className="gp-section__header">
          <h2 id="gp-regras-title" className="gp-section__title">
            O que aceitar e o que recusar
          </h2>
        </div>

        <div className="gp-rules-grid">
          <article className="gp-rule-card">
            <div className="gp-rule-card__header">
              <span className="gp-dot gp-dot--aceitar" aria-hidden="true" />
              <h3 className="gp-rule-card__title">Aceite se</h3>
            </div>
            <ul className="gp-rule-list">
              {REGRAS_ACEITACAO_COLETOR.aceitar.map((item) => (
                <li key={item} className="gp-rule-list__item">
                  <Check
                    size={15}
                    className="gp-rule-list__icon gp-rule-list__icon--ok"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="gp-rule-card">
            <div className="gp-rule-card__header">
              <span className="gp-dot gp-dot--recusar" aria-hidden="true" />
              <h3 className="gp-rule-card__title">Recuse se</h3>
            </div>
            <ul className="gp-rule-list">
              {REGRAS_ACEITACAO_COLETOR.recusar.map((item) => (
                <li key={item} className="gp-rule-list__item">
                  <X
                    size={15}
                    className="gp-rule-list__icon gp-rule-list__icon--no"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="gp-rule-card gp-rule-card--warning">
            <div className="gp-rule-card__header gp-rule-card__header--warning">
              <ShieldCheck size={16} aria-hidden="true" />
              <h3 className="gp-rule-card__title">Segurança</h3>
            </div>
            <ul className="gp-safety-list">
              {DICAS_SEGURANCA_COLETOR.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="gp-section" aria-labelledby="gp-problemas-title">
        <div className="gp-section__header">
          <h2 id="gp-problemas-title" className="gp-section__title">
            Se algo der errado
          </h2>
        </div>

        <div className="gp-issues-grid">
          {PROBLEMAS_COLETOR.map((problema) => (
            <article key={problema.id} className="gp-issue-card">
              <h3 className="gp-issue-card__title">{problema.titulo}</h3>
              <p className="gp-issue-card__desc">{problema.descricao}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default function GuiaPratico() {
  const { user } = useAuth();
  const perfil = String(user?.perfil ?? '').toUpperCase();
  const isColetor = perfil === 'COLETOR';

  return (
    <AppLayout>
      <div className="guia-pratico">
        {isColetor ? <GuiaColetor /> : <GuiaDoador />}
      </div>
    </AppLayout>
  );
}
