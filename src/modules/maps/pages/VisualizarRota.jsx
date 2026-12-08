import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, MapPin, Phone, Route, User } from 'lucide-react'
import { AppLayout, Button, PageHeader, StatCard } from '../../../shared/components'
import '../styles/visualizar-rota.css'

const DADOS_ROTA_PADRAO = {
  destino: {
    rua: 'Rua do Comércio, 789',
    bairro: 'Centro, São Paulo',
  },
  distancia: '3.5 km',
  tempo: '12 min',
  contato: {
    nome: 'Ana Costa',
    telefone: '(11) 99876-5432',
  },
}

function VisualizarRota() {
  const navigate = useNavigate()
  const location = useLocation()
  const rotaState = location.state?.rota ?? location.state ?? {}

  const dadosRota = {
    destino: {
      rua: rotaState.destino?.rua || DADOS_ROTA_PADRAO.destino.rua,
      bairro: rotaState.destino?.bairro || DADOS_ROTA_PADRAO.destino.bairro,
    },
    distancia: rotaState.distancia || DADOS_ROTA_PADRAO.distancia,
    tempo: rotaState.tempo || DADOS_ROTA_PADRAO.tempo,
    contato: {
      nome: rotaState.contato?.nome || DADOS_ROTA_PADRAO.contato.nome,
      telefone: rotaState.contato?.telefone || DADOS_ROTA_PADRAO.contato.telefone,
    },
  }

  function handleVoltar() {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/minhas-coletas')
    }
  }

  function handleLigar() {
    window.location.href = `tel:${dadosRota.contato.telefone}`
  }

  function handleNavegar() {
    const enderecoEncoded = encodeURIComponent(
      `${dadosRota.destino.rua}, ${dadosRota.destino.bairro}`
    )
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${enderecoEncoded}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  return (
    <AppLayout fullWidth>
      <div className="vr-page-content">
        <PageHeader
          eyebrow="Coletas / Rota"
          title="Visualizar rota"
          subtitle="Acompanhe o trajeto até o ponto de coleta e inicie a navegação."
          actions={
            <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={handleVoltar}>
              Voltar
            </Button>
          }
        />

        <div className="vr-grid">
          <div className="vr-principal">
            <section className="vr-card vr-mapa-card">
              <header className="vr-mapa-card__topo">
                <div className="vr-mapa-card__titulo">
                  <Route size={18} aria-hidden="true" />
                  <div>
                    <h2>Mapa de navegação</h2>
                    <p>Integração com aplicativo de mapas</p>
                  </div>
                </div>
              </header>

              <div className="vr-mapa">
                <svg
                  className="vr-mapa__grade"
                  viewBox="0 0 340 200"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {[30, 70, 110, 150, 190].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="340"
                      y2={y}
                      className="vr-mapa__linha-secundaria"
                    />
                  ))}
                  {[50, 110, 170, 230, 290].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2="200"
                      className="vr-mapa__linha-secundaria"
                    />
                  ))}
                  <line x1="0" y1="110" x2="340" y2="110" className="vr-mapa__via-principal" />
                  <line x1="170" y1="0" x2="170" y2="200" className="vr-mapa__via-principal" />
                  <polyline
                    points="60,60 60,110 170,110 170,155"
                    className="vr-mapa__trajeto"
                  />
                </svg>

                <div className="vr-mapa__origem" aria-hidden="true" />

                <div className="vr-mapa__pin" aria-hidden="true">
                  <MapPin size={22} aria-hidden="true" />
                </div>
              </div>

              <div className="vr-mapa__legenda">
                <span className="vr-mapa__legenda-item">
                  <span className="vr-mapa__legenda-ponto vr-mapa__legenda-ponto--origem" aria-hidden="true" />
                  Sua localização
                </span>
                <span className="vr-mapa__legenda-item">
                  <span className="vr-mapa__legenda-ponto vr-mapa__legenda-ponto--destino" aria-hidden="true" />
                  Ponto de coleta
                </span>
              </div>
            </section>

            <div className="vr-stats">
              <StatCard
                icon={<Route size={20} />}
                value={dadosRota.distancia}
                label="Distância estimada"
                tone="blue"
              />
              <StatCard
                icon={<Clock size={20} />}
                value={dadosRota.tempo}
                label="Tempo estimado"
                tone="green"
              />
            </div>
          </div>

          <div className="vr-lateral">
            <section className="vr-card">
              <div className="vr-card__titulo">
                <MapPin size={18} aria-hidden="true" />
                <h2>Destino</h2>
              </div>

              <div className="vr-destino">
                <p className="vr-destino__rua">{dadosRota.destino.rua}</p>
                <p className="vr-destino__bairro">{dadosRota.destino.bairro}</p>
              </div>

              <Button
                icon={<Route size={16} />}
                onClick={handleNavegar}
                className="vr-btn-full"
              >
                Iniciar navegação
              </Button>
            </section>

            <section className="vr-card">
              <h2>Contato</h2>

              <div className="vr-contato">
                <span className="vr-contato__icone" aria-hidden="true">
                  <User size={20} aria-hidden="true" />
                </span>
                <div className="vr-contato__dados">
                  <strong>{dadosRota.contato.nome}</strong>
                  <span>{dadosRota.contato.telefone}</span>
                </div>
              </div>

              <Button
                variant="secondary"
                icon={<Phone size={16} />}
                onClick={handleLigar}
                className="vr-btn-full"
              >
                Ligar para contato
              </Button>
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

export default VisualizarRota
